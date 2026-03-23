// DexScreener API - completely free, no API key required
const DEXSCREENER_BASE = "https://api.dexscreener.com";
const GECKO_TERMINAL_BASE = "https://api.geckoterminal.com/api/v2";

// ============ TYPES ============

export interface DexPair {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: {
    address: string;
    name: string;
    symbol: string;
  };
  quoteToken: {
    address: string;
    name: string;
    symbol: string;
  };
  priceNative: string;
  priceUsd: string;
  txns: {
    m5: { buys: number; sells: number };
    h1: { buys: number; sells: number };
    h6: { buys: number; sells: number };
    h24: { buys: number; sells: number };
  };
  volume: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  priceChange: {
    m5: number;
    h1: number;
    h6: number;
    h24: number;
  };
  liquidity?: {
    usd: number;
    base: number;
    quote: number;
  };
  fdv?: number;
  marketCap?: number;
  pairCreatedAt?: number;
  info?: {
    imageUrl?: string;
    header?: string;
    openGraph?: string;
    websites?: { label: string; url: string }[];
    socials?: { type: string; url: string }[];
  };
}

export interface TokenBoost {
  url: string;
  chainId: string;
  tokenAddress: string;
  icon?: string;
  header?: string;
  openGraph?: string;
  description?: string;
  links?: { label: string; type: string; url: string }[];
  amount: number;
  totalAmount: number;
}

export interface OHLCVCandle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// ============ CHAIN CONFIG ============

export interface ChainConfig {
  id: string;
  name: string;
  shortName: string;
  geckoId: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const CHAINS: ChainConfig[] = [
  { id: "ethereum", name: "Ethereum", shortName: "ETH", geckoId: "eth", color: "#627eea", bgColor: "rgba(98,126,234,0.12)", borderColor: "rgba(98,126,234,0.3)" },
  { id: "solana", name: "Solana", shortName: "SOL", geckoId: "solana", color: "#9945ff", bgColor: "rgba(153,69,255,0.12)", borderColor: "rgba(153,69,255,0.3)" },
  { id: "bsc", name: "BNB Chain", shortName: "BSC", geckoId: "bsc", color: "#f3ba2f", bgColor: "rgba(243,186,47,0.12)", borderColor: "rgba(243,186,47,0.3)" },
  { id: "base", name: "Base", shortName: "BASE", geckoId: "base", color: "#0052ff", bgColor: "rgba(0,82,255,0.12)", borderColor: "rgba(0,82,255,0.3)" },
  { id: "arbitrum", name: "Arbitrum", shortName: "ARB", geckoId: "arbitrum", color: "#28a0f0", bgColor: "rgba(40,160,240,0.12)", borderColor: "rgba(40,160,240,0.3)" },
  { id: "polygon_pos", name: "Polygon", shortName: "POL", geckoId: "polygon_pos", color: "#8247e5", bgColor: "rgba(130,71,229,0.12)", borderColor: "rgba(130,71,229,0.3)" },
  { id: "avalanche", name: "Avalanche", shortName: "AVAX", geckoId: "avax", color: "#e84142", bgColor: "rgba(232,65,66,0.12)", borderColor: "rgba(232,65,66,0.3)" },
  { id: "optimism", name: "Optimism", shortName: "OP", geckoId: "optimism", color: "#ff0420", bgColor: "rgba(255,4,32,0.12)", borderColor: "rgba(255,4,32,0.3)" },
  { id: "blast", name: "Blast", shortName: "BLAST", geckoId: "blast", color: "#fcfc03", bgColor: "rgba(252,252,3,0.12)", borderColor: "rgba(252,252,3,0.3)" },
  { id: "sui", name: "Sui", shortName: "SUI", geckoId: "sui-network", color: "#4da2ff", bgColor: "rgba(77,162,255,0.12)", borderColor: "rgba(77,162,255,0.3)" },
  { id: "ton", name: "TON", shortName: "TON", geckoId: "ton", color: "#0098ea", bgColor: "rgba(0,152,234,0.12)", borderColor: "rgba(0,152,234,0.3)" },
];

export function getChainConfig(chainId: string): ChainConfig | undefined {
  return CHAINS.find((c) => c.id === chainId);
}

// ============ TOKEN IMAGE HELPER ============

export function getTokenImageUrl(chainId: string, tokenAddress: string): string {
  return `https://dd.dexscreener.com/ds-data/tokens/${chainId}/${tokenAddress.toLowerCase()}.png`;
}

export function getPairImageUrl(pair: DexPair): string | null {
  if (pair.info?.imageUrl) return pair.info.imageUrl;
  if (pair.baseToken?.address && pair.chainId) {
    return getTokenImageUrl(pair.chainId, pair.baseToken.address);
  }
  return null;
}

// ============ FETCH HELPER ============

async function fetchWithRetry(url: string, retries = 2): Promise<any> {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(url, {
        next: { revalidate: 30 },
        headers: { Accept: "application/json" },
      });
      if (!res.ok) {
        if (res.status === 429 && i < retries) {
          await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
          continue;
        }
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (i === retries) throw err;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

// ============ DEXSCREENER API ============

export async function searchTokens(query: string): Promise<DexPair[]> {
  try {
    const data = await fetchWithRetry(
      `${DEXSCREENER_BASE}/latest/dex/search?q=${encodeURIComponent(query)}`
    );
    return data?.pairs || [];
  } catch {
    return [];
  }
}

export async function getPair(
  chainId: string,
  pairAddress: string
): Promise<DexPair | null> {
  try {
    const data = await fetchWithRetry(
      `${DEXSCREENER_BASE}/latest/dex/pairs/${chainId}/${pairAddress}`
    );
    return data?.pairs?.[0] || data?.pair || null;
  } catch {
    return null;
  }
}

export async function getTokenPairs(tokenAddress: string): Promise<DexPair[]> {
  try {
    const data = await fetchWithRetry(
      `${DEXSCREENER_BASE}/latest/dex/tokens/${tokenAddress}`
    );
    return data?.pairs || [];
  } catch {
    return [];
  }
}

export async function getBoostedTokens(): Promise<TokenBoost[]> {
  try {
    const data = await fetchWithRetry(
      `${DEXSCREENER_BASE}/token-boosts/top/v1`
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function getLatestProfiles(): Promise<TokenBoost[]> {
  try {
    const data = await fetchWithRetry(
      `${DEXSCREENER_BASE}/token-profiles/latest/v1`
    );
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// ============ GECKO TERMINAL API (OHLCV) ============

export function getGeckoNetwork(chainId: string): string {
  const config = getChainConfig(chainId);
  return config?.geckoId || chainId;
}

export async function getOHLCV(
  chainId: string,
  poolAddress: string,
  timeframe: "day" | "hour" | "minute" = "hour",
  aggregate: number = 1,
  limit: number = 200
): Promise<OHLCVCandle[]> {
  const network = getGeckoNetwork(chainId);

  // Try primary request
  const urls = [
    `${GECKO_TERMINAL_BASE}/networks/${network}/pools/${poolAddress}/ohlcv/${timeframe}?aggregate=${aggregate}&limit=${limit}&currency=usd`,
  ];

  // Add fallback with aggregate=1 if original aggregate > 1
  if (aggregate > 1) {
    urls.push(
      `${GECKO_TERMINAL_BASE}/networks/${network}/pools/${poolAddress}/ohlcv/${timeframe}?aggregate=1&limit=${limit}&currency=usd`
    );
  }

  // Add fallback timeframe (hour if minute failed, day if hour failed)
  if (timeframe === "minute") {
    urls.push(
      `${GECKO_TERMINAL_BASE}/networks/${network}/pools/${poolAddress}/ohlcv/hour?aggregate=1&limit=${limit}&currency=usd`
    );
  } else if (timeframe === "hour") {
    urls.push(
      `${GECKO_TERMINAL_BASE}/networks/${network}/pools/${poolAddress}/ohlcv/day?aggregate=1&limit=${limit}&currency=usd`
    );
  }

  for (const url of urls) {
    try {
      const data = await fetchWithRetry(url);
      const list = data?.data?.attributes?.ohlcv_list;
      if (Array.isArray(list) && list.length > 0) {
        const candles = list
          .map((c: number[]) => ({
            time: Math.floor(c[0] / 1000) as number,
            open: c[1],
            high: c[2],
            low: c[3],
            close: c[4],
            volume: c[5],
          }))
          .filter((c: OHLCVCandle) => c.open > 0 && c.close > 0)
          .sort((a: OHLCVCandle, b: OHLCVCandle) => a.time - b.time);

        // Deduplicate by time
        const seen = new Set<number>();
        const unique = candles.filter((c: OHLCVCandle) => {
          if (seen.has(c.time)) return false;
          seen.add(c.time);
          return true;
        });

        if (unique.length > 5) return unique;
      }
    } catch {
      continue;
    }
  }

  return [];
}

// ============ TRENDING PAIRS ============

export async function getTrendingPairs(): Promise<DexPair[]> {
  try {
    const [boosts, profiles] = await Promise.all([
      getBoostedTokens(),
      getLatestProfiles(),
    ]);

    const allTokens = [...boosts, ...profiles];
    const uniqueTokens = new Map<string, TokenBoost>();
    allTokens.forEach((t) => {
      const key = `${t.chainId}:${t.tokenAddress}`;
      if (!uniqueTokens.has(key)) uniqueTokens.set(key, t);
    });

    const tokens = Array.from(uniqueTokens.values()).slice(0, 30);
    const pairPromises = tokens.map((t) => getTokenPairs(t.tokenAddress));
    const pairResults = await Promise.all(pairPromises);

    const pairs: DexPair[] = [];
    pairResults.forEach((tokenPairs, idx) => {
      if (tokenPairs.length > 0) {
        const best = tokenPairs.sort(
          (a, b) => (b.volume?.h24 || 0) - (a.volume?.h24 || 0)
        )[0];
        if (tokens[idx].icon && best && !best.info?.imageUrl) {
          best.info = { ...best.info, imageUrl: tokens[idx].icon };
        }
        pairs.push(best);
      }
    });

    return pairs.sort(
      (a, b) => (b.volume?.h24 || 0) - (a.volume?.h24 || 0)
    );
  } catch {
    return [];
  }
}

// Get top pairs for a specific chain via GeckoTerminal trending
export async function getChainTopPairs(chainId: string): Promise<DexPair[]> {
  const config = getChainConfig(chainId);
  if (!config) return [];

  try {
    const data = await fetchWithRetry(
      `${GECKO_TERMINAL_BASE}/networks/${config.geckoId}/trending_pools?page=1`
    );

    const pools = data?.data;
    if (!Array.isArray(pools)) return [];

    const addresses = pools
      .map((p: any) => p.attributes?.address)
      .filter(Boolean)
      .slice(0, 20);

    if (addresses.length === 0) return [];

    // Batch fetch from DexScreener
    const pairPromises = addresses.map((addr: string) =>
      fetchWithRetry(`${DEXSCREENER_BASE}/latest/dex/pairs/${chainId}/${addr}`)
        .then((d: any) => d?.pairs?.[0] || d?.pair || null)
        .catch(() => null)
    );
    const pairs = (await Promise.all(pairPromises)).filter(Boolean) as DexPair[];

    return pairs.sort((a, b) => (b.volume?.h24 || 0) - (a.volume?.h24 || 0));
  } catch {
    return [];
  }
}

// Popular meme pairs
export async function getPopularPairs(): Promise<DexPair[]> {
  const queries = ["PEPE", "WIF", "BONK", "DEGEN", "BRETT", "FLOKI", "SHIB", "MEME"];
  try {
    const results = await Promise.all(queries.map((q) => searchTokens(q)));
    const allPairs = results.flat();
    const seen = new Set<string>();
    const unique: DexPair[] = [];
    allPairs.forEach((p) => {
      if (!seen.has(p.pairAddress)) {
        seen.add(p.pairAddress);
        unique.push(p);
      }
    });
    return unique
      .filter((p) => (p.volume?.h24 || 0) > 10000)
      .sort((a, b) => (b.volume?.h24 || 0) - (a.volume?.h24 || 0))
      .slice(0, 50);
  } catch {
    return [];
  }
}
