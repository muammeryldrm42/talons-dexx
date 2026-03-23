import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Talons DEX — Real-time Token Explorer",
  description:
    "Track trending tokens, discover new pairs, and analyze DEX activity across multiple chains. Powered by DexScreener.",
  keywords: ["dex", "token", "crypto", "trading", "defi", "meme coins"],
  openGraph: {
    title: "Talons DEX",
    description: "Real-time multi-chain token explorer",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-bg-primary text-text-primary antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
