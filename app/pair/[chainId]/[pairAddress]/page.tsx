"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import PairChart from "@/components/PairChart";
import PairInfo from "@/components/PairInfo";
import { getPair, DexPair } from "@/lib/api";
import { ArrowLeft, RefreshCw } from "lucide-react";

export default function PairPage() {
  const params = useParams();
  const chainId = params.chainId as string;
  const pairAddress = params.pairAddress as string;
  const [pair, setPair] = useState<DexPair | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchPair() {
    setLoading(true);
    const data = await getPair(chainId, pairAddress);
    setPair(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchPair();
    const interval = setInterval(fetchPair, 30_000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chainId, pairAddress]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 max-w-[1600px] mx-auto px-4 sm:px-6 py-6 w-full">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-text-secondary hover:text-text-primary text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <button
            onClick={fetchPair}
            disabled={loading}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text-primary bg-bg-tertiary border border-border-primary hover:border-border-hover transition-all ml-auto"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {loading && !pair ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="bg-bg-secondary border border-border-primary rounded-xl h-[480px] shimmer" />
            </div>
            <div className="space-y-4">
              <div className="bg-bg-secondary border border-border-primary rounded-xl h-64 shimmer" />
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-bg-secondary border border-border-primary rounded-xl h-20 shimmer"
                  />
                ))}
              </div>
            </div>
          </div>
        ) : pair ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <PairChart chainId={chainId} pairAddress={pairAddress} />
            </div>
            <div>
              <PairInfo pair={pair} />
            </div>
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-text-secondary text-lg">Pair not found</p>
            <Link
              href="/"
              className="text-accent-green text-sm mt-2 inline-block hover:underline"
            >
              Go back to explorer
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
