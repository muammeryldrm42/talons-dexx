"use client";

import { DexPair, getChainConfig } from "@/lib/api";
import {
  formatUsd,
  formatNumber,
  formatPercent,
  timeAgo,
  getChainName,
  shortenAddress,
  getBuySellRatio,
} from "@/lib/utils";
import {
  ExternalLink,
  Copy,
  Globe,
  Twitter,
  MessageCircle,
  Check,
} from "lucide-react";
import { useState } from "react";
import TokenImage from "./TokenImage";

interface Props {
  pair: DexPair;
}

export default function PairInfo({ pair }: Props) {
  const [copied, setCopied] = useState(false);
  const buyRatio = getBuySellRatio(
    pair.txns?.h24?.buys || 0,
    pair.txns?.h24?.sells || 0
  );
  const chain = getChainConfig(pair.chainId);

  const copyAddress = (addr: string) => {
    navigator.clipboard.writeText(addr);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Token header */}
      <div className="bg-bg-secondary border border-border-primary rounded-xl p-5">
        <div className="flex items-start gap-4">
          <TokenImage pair={pair} size={48} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold">{pair.baseToken.symbol}</h1>
              <span className="text-text-muted text-sm">/ {pair.quoteToken.symbol}</span>
              {chain && (
                <span
                  className="text-xs px-2 py-0.5 rounded-md font-medium"
                  style={{
                    background: chain.bgColor,
                    color: chain.color,
                    border: `1px solid ${chain.borderColor}`,
                  }}
                >
                  {chain.name}
                </span>
              )}
            </div>
            <p className="text-text-secondary text-sm mt-1">{pair.baseToken.name}</p>
          </div>
        </div>

        {/* Price */}
        <div className="mt-4">
          <div className="text-3xl font-bold font-mono">{formatUsd(pair.priceUsd)}</div>
          <div className="flex items-center gap-3 mt-1">
            <span className={`text-sm font-medium font-mono ${(pair.priceChange?.h24 || 0) >= 0 ? "num-green" : "num-red"}`}>
              {formatPercent(pair.priceChange?.h24)} (24h)
            </span>
            <span className={`text-xs font-mono ${(pair.priceChange?.h1 || 0) >= 0 ? "num-green" : "num-red"}`}>
              {formatPercent(pair.priceChange?.h1)} (1h)
            </span>
          </div>
        </div>

        {/* Contract */}
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <button
            onClick={() => copyAddress(pair.baseToken.address)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-tertiary border border-border-primary hover:border-border-hover text-xs text-text-secondary transition-all"
          >
            <span className="font-mono">{shortenAddress(pair.baseToken.address)}</span>
            {copied ? <Check className="w-3 h-3 text-accent-green" /> : <Copy className="w-3 h-3" />}
          </button>
          {pair.url && (
            <a
              href={pair.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-bg-tertiary border border-border-primary hover:border-border-hover text-xs text-text-secondary transition-all"
            >
              DexScreener <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Social links */}
        {pair.info?.socials && pair.info.socials.length > 0 && (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            {pair.info.socials.map((s, i) => (
              <a
                key={i}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-bg-tertiary border border-border-primary hover:border-border-hover text-xs text-text-muted hover:text-text-primary transition-all"
              >
                {s.type === "twitter" && <Twitter className="w-3 h-3" />}
                {s.type === "telegram" && <MessageCircle className="w-3 h-3" />}
                {s.type !== "twitter" && s.type !== "telegram" && <Globe className="w-3 h-3" />}
                {s.type}
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="24h Volume" value={formatUsd(pair.volume?.h24)} />
        <StatCard label="Liquidity" value={formatUsd(pair.liquidity?.usd)} />
        <StatCard label="FDV" value={pair.fdv ? formatUsd(pair.fdv) : "—"} />
        <StatCard label="Market Cap" value={pair.marketCap ? formatUsd(pair.marketCap) : "—"} />
        <StatCard label="1h Volume" value={formatUsd(pair.volume?.h1)} />
        <StatCard label="Pair Age" value={timeAgo(pair.pairCreatedAt)} />
      </div>

      {/* Transactions */}
      <div className="bg-bg-secondary border border-border-primary rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3">24h Transactions</h3>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="num-green font-mono">Buys: {formatNumber(pair.txns?.h24?.buys)}</span>
              <span className="num-red font-mono">Sells: {formatNumber(pair.txns?.h24?.sells)}</span>
            </div>
            <div className="h-2.5 rounded-full bg-accent-red/30 overflow-hidden">
              <div className="h-full rounded-full bg-accent-green transition-all" style={{ width: `${buyRatio}%` }} />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 mt-3">
            {([
              ["5m", pair.txns?.m5],
              ["1h", pair.txns?.h1],
              ["6h", pair.txns?.h6],
              ["24h", pair.txns?.h24],
            ] as const).map(([label, data]) => (
              <div key={label} className="text-center">
                <div className="text-[10px] text-text-muted uppercase mb-1">{label}</div>
                <div className="text-xs font-mono">
                  <span className="num-green">{formatNumber(data?.buys)}</span>
                  <span className="text-text-muted mx-0.5">/</span>
                  <span className="num-red">{formatNumber(data?.sells)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Price changes */}
      <div className="bg-bg-secondary border border-border-primary rounded-xl p-4">
        <h3 className="text-sm font-semibold mb-3">Price Change</h3>
        <div className="grid grid-cols-4 gap-2">
          {([
            ["5m", pair.priceChange?.m5],
            ["1h", pair.priceChange?.h1],
            ["6h", pair.priceChange?.h6],
            ["24h", pair.priceChange?.h24],
          ] as const).map(([label, value]) => (
            <div
              key={label}
              className={`text-center p-2.5 rounded-lg ${
                (value || 0) >= 0
                  ? "bg-accent-green/5 border border-accent-green/10"
                  : "bg-accent-red/5 border border-accent-red/10"
              }`}
            >
              <div className="text-[10px] text-text-muted uppercase mb-1">{label}</div>
              <div className={`text-sm font-bold font-mono ${(value || 0) >= 0 ? "num-green" : "num-red"}`}>
                {formatPercent(value)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-bg-secondary border border-border-primary rounded-xl p-3.5">
      <div className="text-[11px] text-text-muted uppercase tracking-wide mb-1">{label}</div>
      <div className="text-sm font-semibold font-mono text-text-primary">{value}</div>
    </div>
  );
}
