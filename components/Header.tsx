"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { Search, X, ExternalLink } from "lucide-react";
import { searchTokens, DexPair } from "@/lib/api";
import { formatUsd, formatPercent, getChainName, getChainClass } from "@/lib/utils";
import TalonsLogo from "./TalonsLogo";
import TokenImage from "./TokenImage";

export default function Header() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DexPair[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    const pairs = await searchTokens(q);
    setResults(pairs.slice(0, 12));
    setIsSearching(false);
    setShowResults(true);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, doSearch]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border-primary bg-bg-primary/80 backdrop-blur-xl">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <TalonsLogo size={36} />
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold tracking-tight">Talons</span>
              <span className="text-lg font-bold text-accent-green tracking-tight">DEX</span>
            </div>
          </Link>

          {/* Search */}
          <div ref={searchRef} className="relative flex-1 max-w-xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setShowResults(true)}
                placeholder="Search token name or paste address..."
                className="w-full pl-10 pr-10 py-2.5 bg-bg-tertiary border border-border-primary rounded-xl text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-green/50 focus:ring-1 focus:ring-accent-green/20 transition-all"
              />
              {query && (
                <button
                  onClick={() => { setQuery(""); setResults([]); setShowResults(false); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showResults && query.length >= 2 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-bg-secondary border border-border-primary rounded-xl shadow-2xl shadow-black/50 overflow-hidden max-h-[480px] overflow-y-auto">
                {isSearching ? (
                  <div className="p-6 text-center text-text-secondary text-sm">
                    <div className="inline-block w-4 h-4 border-2 border-accent-green/30 border-t-accent-green rounded-full animate-spin mr-2" />
                    Searching...
                  </div>
                ) : results.length === 0 ? (
                  <div className="p-6 text-center text-text-secondary text-sm">No results found</div>
                ) : (
                  results.map((pair) => (
                    <Link
                      key={pair.pairAddress}
                      href={`/pair/${pair.chainId}/${pair.pairAddress}`}
                      onClick={() => setShowResults(false)}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-bg-hover transition-colors border-b border-border-primary/50 last:border-0"
                    >
                      <TokenImage pair={pair} size={32} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm truncate">{pair.baseToken.symbol}</span>
                          <span className="text-text-muted text-xs truncate">{pair.baseToken.name}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${getChainClass(pair.chainId)}`}>
                            {getChainName(pair.chainId)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 text-xs">
                          <span className="text-text-primary font-mono">{formatUsd(pair.priceUsd)}</span>
                          <span className={(pair.priceChange?.h24 || 0) >= 0 ? "num-green" : "num-red"}>
                            {formatPercent(pair.priceChange?.h24)}
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-text-muted shrink-0" />
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Live indicator */}
          <div className="hidden sm:flex items-center gap-1">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-green/5 border border-accent-green/20">
              <div className="live-dot" />
              <span className="text-xs text-accent-green font-medium">Live</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
