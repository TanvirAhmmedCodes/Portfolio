"use client";

import { useState } from "react";
import Image from "next/image";
import { RotateCw, ArrowUpRight, ShieldCheck, MapPin, Cpu } from "lucide-react";
import { usePersonal } from "@/lib/usePersonal";
import { sound } from "@/lib/audio";

export default function EngineeringCard3D() {
  const personal = usePersonal();
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const ry = (x - 0.5) * 18;
    const rx = (0.5 - y) * 18;
    setTilt({ rx, ry, gx: x * 100, gy: y * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  return (
    <div
      className="h-full min-h-[430px] perspective-1000 select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div
        className="relative w-full h-full transition-transform duration-300 ease-out preserve-3d"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
        }}
      >
        {/* FRONT FACE: 3D Holographic Engineering Pass */}
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#121822] via-[#0c141d] to-[#08090B] border border-[#00D9FF]/35 p-7 flex flex-col justify-between overflow-hidden shadow-[0_18px_50px_rgba(0,217,255,0.12)]"
          style={{ backfaceVisibility: "hidden" }}
        >
          {/* Dynamic Holographic Foil Sheen */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 0.9 : 0.35,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(0, 217, 255, 0.24), rgba(99, 102, 241, 0.1) 35%, transparent 70%)`,
            }}
          />

          {/* Subtle Technical Dot Grid */}
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(rgba(0, 217, 255, 0.45) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          {/* Top Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[9px] text-emerald-300 uppercase tracking-widest font-semibold">
                VERIFIED PASS
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                setFlipped(true);
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#00D9FF]/15 border border-white/10 hover:border-[#00D9FF]/40 font-mono text-[10px] text-white/75 hover:text-[#00D9FF] transition-colors"
            >
              <RotateCw className="w-3 h-3" />
              <span>Flip</span>
            </button>
          </div>

          {/* Center Emblem & Identity */}
          <div className="relative z-10 my-6 flex flex-col items-start">
            <div className="w-14 h-14 rounded-xl bg-[#08090B]/90 border border-[#00D9FF]/40 flex items-center justify-center mb-5 shadow-[0_0_24px_rgba(0,217,255,0.2)]">
              <Image
                src="/logo.svg"
                alt="Tanvir TA Emblem"
                width={36}
                height={36}
                className="w-9 h-9 object-contain"
              />
            </div>

            <div className="font-mono text-[10px] text-[#00D9FF] uppercase tracking-[0.28em] mb-1.5">
              ID // CSE-2029-BD
            </div>
            <h3 className="font-display font-black text-2xl text-white tracking-tight leading-tight">
              {personal.name}
            </h3>
            <p className="font-mono text-[11px] text-[#A7ABB3] mt-1">
              AI Systems &amp; Software Engineer
            </p>
          </div>

          {/* Telemetry Footer */}
          <div className="relative z-10 pt-5 border-t border-white/10 space-y-2.5 font-mono text-[10px]">
            <div className="flex items-center justify-between text-white/70">
              <span className="inline-flex items-center gap-1.5 text-white/45">
                <Cpu className="w-3 h-3 text-[#00D9FF]" />
                INSTITUTION
              </span>
              <span className="text-white font-semibold">BUBT · CSE</span>
            </div>
            <div className="flex items-center justify-between text-white/70">
              <span className="inline-flex items-center gap-1.5 text-white/45">
                <MapPin className="w-3 h-3 text-[#00D9FF]" />
                COORDINATES
              </span>
              <span className="text-white">23.81° N, 90.41° E</span>
            </div>
            <div className="flex items-center justify-between text-white/70">
              <span className="inline-flex items-center gap-1.5 text-white/45">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                HONORS
              </span>
              <span className="text-[#00D9FF] font-semibold">AI Champion 2026</span>
            </div>
          </div>
        </div>

        {/* BACK FACE: Editorial Philosophy & CTA */}
        <div
          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#111418] via-[#0d1620] to-[#08090B] border border-[#00D9FF]/40 p-7 flex flex-col justify-between overflow-hidden shadow-[0_18px_50px_rgba(0,217,255,0.14)]"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div>
            <div className="flex items-center justify-between mb-5">
              <div className="font-serif text-4xl text-[#00D9FF]/80 leading-none">
                &ldquo;
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 hover:bg-[#00D9FF]/15 border border-white/10 hover:border-[#00D9FF]/40 font-mono text-[10px] text-white/75 hover:text-[#00D9FF] transition-colors"
              >
                <RotateCw className="w-3 h-3" />
                <span>ID Pass</span>
              </button>
            </div>

            <blockquote className="space-y-3">
              <p className="font-serif italic text-lg text-white leading-relaxed whitespace-pre-line">
                {personal.tagline}
              </p>
              <p className="text-xs text-[#A7ABB3] font-light leading-relaxed">
                &ldquo;
                {personal.secondaryTagline ||
                  "I believe technology should not only solve problems but also make the world a better place."}
                &rdquo;
              </p>
            </blockquote>
          </div>

          <div className="pt-6 border-t border-white/10 mt-6">
            <div className="font-serif italic text-xl text-white font-medium mb-1">
              {personal.name}
            </div>
            <div className="font-mono text-[10px] text-[#00D9FF] uppercase tracking-widest">
              {personal.brand} {"//"} BANGLADESH
            </div>

            <div className="mt-5">
              <a
                href="#contact"
                onClick={() => sound.playClick()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#00D9FF] text-[#08090B] font-display font-bold text-xs uppercase tracking-wider hover:bg-[#38e1ff] transition-colors"
              >
                <span>Connect With Me</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
