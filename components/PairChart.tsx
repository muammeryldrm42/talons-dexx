"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { getOHLCV, OHLCVCandle } from "@/lib/api";

interface Props {
  chainId: string;
  pairAddress: string;
}

type Timeframe = {
  label: string;
  tf: "minute" | "hour" | "day";
  agg: number;
  limit: number;
};

const TIMEFRAMES: Timeframe[] = [
  { label: "5m", tf: "minute", agg: 5, limit: 200 },
  { label: "15m", tf: "minute", agg: 15, limit: 200 },
  { label: "1h", tf: "hour", agg: 1, limit: 200 },
  { label: "4h", tf: "hour", agg: 4, limit: 200 },
  { label: "1D", tf: "day", agg: 1, limit: 200 },
];

export default function PairChart({ chainId, pairAddress }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<any>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const [activeTf, setActiveTf] = useState(2); // default 1h
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const destroyChart = useCallback(() => {
    if (resizeObserverRef.current) {
      resizeObserverRef.current.disconnect();
      resizeObserverRef.current = null;
    }
    if (chartInstanceRef.current) {
      try {
        chartInstanceRef.current.remove();
      } catch {
        // ignore
      }
      chartInstanceRef.current = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (!containerRef.current) return;

      // Destroy previous chart first
      destroyChart();

      // Clear the container
      containerRef.current.innerHTML = "";

      setLoading(true);
      setError(null);

      try {
        // Fetch data first before creating chart
        const tf = TIMEFRAMES[activeTf];
        const candles = await getOHLCV(
          chainId,
          pairAddress,
          tf.tf,
          tf.agg,
          tf.limit
        );

        if (cancelled) return;

        if (candles.length < 2) {
          setError("No chart data available for this pair on this timeframe");
          setLoading(false);
          return;
        }

        // Clean and deduplicate candle data
        const seen = new Set<number>();
        const cleanCandles = candles
          .filter((c) => {
            if (!c.time || !isFinite(c.open) || !isFinite(c.close)) return false;
            if (c.open <= 0 && c.close <= 0) return false;
            if (seen.has(c.time)) return false;
            seen.add(c.time);
            return true;
          })
          .sort((a, b) => a.time - b.time);

        if (cleanCandles.length < 2) {
          setError("Insufficient chart data");
          setLoading(false);
          return;
        }

        // Now import and create chart
        const lc = await import("lightweight-charts");

        if (cancelled || !containerRef.current) return;

        const chart = lc.createChart(containerRef.current, {
          width: containerRef.current.clientWidth,
          height: 420,
          layout: {
            background: { color: "#12121a" },
            textColor: "#71717a",
            fontSize: 11,
            fontFamily: "JetBrains Mono, monospace",
          },
          grid: {
            vertLines: { color: "rgba(39, 39, 42, 0.3)" },
            horzLines: { color: "rgba(39, 39, 42, 0.3)" },
          },
          crosshair: {
            mode: lc.CrosshairMode.Normal,
            vertLine: { color: "rgba(0, 255, 136, 0.3)", width: 1, style: lc.LineStyle.Dashed },
            horzLine: { color: "rgba(0, 255, 136, 0.3)", width: 1, style: lc.LineStyle.Dashed },
          },
          rightPriceScale: {
            borderColor: "#27272a",
            scaleMargins: { top: 0.1, bottom: 0.25 },
          },
          timeScale: {
            borderColor: "#27272a",
            timeVisible: true,
            secondsVisible: false,
          },
        });

        chartInstanceRef.current = chart;

        // Candlestick
        const candleSeries = chart.addCandlestickSeries({
          upColor: "#00ff88",
          downColor: "#ff3366",
          borderUpColor: "#00ff88",
          borderDownColor: "#ff3366",
          wickUpColor: "#00ff88",
          wickDownColor: "#ff3366",
        });

        // Volume histogram
        const volumeSeries = chart.addHistogramSeries({
          priceFormat: { type: "volume" },
          priceScaleId: "volume",
        });

        chart.priceScale("volume").applyOptions({
          scaleMargins: { top: 0.8, bottom: 0 },
        });

        // Set data
        candleSeries.setData(
          cleanCandles.map((c) => ({
            time: c.time as any,
            open: c.open,
            high: c.high,
            low: c.low,
            close: c.close,
          }))
        );

        volumeSeries.setData(
          cleanCandles.map((c) => ({
            time: c.time as any,
            value: c.volume || 0,
            color:
              c.close >= c.open
                ? "rgba(0, 255, 136, 0.15)"
                : "rgba(255, 51, 102, 0.15)",
          }))
        );

        chart.timeScale().fitContent();

        // Resize observer
        const observer = new ResizeObserver((entries) => {
          if (cancelled) return;
          const entry = entries[0];
          if (entry && chartInstanceRef.current) {
            const { width } = entry.contentRect;
            if (width > 0) {
              chartInstanceRef.current.applyOptions({ width });
            }
          }
        });
        observer.observe(containerRef.current);
        resizeObserverRef.current = observer;

        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          console.error("Chart error:", err);
          setError("Failed to load chart data");
          setLoading(false);
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      destroyChart();
    };
  }, [chainId, pairAddress, activeTf, destroyChart]);

  // Cleanup on unmount
  useEffect(() => {
    return () => destroyChart();
  }, [destroyChart]);

  return (
    <div className="bg-bg-secondary border border-border-primary rounded-xl overflow-hidden">
      {/* Timeframe selector */}
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex items-center gap-1">
          {TIMEFRAMES.map((tf, i) => (
            <button
              key={tf.label}
              onClick={() => setActiveTf(i)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium font-mono transition-all ${
                activeTf === i
                  ? "bg-accent-green/10 text-accent-green border border-accent-green/30"
                  : "text-text-muted hover:text-text-secondary hover:bg-bg-hover border border-transparent"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
        <div className="text-[10px] text-text-muted font-mono">
          OHLCV • GeckoTerminal
        </div>
      </div>

      {/* Chart */}
      <div className="relative" style={{ minHeight: 420 }}>
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-secondary z-10">
            <div className="flex flex-col items-center gap-3">
              <div className="w-6 h-6 border-2 border-accent-green/30 border-t-accent-green rounded-full animate-spin" />
              <span className="text-text-secondary text-sm">Loading chart...</span>
            </div>
          </div>
        )}
        {error && !loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-bg-secondary z-10">
            <div className="flex flex-col items-center gap-2">
              <span className="text-text-muted text-sm">{error}</span>
              <button
                onClick={() => setActiveTf(4)} // try 1D as fallback
                className="text-accent-green text-xs hover:underline"
              >
                Try 1D timeframe
              </button>
            </div>
          </div>
        )}
        <div ref={containerRef} className="w-full" />
      </div>
    </div>
  );
}
