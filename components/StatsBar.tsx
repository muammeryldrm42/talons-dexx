"use client";

import { DexPair } from "@/lib/api";
import { formatUsd, formatNumber } from "@/lib/utils";
import { TrendingUp, BarChart3, Droplets, Activity } from "lucide-react";

interface Props {
  pairs: DexPair[];
}

export default function StatsBar({ pairs }: Props) {
  const totalVolume = pairs.reduce((s, p) => s + (p.volume?.h24 || 0), 0);
  const totalLiquidity = pairs.reduce(
    (s, p) => s + (p.liquidity?.usd || 0),
    0
  );
  const totalTxns = pairs.reduce(
    (s, p) =>
      s + (p.txns?.h24?.buys || 0) + (p.txns?.h24?.sells || 0),
    0
  );
  const avgChange =
    pairs.length > 0
      ? pairs.reduce((s, p) => s + (p.priceChange?.h24 || 0), 0) /
        pairs.length
      : 0;

  const stats = [
    {
      label: "24h Volume",
      value: formatUsd(totalVolume),
      icon: BarChart3,
      color: "text-accent-blue",
      bg: "bg-accent-blue/10",
      border: "border-accent-blue/20",
    },
    {
      label: "Total Liquidity",
      value: formatUsd(totalLiquidity),
      icon: Droplets,
      color: "text-accent-purple",
      bg: "bg-accent-purple/10",
      border: "border-accent-purple/20",
    },
    {
      label: "24h Transactions",
      value: formatNumber(totalTxns),
      icon: Activity,
      color: "text-accent-yellow",
      bg: "bg-accent-yellow/10",
      border: "border-accent-yellow/20",
    },
    {
      label: "Avg 24h Change",
      value: `${avgChange >= 0 ? "+" : ""}${avgChange.toFixed(2)}%`,
      icon: TrendingUp,
      color: avgChange >= 0 ? "text-accent-green" : "text-accent-red",
      bg: avgChange >= 0 ? "bg-accent-green/10" : "bg-accent-red/10",
      border:
        avgChange >= 0 ? "border-accent-green/20" : "border-accent-red/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`${stat.bg} border ${stat.border} rounded-xl p-4 animate-fade-in`}
        >
          <div className="flex items-center gap-2 mb-2">
            <stat.icon className={`w-4 h-4 ${stat.color}`} />
            <span className="text-xs text-text-secondary font-medium">
              {stat.label}
            </span>
          </div>
          <div className={`text-xl font-bold font-mono ${stat.color}`}>
            {stat.value}
          </div>
        </div>
      ))}
    </div>
  );
}
