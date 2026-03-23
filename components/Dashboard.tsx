"use client";

import { useState, useEffect, useCallback } from "react";
import {
  DexPair,
  CHAINS,
  ChainConfig,
  getTrendingPairs,
  getPopularPairs,
  getChainTopPairs,
  searchTokens,
} from "@/lib/api";
import TokenTable from "@/components/TokenTable";
import StatsBar from "@/components/StatsBar";
import {
  TrendingUp,
  Flame,
  Clock,
  RefreshCw,
  ArrowUpDown,
  Star,
  Globe,
} from "lucide-react";

type Tab = "trending" | "gainers" | "losers" | "new" | "meme";

export default function Dashboard() {
  const [tab, setTab] = useState<Tab>("trending");
  const [chainId, setChainId] = useState<string>("all");
  const [pairs, setPairs] = useState<DexPair[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let data: DexPair[] = [];

      // If a specific chain is selected, fetch chain-specific data
      if (chainId !== "all") {
        data = await getChainTopPairs(chainId);
        
        // If chain-specific fetch returned nothing, fallback to trending + filter
        if (data.length === 0) {
          const [trending, popular] = await Promise.all([
            getTrendingPairs(),
            getPopularPairs(),
          ]);
          data = [...trending, ...popular].filter((p) => p.chainId === chainId);
        }

        // Apply tab sorting on chain-filtered data
        if (tab === "gainers") {
          data = data
            .filter((p) => (p.priceChange?.h24 || 0) > 0)
            .sort((a, b) => (b.priceChange?.h24 || 0) - (a.priceChange?.h24 || 0));
        } else if (tab === "losers") {
          data = data
            .filter((p) => (p.priceChange?.h24 || 0) < 0)
            .sort((a, b) => (a.priceChange?.h24 || 0) - (b.priceChange?.h24 || 0));
        } else if (tab === "new") {
          data = data
            .filter((p) => p.pairCreatedAt)
            .sort((a, b) => (b.pairCreatedAt || 0) - (a.pairCreatedAt || 0));
        }
      } else {
        // "All chains" mode - use tab logic
        if (tab === "trending") {
          data = await getTrendingPairs();
        } else if (tab === "meme") {
          data = await getPopularPairs();
        } else if (tab === "gainers") {
          const [trending, popular] = await Promise.all([
            getTrendingPairs(),
            getPopularPairs(),
          ]);
          data = [...trending, ...popular]
            .filter((p) => (p.priceChange?.h24 || 0) > 0)
            .sort((a, b) => (b.priceChange?.h24 || 0) - (a.priceChange?.h24 || 0));
        } else if (tab === "losers") {
          const [trending, popular] = await Promise.all([
            getTrendingPairs(),
            getPopularPairs(),
          ]);
          data = [...trending, ...popular]
            .filter((p) => (p.priceChange?.h24 || 0) < 0)
            .sort((a, b) => (a.priceChange?.h24 || 0) - (b.priceChange?.h24 || 0));
        } else if (tab === "new") {
          const [trending, popular] = await Promise.all([
            getTrendingPairs(),
            getPopularPairs(),
          ]);
          data = [...trending, ...popular]
            .filter((p) => p.pairCreatedAt)
            .sort((a, b) => (b.pairCreatedAt || 0) - (a.pairCreatedAt || 0));
        }
      }

      // Deduplicate
      const seen = new Set<string>();
      data = data.filter((p) => {
        if (seen.has(p.pairAddress)) return false;
        seen.add(p.pairAddress);
        return true;
      });

      setPairs(data);
      setLastUpdate(new Date());
    } catch (err) {
      console.error("Failed to fetch:", err);
    } finally {
      setLoading(false);
    }
  }, [tab, chainId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh every 60s
  useEffect(() => {
    const interval = setInterval(fetchData, 60_000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const tabs: { id: Tab; label: string; icon: typeof Flame }[] = [
    { id: "trending", label: "Trending", icon: Flame },
    { id: "gainers", label: "Gainers", icon: TrendingUp },
    { id: "losers", label: "Losers", icon: ArrowUpDown },
    { id: "new", label: "New Pairs", icon: Clock },
    { id: "meme", label: "Meme Coins", icon: Star },
  ];

  return (
    <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Hero */}
      <div className="animate-fade-in">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Discover{" "}
          <span className="text-accent-green glow-text-green">Tokens</span>
        </h1>
        <p className="text-text-secondary text-sm mt-1">
          Real-time DEX data across multiple chains. No API keys needed.
        </p>
      </div>

      {/* Chain selector - horizontal scrollable */}
      <div className="overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-2 min-w-max">
          {/* All chains */}
          <button
            onClick={() => setChainId("all")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
              chainId === "all"
                ? "bg-accent-green/10 text-accent-green border border-accent-green/30 shadow-lg shadow-accent-green/5"
                : "bg-bg-secondary text-text-secondary hover:text-text-primary border border-border-primary hover:border-border-hover"
            }`}
          >
            <Globe className="w-4 h-4" />
            All Chains
          </button>

          <div className="w-px h-6 bg-border-primary mx-1" />

          {/* Individual chains */}
          {CHAINS.map((chain) => (
            <ChainButton
              key={chain.id}
              chain={chain}
              active={chainId === chain.id}
              onClick={() => setChainId(chain.id)}
            />
          ))}
        </div>
      </div>

      {/* Stats */}
      {!loading && pairs.length > 0 && <StatsBar pairs={pairs} />}

      {/* Category tabs + refresh */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 w-full sm:w-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                tab === t.id
                  ? "bg-bg-tertiary text-text-primary border border-border-hover"
                  : "text-text-secondary hover:text-text-primary hover:bg-bg-hover border border-transparent"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary bg-bg-tertiary border border-border-primary hover:border-border-hover transition-all disabled:opacity-50 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          {lastUpdate && (
            <span className="hidden sm:inline">{lastUpdate.toLocaleTimeString()}</span>
          )}
        </button>
      </div>

      {/* Active chain indicator */}
      {chainId !== "all" && (
        <div className="flex items-center gap-2">
          {(() => {
            const chain = CHAINS.find((c) => c.id === chainId);
            if (!chain) return null;
            return (
              <div
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium"
                style={{
                  background: chain.bgColor,
                  color: chain.color,
                  border: `1px solid ${chain.borderColor}`,
                }}
              >
                <div className="w-2 h-2 rounded-full" style={{ background: chain.color }} />
                Showing {chain.name} pairs
                <span className="text-text-muted">•</span>
                <span style={{ color: chain.color }}>{pairs.length} results</span>
              </div>
            );
          })()}
        </div>
      )}

      {/* Table */}
      <div className="bg-bg-secondary border border-border-primary rounded-xl overflow-hidden">
        {loading ? (
          <div className="space-y-0">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 px-4 py-4 border-b border-border-primary/50">
                <div className="w-8 h-8 rounded-full shimmer shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-24 rounded shimmer" />
                  <div className="h-3 w-16 rounded shimmer" />
                </div>
                <div className="h-4 w-20 rounded shimmer" />
                <div className="h-4 w-16 rounded shimmer hidden sm:block" />
                <div className="h-4 w-16 rounded shimmer hidden md:block" />
                <div className="h-4 w-20 rounded shimmer hidden lg:block" />
              </div>
            ))}
          </div>
        ) : (
          <TokenTable pairs={pairs} />
        )}
      </div>
    </div>
  );
}

// Chain button with colored indicator
function ChainButton({
  chain,
  active,
  onClick,
}: {
  chain: ChainConfig;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
        active
          ? "shadow-lg"
          : "bg-bg-secondary text-text-secondary hover:text-text-primary border border-border-primary hover:border-border-hover"
      }`}
      style={
        active
          ? {
              background: chain.bgColor,
              color: chain.color,
              border: `1px solid ${chain.borderColor}`,
              boxShadow: `0 4px 20px ${chain.bgColor}`,
            }
          : undefined
      }
    >
      <div
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{
          background: active ? chain.color : "currentColor",
          opacity: active ? 1 : 0.4,
        }}
      />
      {chain.shortName}
    </button>
  );
}
