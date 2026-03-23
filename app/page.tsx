import Header from "@/components/Header";
import Dashboard from "@/components/Dashboard";

export const revalidate = 60; // ISR: refresh every 60 seconds

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Dashboard />
      </main>
      <footer className="border-t border-border-primary py-6 px-4">
        <div className="max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-text-secondary">Talons DEX</span>
            <span>•</span>
            <span>Real-time token explorer</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Data from DexScreener & GeckoTerminal</span>
            <span>•</span>
            <span>No API keys required</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
