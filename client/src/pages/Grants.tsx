/**
 * FolkCompute does not run a token sale.
 * Legacy GreenWaveCoin contracts are listed only so they can be identified as retired.
 */

import { ArrowLeft, Award } from "lucide-react";
import {
  LEGACY_GWC_ESCROW,
  LEGACY_GWC_REWARD_ESCROW_V2,
  LEGACY_GWC_TIMELOCK,
  LEGACY_GWC_TOKEN,
} from "@shared/legacy";

const LEGACY_CONTRACTS = [
  { label: "Legacy token", addr: LEGACY_GWC_TOKEN },
  { label: "Legacy reward pool", addr: LEGACY_GWC_ESCROW },
  { label: "Legacy timelock", addr: LEGACY_GWC_TIMELOCK },
  { label: "Legacy reward escrow", addr: LEGACY_GWC_REWARD_ESCROW_V2 },
];

export default function Grants() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#020b18", color: "#f0f9ff" }}>
      <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: "rgba(2,11,24,0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(6,182,212,0.1)" }}>
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <a href="/" className="flex items-center gap-2 text-sm" style={{ color: "#64748b" }}>
              <ArrowLeft size={15} /> Home
            </a>
            <div className="w-px h-5" style={{ background: "rgba(51,65,85,0.6)" }} />
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg, #06b6d4, #10b981)" }}>
                <Award size={14} className="text-white" />
              </div>
              <span className="font-bold text-sm" style={{ fontFamily: "Syne, sans-serif" }}>FolkCompute</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="container pt-28 pb-20 max-w-3xl">
        <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{ fontFamily: "Syne, sans-serif" }}>
          There is no token sale
        </h1>
        <p className="text-lg mb-6 leading-relaxed" style={{ color: "#94a3b8" }}>
          FolkCompute is an app for donating idle computer power to real science, in the style of BOINC.
          It is under development. An optional reward for verified science credit may exist later.
          That reward is never sold. This page does not state an amount or a price.
        </p>
        <p className="text-base mb-10 leading-relaxed" style={{ color: "#64748b" }}>
          This page used to describe a community presale, exchange listings, and a liquidity pool.
          Those plans are withdrawn. FLKC is not an investment pitch.
          Previous GreenWaveCoin tokens are being retired.
        </p>

        <h2 className="text-xl font-bold mb-4" style={{ fontFamily: "Syne, sans-serif" }}>
          Legacy GreenWaveCoin contracts
        </h2>
        <p className="text-sm mb-4" style={{ color: "#64748b" }}>
          Kept so the old deployment can be recognised. These contracts are not FLKC.
        </p>
        <div className="space-y-3">
          {LEGACY_CONTRACTS.map(row => (
            <div key={row.label} className="rounded-xl p-4" style={{ background: "rgba(7,20,40,0.8)", border: "1px solid rgba(51,65,85,0.4)" }}>
              <div className="text-xs mb-1" style={{ color: "#64748b" }}>{row.label}</div>
              <a
                href={`https://polygonscan.com/address/${row.addr}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-mono break-all"
                style={{ color: "#06b6d4" }}
              >
                {row.addr}
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
