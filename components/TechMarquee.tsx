"use client";

import { Sparkles } from "lucide-react";

const MARQUEE_ITEMS = [
  "CHAMPION · AI TALENT HUNT 2026",
  "1ST RUNNER-UP · ESCAPE ROOM CHALLENGE 2026",
  "SEMI-FINALIST · HULT PRIZE 2026",
  "1ST RUNNER-UP · HACKTASYNE 2025",
  "NEXT.JS & TYPESCRIPT",
  "AI & MEDICAL INTELLIGENCE",
  "C / C++ ALGORITHMIC SYSTEMS",
  "PYTHON & MACHINE LEARNING",
  "BUBT CSE · DHAKA",
];

export default function TechMarquee() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-white/[0.07] bg-[#0B0D11]/90 py-3.5 select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#08090B] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#08090B] to-transparent z-10" />

      <div className="marquee-track flex items-center gap-10 whitespace-nowrap w-max">
        {repeated.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.22em] text-white/55 hover:text-[#00D9FF] transition-colors"
          >
            <Sparkles className="w-3 h-3 text-[#00D9FF]/80 shrink-0" />
            <span>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
