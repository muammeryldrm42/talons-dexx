"use client";

import { useState } from "react";
import { getPairImageUrl, getTokenImageUrl, DexPair } from "@/lib/api";

interface Props {
  pair: DexPair;
  size?: number;
  className?: string;
}

export default function TokenImage({ pair, size = 32, className = "" }: Props) {
  const [imgError, setImgError] = useState(0);

  // Build fallback chain
  const sources: string[] = [];
  
  // 1. info.imageUrl from DexScreener API
  if (pair.info?.imageUrl) {
    sources.push(pair.info.imageUrl);
  }
  
  // 2. DexScreener CDN direct URL
  if (pair.baseToken?.address && pair.chainId) {
    const cdnUrl = getTokenImageUrl(pair.chainId, pair.baseToken.address);
    if (!sources.includes(cdnUrl)) {
      sources.push(cdnUrl);
    }
  }

  const currentSrc = sources[imgError];
  const symbol = pair.baseToken?.symbol || "?";
  const initial = symbol.charAt(0).toUpperCase();

  // Generate a consistent color based on symbol
  const hash = symbol.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const hue = hash % 360;

  if (!currentSrc || imgError >= sources.length) {
    return (
      <div
        className={`rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${className}`}
        style={{
          width: size,
          height: size,
          background: `hsl(${hue}, 40%, 15%)`,
          color: `hsl(${hue}, 70%, 65%)`,
          border: `1px solid hsl(${hue}, 50%, 25%)`,
        }}
      >
        {initial}
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={symbol}
      width={size}
      height={size}
      className={`rounded-full bg-bg-tertiary shrink-0 ${className}`}
      style={{ width: size, height: size }}
      onError={() => setImgError((prev) => prev + 1)}
    />
  );
}
