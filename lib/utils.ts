import { getChainConfig } from "./api";

export function formatUsd(value: number | string | undefined | null): string {
  if (value === undefined || value === null) return "$0.00";
  const num = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(num)) return "$0.00";

  if (num >= 1_000_000_000) return `$${(num / 1_000_000_000).toFixed(2)}B`;
  if (num >= 1_000_000) return `$${(num / 1_000_000).toFixed(2)}M`;
  if (num >= 1_000) return `$${(num / 1_000).toFixed(2)}K`;
  if (num >= 1) return `$${num.toFixed(2)}`;
  if (num >= 0.01) return `$${num.toFixed(4)}`;
  if (num >= 0.0001) return `$${num.toFixed(6)}`;

  const str = num.toFixed(20);
  const match = str.match(/0\.(0+)/);
  if (match) {
    const zeros = match[1].length;
    if (zeros >= 4) {
      const afterZeros = str.slice(zeros + 2, zeros + 6);
      return `$0.0{${zeros}}${afterZeros}`;
    }
    const significant = num.toFixed(zeros + 4).replace(/0+$/, "");
    return `$${significant}`;
  }
  return `$${num.toFixed(8)}`;
}

export function formatNumber(value: number | undefined | null): string {
  if (value === undefined || value === null) return "0";
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)}K`;
  return value.toFixed(0);
}

export function formatPercent(value: number | undefined | null): string {
  if (value === undefined || value === null) return "0.00%";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

export function timeAgo(timestamp: number | undefined | null): string {
  if (!timestamp) return "Unknown";
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / 60_000);
  const hours = Math.floor(diff / 3_600_000);
  const days = Math.floor(diff / 86_400_000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return `${Math.floor(days / 30)}mo ago`;
}

export function getChainName(chainId: string): string {
  const config = getChainConfig(chainId);
  if (config) return config.name;
  return chainId.charAt(0).toUpperCase() + chainId.slice(1);
}

export function getChainClass(chainId: string): string {
  const map: Record<string, string> = {
    ethereum: "chain-ethereum",
    solana: "chain-solana",
    bsc: "chain-bsc",
    base: "chain-base",
    arbitrum: "chain-arbitrum",
    polygon_pos: "chain-polygon",
    avalanche: "chain-avalanche",
  };
  return map[chainId] || "chain-default";
}

export function shortenAddress(addr: string): string {
  if (!addr) return "";
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function getBuySellRatio(buys: number, sells: number): number {
  const total = buys + sells;
  if (total === 0) return 50;
  return (buys / total) * 100;
}
