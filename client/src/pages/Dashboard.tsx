/**
 * FolkCompute — account dashboard.
 * Network figures shown here are from the legacy GreenWaveCoin coordinator.
 * Protected page: requires login. Shows account details. It does not rank people or quote a reward.
 */

import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useNetworkStats } from "@/hooks/useCoordinator";
import { ETH_ADDRESS_RE } from "@shared/wallet";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import {
  Zap, Trophy, Cpu, Wallet, Github, ExternalLink,
  LogOut, ArrowLeft, CheckCircle2, Loader2,
  Activity, Users, BarChart3, Settings
} from "lucide-react";

const POLYGONSCAN_URL = "https://polygonscan.com/address/";

// ─── Dashboard Page ───────────────────────────────────────────────────────────
export default function Dashboard() {
  const { user, loading, logout } = useAuth();

  // Direct coordinator fetches — works on static Vercel deployments
  const { totalResults, uniqueWorkers, currentEpoch, bestAccuracy } = useNetworkStats(30_000);
  const coordinatorStats = { total_tasks: totalResults, active_workers: uniqueWorkers, current_epoch: currentEpoch, best_accuracy: bestAccuracy };

  const [walletInput, setWalletInput] = useState("");
  const [walletSaved, setWalletSaved] = useState(false);
  const [walletError, setWalletError] = useState("");

  const { data: profile, refetch: refetchProfile } = trpc.dashboard.getProfile.useQuery(
    undefined,
    { enabled: !!user }
  );

  const setWalletMutation = trpc.dashboard.setWallet.useMutation({
    onSuccess: () => {
      setWalletSaved(true);
      setWalletError("");
      refetchProfile();
      setTimeout(() => setWalletSaved(false), 3000);
    },
    onError: (err) => setWalletError(err.message),
  });

  // Redirect to login if not authenticated
  if (!loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#020b18", color: "#f0f9ff" }}>
        <div className="text-center max-w-sm mx-auto px-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6" style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)" }}>
            <Zap size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold mb-3" style={{ fontFamily: "Syne, sans-serif" }}>Sign in to access your dashboard</h1>
          <p className="text-sm mb-6" style={{ color: "#64748b" }}>Sign in to manage your account. FolkCompute does not rank contributors or quote a reward.</p>
          <a href={getLoginUrl()}>
            <Button className="w-full" style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)", color: "#020b18", border: "none" }}>
              Sign In
            </Button>
          </a>
          <a href="/" className="mt-4 flex items-center justify-center gap-2 text-sm" style={{ color: "#64748b" }}>
            <ArrowLeft size={14} /> Back to home
          </a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "#020b18" }}>
        <Loader2 size={32} className="animate-spin" style={{ color: "#06b6d4" }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#020b18", color: "#f0f9ff" }}>

      {/* ── Top Bar ── */}
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(6,182,212,0.1)" }}>
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <a href="/" className="flex items-center gap-2 text-sm" style={{ color: "#64748b" }}>
              <ArrowLeft size={15} /> Home
            </a>
            <div className="w-px h-5" style={{ background: "rgba(51,65,85,0.6)" }} />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)" }}>
                <Zap size={14} className="text-white" />
              </div>
              <span className="font-bold text-sm" style={{ fontFamily: "Syne, sans-serif" }}>Worker Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user?.role === "admin" && (
              <a href="/admin">
                <Button variant="outline" size="sm" className="gap-2" style={{ borderColor: "rgba(139,92,246,0.4)", color: "#a78bfa", background: "rgba(139,92,246,0.05)" }}>
                  <Settings size={14} /> Admin
                </Button>
              </a>
            )}
            <span className="text-sm hidden sm:block" style={{ color: "#64748b" }}>{user?.name || user?.email || "Worker"}</span>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => logout()} style={{ borderColor: "rgba(51,65,85,0.5)", color: "#64748b", background: "transparent" }}>
              <LogOut size={14} /> Sign out
            </Button>
          </div>
        </div>
      </nav>

      <div className="container pt-24 pb-16">

        {/* ── Welcome ── */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: "Syne, sans-serif" }}>
            Welcome back, <span style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{user?.name?.split(" ")[0] || "Worker"}</span>
          </h1>
          <p className="text-sm" style={{ color: "#64748b" }}>FolkCompute is under development. Figures below, if any, are from the retiring GreenWaveCoin coordinator.</p>
        </div>

        {/* ── Network Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: <Activity size={18} />, label: "Total Tasks", value: coordinatorStats?.total_tasks?.toLocaleString() ?? "—", color: "#06b6d4" },
            { icon: <Users size={18} />, label: "Active Workers", value: coordinatorStats?.active_workers?.toLocaleString() ?? "—", color: "#10b981" },
            { icon: <BarChart3 size={18} />, label: "Current Epoch", value: coordinatorStats?.current_epoch?.toString() ?? "—", color: "#8b5cf6" },
            { icon: <Trophy size={18} />, label: "Best Accuracy", value: coordinatorStats?.best_accuracy ? `${(coordinatorStats.best_accuracy * 100).toFixed(1)}%` : "—", color: "#f59e0b" },
          ].map(s => (
            <div key={s.label} className="rounded-xl p-4" style={{ background: "rgba(7,20,40,0.8)", border: "1px solid rgba(51,65,85,0.4)" }}>
              <div className="flex items-center gap-2 mb-2" style={{ color: s.color }}>{s.icon}<span className="text-xs">{s.label}</span></div>
              <div className="text-2xl font-bold font-mono" style={{ color: "#f0f9ff" }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Wallet Linkage ── */}
          <div className="lg:col-span-1 rounded-2xl p-6" style={{ background: "rgba(7,20,40,0.8)", border: "1px solid rgba(6,182,212,0.2)" }}>
            <div className="flex items-center gap-2 mb-4">
              <Wallet size={18} style={{ color: "#06b6d4" }} />
              <h2 className="font-bold" style={{ fontFamily: "Syne, sans-serif" }}>Your Wallet</h2>
            </div>

            {profile?.walletAddress ? (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle2 size={14} className="text-[#10b981]" />
                  <span className="text-xs" style={{ color: "#10b981" }}>Wallet linked</span>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg" style={{ background: "rgba(0,0,0,0.3)", border: "1px solid rgba(6,182,212,0.15)" }}>
                  <code className="text-xs flex-1 truncate" style={{ color: "#94a3b8", fontFamily: "JetBrains Mono, monospace" }}>{profile.walletAddress}</code>
                  <a href={`${POLYGONSCAN_URL}${profile.walletAddress}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink size={13} style={{ color: "#06b6d4" }} />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-sm mb-4" style={{ color: "#64748b" }}>A wallet is optional. If you add one, it must be 0x followed by 40 hex characters.</p>
            )}

            <form onSubmit={e => {
              e.preventDefault();
              const trimmed = walletInput.trim();
              if (!ETH_ADDRESS_RE.test(trimmed)) {
                setWalletError("Wallet must be 0x followed by 40 hex characters.");
                return;
              }
              setWalletError("");
              setWalletMutation.mutate({ walletAddress: trimmed });
            }} className="space-y-3">
              <input
                type="text"
                placeholder="0x... Polygon wallet address"
                value={walletInput}
                onChange={e => setWalletInput(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(6,182,212,0.25)", color: "#f0f9ff", fontFamily: "JetBrains Mono, monospace" }}
              />
              {walletError && <p className="text-xs" style={{ color: "#f87171" }}>{walletError}</p>}
              {walletSaved && <p className="text-xs" style={{ color: "#10b981" }}>Wallet saved successfully!</p>}
              <Button type="submit" size="sm" disabled={setWalletMutation.isPending || !walletInput} className="w-full" style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)", color: "#020b18", border: "none" }}>
                {setWalletMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : profile?.walletAddress ? "Update Wallet" : "Link Wallet"}
              </Button>
            </form>
          </div>

          <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: "rgba(7,20,40,0.8)", border: "1px solid rgba(51,65,85,0.4)" }}>
            <h2 className="font-bold mb-2" style={{ fontFamily: "Syne, sans-serif" }}>No ranking</h2>
            <p className="text-sm leading-relaxed" style={{ color: "#64748b" }}>
              FolkCompute does not keep a leaderboard and does not pay for a position.
              The app, when it exists, is for donating idle computer power to real science.
            </p>
          </div>
        </div>

        {/* ── Quick Links ── */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: <Github size={16} />, label: "Previous code", href: "https://github.com/xDejaVu89/greenwavecoin", desc: "Legacy GreenWaveCoin repository" },
            { icon: <ExternalLink size={16} />, label: "Legacy token", href: "https://polygonscan.com/address/0x7709cD433dCCf28467d2c9084f4d4db89f3E87B2", desc: "Retiring GreenWaveCoin contract" },
            { icon: <Cpu size={16} />, label: "Project status", href: "/", desc: "FolkCompute is under development" },
          ].map(l => (
            <a key={l.label} href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
              className="flex items-center gap-3 p-4 rounded-xl hover:border-[rgba(6,182,212,0.4)] transition-colors"
              style={{ background: "rgba(7,20,40,0.6)", border: "1px solid rgba(51,65,85,0.4)" }}>
              <div style={{ color: "#06b6d4" }}>{l.icon}</div>
              <div>
                <div className="text-sm font-semibold" style={{ color: "#f0f9ff" }}>{l.label}</div>
                <div className="text-xs" style={{ color: "#475569" }}>{l.desc}</div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
