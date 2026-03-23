# Talons DEX

Real-time multi-chain DEX token explorer. Track trending tokens, discover new pairs, and analyze price action across Ethereum, Solana, Base, BSC, Arbitrum, and more.

![Next.js](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-06B6D4)

## Features

- **Multi-chain Support** — Ethereum, Solana, BSC, Base, Arbitrum, Polygon, and more
- **Trending Tokens** — Real-time trending and boosted token discovery
- **Candlestick Charts** — Interactive price charts with multiple timeframes (5m, 15m, 1h, 4h, 1D)
- **Token Search** — Instant search by name, symbol, or contract address
- **Price Analytics** — Volume, liquidity, FDV, buy/sell ratios, price changes
- **Top Gainers/Losers** — Track biggest movers across all chains
- **New Pairs** — Discover freshly launched tokens
- **Meme Coin Tracker** — Dedicated meme coin section
- **Auto-refresh** — Live data updates every 60 seconds
- **Zero Config** — No API keys required

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Lightweight Charts (TradingView)
- **Data**: DexScreener API + GeckoTerminal API
- **Icons**: Lucide React

## Quick Start

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/talons-dex.git
cd talons-dex

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/talons-dex)

Or deploy manually:

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

No environment variables needed. It just works.

## API Sources

| API | Purpose | Auth |
|-----|---------|------|
| [DexScreener](https://docs.dexscreener.com) | Token search, pairs, trending, profiles | None |
| [GeckoTerminal](https://www.geckoterminal.com/dex-api) | OHLCV candlestick data | None |

## Project Structure

```
talons-dex/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main dashboard
│   ├── globals.css         # Global styles
│   └── pair/
│       └── [chainId]/
│           └── [pairAddress]/
│               └── page.tsx # Pair detail page
├── components/
│   ├── Header.tsx          # Search + navigation
│   ├── Dashboard.tsx       # Main dashboard with tabs
│   ├── TokenTable.tsx      # Data table
│   ├── StatsBar.tsx        # Summary statistics
│   ├── PairChart.tsx       # Candlestick chart
│   └── PairInfo.tsx        # Token info panel
├── lib/
│   ├── api.ts             # API wrappers
│   └── utils.ts           # Formatting utilities
└── public/
```

## License

MIT
