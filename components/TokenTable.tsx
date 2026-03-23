"use client";

import Link from "next/link";
import { DexPair } from "@/lib/api";
import {
  formatUsd,
  formatNumber,
  formatPercent,
  timeAgo,
  getChainName,
  getChainClass,
  getBuySellRatio,
} from "@/lib/utils";
import TokenImage from "./TokenImage";

interface Props {
  pairs: DexPair[];
  showRank?: boolean;
}

export default function TokenTable({ pairs, showRank = true }: Props) {
  if (pairs.length === 0) {
    return (
      <div className="text-center py-16 text-text-secondary text-sm">
        No pairs found
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="token-table">
        <thead>
          <tr>
            {showRank && <th className="w-12">#</th>}
            <th>Token</th>
            <th>Price</th>
            <th>5m</th>
            <th>1h</th>
            <th>6h</th>
            <th>24h</th>
            <th>24h Txns</th>
            <th>Volume</th>
            <th>Liquidity</th>
            <th>FDV</th>
            <th className="hidden lg:table-cell">Age</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((pair, i) => {
            const buyRatio = getBuySellRatio(
              pair.txns?.h24?.buys || 0,
              pair.txns?.h24?.sells || 0
            );
            return (
              <tr key={`${pair.pairAddress}-${i}`} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                {showRank && (
                  <td className="font-mono text-text-muted text-xs">{i + 1}</td>
                )}
                <td>
                  <Link
                    href={`/pair/${pair.chainId}/${pair.pairAddress}`}
                    className="flex items-center gap-3 group"
                  >
                    <TokenImage pair={pair} size={32} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-text-primary group-hover:text-accent-green transition-colors">
                          {pair.baseToken.symbol}
                        </span>
                        <span className="text-text-muted text-xs hidden sm:inline">
                          / {pair.quoteToken.symbol}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${getChainClass(pair.chainId)}`}>
                          {getChainName(pair.chainId)}
                        </span>
                        <span className="text-[10px] text-text-muted">{pair.dexId}</span>
                      </div>
                    </div>
                  </Link>
                </td>
                <td className="font-mono text-sm font-medium">{formatUsd(pair.priceUsd)}</td>
                <PriceChangeCell value={pair.priceChange?.m5} />
                <PriceChangeCell value={pair.priceChange?.h1} />
                <PriceChangeCell value={pair.priceChange?.h6} />
                <PriceChangeCell value={pair.priceChange?.h24} />
                <td>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="num-green">{formatNumber(pair.txns?.h24?.buys)}</span>
                      <span className="text-text-muted">/</span>
                      <span className="num-red">{formatNumber(pair.txns?.h24?.sells)}</span>
                    </div>
                    <div className="w-20 h-1 rounded-full bg-accent-red/30 overflow-hidden">
                      <div className="h-full rounded-full bg-accent-green" style={{ width: `${buyRatio}%` }} />
                    </div>
                  </div>
                </td>
                <td className="font-mono text-sm">{formatUsd(pair.volume?.h24)}</td>
                <td className="font-mono text-sm">{formatUsd(pair.liquidity?.usd)}</td>
                <td className="font-mono text-sm">
                  {pair.fdv ? formatUsd(pair.fdv) : pair.marketCap ? formatUsd(pair.marketCap) : "—"}
                </td>
                <td className="hidden lg:table-cell text-xs text-text-secondary">
                  {timeAgo(pair.pairCreatedAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PriceChangeCell({ value }: { value?: number | null }) {
  if (value === undefined || value === null) {
    return <td className="font-mono text-xs text-text-muted">—</td>;
  }
  return (
    <td className={`font-mono text-xs font-medium ${value >= 0 ? "num-green" : "num-red"}`}>
      {formatPercent(value)}
    </td>
  );
}
