/**
 * Earnings estimates are disabled.
 * FolkCompute does not publish a tokens-per-day figure.
 */

import { ArrowLeft, Zap } from "lucide-react";

export default function Benchmark() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#020b18", color: "#f0f9ff" }}>
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(6,182,212,0.1)" }}>
        <div className="container flex items-center justify-between h-16">
          <a href="/" className="flex items-center gap-2 text-sm" style={{ color: "#64748b" }}>
            <ArrowLeft size={15} /> Home
          </a>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)" }}>
              <Zap size={14} className="text-white" />
            </div>
            <span className="font-bold text-sm" style={{ fontFamily: "Syne, sans-serif" }}>FolkCompute</span>
          </div>
        </div>
      </nav>

      <div className="container pt-32 pb-20 max-w-2xl">
        <p className="text-xs uppercase tracking-widest mb-4" style={{ color: "#f59e0b", fontFamily: "JetBrains Mono, monospace" }}>
          Disabled
        </p>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: "Syne, sans-serif" }}>
          No earnings estimate
        </h1>
        <p className="text-lg leading-relaxed mb-4" style={{ color: "#94a3b8" }}>
          FolkCompute does not estimate a payout. The app, when it exists, is for donating idle computer power to real science.
          It is under development. An optional reward is never sold, and this page does not state an amount or a price.
        </p>
        <p className="text-base leading-relaxed" style={{ color: "#64748b" }}>
          The old calculator guessed token amounts from hardware specs. That guess is removed.
          Previous GreenWaveCoin tokens are being retired and are not FLKC.
        </p>
      </div>
    </div>
  );
}
