// src/components/BattleLoaders.jsx
//
// Battle-themed loading states for CPBattle. Drop any of these in wherever
// you currently show a spinner — matchmaking, room connect, rating calc,
// bracket generation, or a plain inline button/page loader.
//
// All five share the app's existing tokens (#0A0E17 / #121826 / #1F2937 /
// #FF6A3D / #4169E1 / #AA00AA, Space Grotesk + mono) so they drop in without
// any extra design work.
//
// Usage:
//   import { DuelLoader, HPBarLoader, RankCalcLoader, BracketLoader, ClashSpinner } from "./components/BattleLoaders";
//   <DuelLoader label="Finding opponent" />

import { Swords, Zap } from "lucide-react";

// Shared keyframes/styles, injected once. Scoped with a `bl-` prefix so it
// never collides with anything else in the app.
function LoaderStyles() {
  return (
    <style>{`
      @keyframes bl-clash-left {
        0%, 100% { transform: translateX(-14px) rotate(-35deg); }
        50% { transform: translateX(-2px) rotate(-8deg); }
      }
      @keyframes bl-clash-right {
        0%, 100% { transform: translateX(14px) rotate(35deg) scaleX(-1); }
        50% { transform: translateX(2px) rotate(8deg) scaleX(-1); }
      }
      @keyframes bl-spark {
        0%, 40% { opacity: 0; transform: scale(0.4); }
        50% { opacity: 1; transform: scale(1.15); }
        65% { opacity: 0; transform: scale(1.6); }
        100% { opacity: 0; transform: scale(1.6); }
      }
      @keyframes bl-dots {
        0%, 20% { opacity: 0; }
        50% { opacity: 1; }
        100% { opacity: 0; }
      }
      @keyframes bl-hp-drain {
        0% { width: 100%; }
        45% { width: 100%; }
        55% { width: 28%; }
        90% { width: 28%; }
        100% { width: 100%; }
      }
      @keyframes bl-hp-flash {
        0%, 45% { opacity: 0; }
        50% { opacity: 1; }
        60%, 100% { opacity: 0; }
      }
      @keyframes bl-rank-tick {
        0% { transform: translateY(0); }
        100% { transform: translateY(-50%); }
      }
      @keyframes bl-ring-pulse {
        0% { transform: scale(0.85); opacity: 0.9; }
        100% { transform: scale(1.6); opacity: 0; }
      }
      @keyframes bl-spin-slow {
        to { transform: rotate(360deg); }
      }
      @keyframes bl-draw-line {
        to { stroke-dashoffset: 0; }
      }
      @keyframes bl-node-pop {
        0%, 100% { opacity: 0.35; }
        50% { opacity: 1; }
      }
      @keyframes bl-fade-in {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: translateY(0); }
      }
    `}</style>
  );
}

/* ------------------------------------------------------------------ */
/* 1. DuelLoader — two swords clashing, for matchmaking / "vs" screens */
/* ------------------------------------------------------------------ */
export function DuelLoader({ label = "Finding opponent" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-6 py-10">
      <LoaderStyles />
      <div className="relative w-24 h-24 flex items-center justify-center">
        <Swords
          size={34}
          style={{
            color: "#FF6A3D",
            position: "absolute",
            animation: "bl-clash-left 1.1s ease-in-out infinite",
          }}
        />
        <Swords
          size={34}
          style={{
            color: "#4169E1",
            position: "absolute",
            animation: "bl-clash-right 1.1s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 10,
            height: 10,
            borderRadius: "9999px",
            background:
              "radial-gradient(circle, #FFE3A3 0%, #FF6A3D 55%, transparent 75%)",
            animation: "bl-spark 1.1s ease-in-out infinite",
          }}
        />
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#8B95A7]">
        {label}
        <span style={{ display: "inline-block", width: 18, textAlign: "left" }}>
          <span style={{ animation: "bl-dots 1.4s steps(1) infinite", animationDelay: "0s" }}>.</span>
          <span style={{ animation: "bl-dots 1.4s steps(1) infinite", animationDelay: "0.2s" }}>.</span>
          <span style={{ animation: "bl-dots 1.4s steps(1) infinite", animationDelay: "0.4s" }}>.</span>
        </span>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. HPBarLoader — an HP bar taking a hit and regenerating, on loop   */
/* ------------------------------------------------------------------ */
export function HPBarLoader({ label = "Loading battlefield" }) {
  return (
    <div className="flex flex-col items-center gap-3 w-full max-w-xs mx-auto py-6">
      <LoaderStyles />
      <div className="flex items-center justify-between w-full font-mono text-[10px] uppercase tracking-[0.2em] text-[#8B95A7]">
        <span>HP</span>
        <span>{label}</span>
      </div>
      <div className="relative w-full h-3 rounded-full bg-[#121826] border border-[#1F2937] overflow-hidden">
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "9999px",
            background: "linear-gradient(90deg, #FF6A3D, #FFB84D)",
            animation: "bl-hp-drain 2.2s ease-in-out infinite",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#fff",
            animation: "bl-hp-flash 2.2s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. RankCalcLoader — rating digits cycling through CF-style colors   */
/* ------------------------------------------------------------------ */
const RANK_COLORS = ["#8B95A7", "#3CB371", "#4169E1", "#AA00AA", "#FF8C00", "#FF3030"];

export function RankCalcLoader({ label = "Calculating rating" }) {
  const digits = "482913";
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <LoaderStyles />
      <div className="relative h-10 overflow-hidden">
        <div
          className="flex flex-col items-center"
          style={{ animation: "bl-rank-tick 1.6s steps(6) infinite" }}
        >
          {[...digits, ...digits].map((d, i) => (
            <span
              key={i}
              className="font-['Space_Grotesk',sans-serif] font-bold text-3xl leading-10 tabular-nums"
              style={{ color: RANK_COLORS[i % RANK_COLORS.length] }}
            >
              {d}
              {d.length === 1 ? "00" : ""}
            </span>
          ))}
        </div>
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#8B95A7]">
        {label}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. BracketLoader — a tournament bracket drawing itself in           */
/* ------------------------------------------------------------------ */
export function BracketLoader({ label = "Building bracket" }) {
  const lineStyle = {
    stroke: "#FF6A3D",
    strokeWidth: 2,
    fill: "none",
    strokeDasharray: 60,
    strokeDashoffset: 60,
    animation: "bl-draw-line 1.8s ease-in-out infinite",
  };
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <LoaderStyles />
      <svg width="140" height="90" viewBox="0 0 140 90" fill="none">
        <path d="M6 12 H30 V45 H50" style={{ ...lineStyle, animationDelay: "0s" }} />
        <path d="M6 40 H30 V45 H50" style={{ ...lineStyle, animationDelay: "0.15s" }} />
        <path d="M6 68 H30 V45 H50" style={{ ...lineStyle, animationDelay: "0.3s", display: "none" }} />
        <path d="M6 78 H30 V45 H50" style={{ ...lineStyle, animationDelay: "0.45s" }} />
        <path d="M50 45 H90 V45 H134" style={{ ...lineStyle, stroke: "#4169E1", animationDelay: "0.6s" }} />
        {[
          [6, 12],
          [6, 40],
          [6, 78],
          [50, 45],
          [134, 45],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={4}
            fill={i === 4 ? "#AA00AA" : "#FF6A3D"}
            style={{ animation: "bl-node-pop 1.8s ease-in-out infinite", animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </svg>
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#8B95A7]">
        {label}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. ClashSpinner — compact inline spinner, e.g. inside a button      */
/* ------------------------------------------------------------------ */
export function ClashSpinner({ size = 16 }) {
  return (
    <span
      className="relative inline-flex items-center justify-center"
      style={{ width: size + 10, height: size + 10 }}
    >
      <LoaderStyles />
      <span
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "9999px",
          border: "2px solid #FF6A3D",
          animation: "bl-ring-pulse 1s ease-out infinite",
        }}
      />
      <Zap
        size={size}
        style={{
          color: "#FF6A3D",
          position: "relative",
          animation: "bl-spin-slow 1.4s linear infinite",
        }}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Showcase — drop this in a route while wiring things up to eyeball   */
/* all five side by side against the real app background.             */
/* ------------------------------------------------------------------ */
export default function LoaderShowcase() {
  return (
    <div className="min-h-screen w-full bg-[#0A0E17] text-[#E5E9F0] antialiased px-6 sm:px-10 py-16">
      <div className="max-w-5xl mx-auto">
        <h1 className="font-['Space_Grotesk',sans-serif] text-2xl font-bold mb-1">
          Battle Loaders
        </h1>
        <p className="font-mono text-sm text-[#8B95A7] mb-10">
          Five loading states, all on the CPBattle palette.
        </p>

        <div className="grid sm:grid-cols-2 gap-4" style={{ animation: "bl-fade-in 0.4s ease-out" }}>
          <div className="bg-[#121826] border border-[#1F2937] rounded-xl">
            <DuelLoader />
          </div>
          <div className="bg-[#121826] border border-[#1F2937] rounded-xl flex items-center justify-center px-6">
            <HPBarLoader />
          </div>
          <div className="bg-[#121826] border border-[#1F2937] rounded-xl">
            <RankCalcLoader />
          </div>
          <div className="bg-[#121826] border border-[#1F2937] rounded-xl">
            <BracketLoader />
          </div>
        </div>

        <div className="mt-6 bg-[#121826] border border-[#1F2937] rounded-xl p-5 flex items-center gap-3">
          <button className="inline-flex items-center gap-2 bg-[#FF6A3D] text-[#0A0E17] font-mono font-semibold text-sm rounded-lg px-6 py-3 opacity-80 cursor-not-allowed">
            <ClashSpinner size={15} />
            Joining battle...
          </button>
          <span className="font-mono text-xs text-[#8B95A7]">
            ← ClashSpinner, for inline button states
          </span>
        </div>
      </div>
    </div>
  );
}