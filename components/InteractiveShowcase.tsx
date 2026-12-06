"use client";

import { useState, useRef } from "react";
import { sound } from "@/lib/audio";
import {
  Zap,
  Activity,
  CheckCircle2,
  SlidersHorizontal,
  Terminal,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

interface ArchitectureDemo {
  id: string;
  label: string;
  file: string;
  rawLabel: string;
  code: string;
  bytes: string;
  latency: string;
  matrixTitle: string;
  badge: string;
  metrics: Array<{ label: string; value: string; unit?: string; note: string; accent?: string }>;
  summaryTitle: string;
  summary: string;
  protocol: string;
}

const DEMOS: ArchitectureDemo[] = [
  {
    id: "asclepius",
    label: "Asclepius Medical AI",
    file: "terminal // asclepius-engine.ts",
    rawLabel: "[RAW CLINICAL TELEMETRY]",
    code: `// ASCLEPIUS LOCAL-FIRST CLINICAL ENGINE
interface ClinicalPayload {
  session_id: "RURAL-CLINIC-07",
  biometrics: {
    heart_rate_bpm: 114,
    spO2_percent: 94.2,
    systolic_bp: 138,
    diastolic_bp: 88,
    core_temp_c: 38.4
  },
  symptoms: ["acute_cephalalgia", "ocular_strain", "fatigue"],
  language_target: ["en-US", "bn-BD"],
  local_cache_mode: "zero-cloud-offline"
}

const diagnosis = await MedicalIntelligence.infer({
  confidence_threshold: 0.94,
  generateBilingualSummary: true
});`,
    bytes: "1,420",
    latency: "34ms",
    matrixTitle: "ASCLEPIUS CLINICAL DIAGNOSTIC MATRIX",
    badge: "CONFIDENCE: 94.6%",
    metrics: [
      { label: "Heart Rate", value: "114", unit: "BPM", note: "Elevated (Mild Tachycardia)", accent: "text-amber-400" },
      { label: "Blood Oxygen (SpO2)", value: "94.2", unit: "%", note: "Monitor Closely", accent: "text-[#00D9FF]" },
      { label: "Privacy Mode", value: "LOCAL", note: "Zero-Cloud Offline Cache", accent: "text-emerald-400" },
    ],
    summaryTitle: "Synthesized Clinical Summary (Bilingual Ready)",
    summary:
      "Elevated cardiovascular strain and pyrexia detected. Recommend immediate electrolyte rehydration, rest observation, and structured physician handoff in English & Bengali.",
    protocol:
      "PROTOCOL: Log vitals locally, administer oral rehydration, and flag for clinical review if SpO2 drops below 92%.",
  },
  {
    id: "astrovitals",
    label: "AstroVitals Space Health",
    file: "terminal // astrovitals-shield.ts",
    rawLabel: "[DEEP-SPACE TELEMETRY]",
    code: `// ASTROVITALS NEURO-SHIELD (NASA SPACE APPS 2026)
interface AstronautVitals {
  crew_id: "ORBIT-04",
  microgravity_hours: 1480,
  radiation_exposure_mSv: 1.82,
  intracranial_index: "elevated",
  hrv_ms: 42,
  anomaly_detector: "autonomous-edge-v2"
}

const alert = AstroVitals.evaluateCrewState({
  autonomyLevel: "DEEP_SPACE_NO_COMMS",
  triggerPreventiveProtocol: true
});`,
    bytes: "1,180",
    latency: "19ms",
    matrixTitle: "ASTROVITALS AUTONOMOUS CREW GUARDIAN",
    badge: "NOMINAL · GUARDIAN ACTIVE",
    metrics: [
      { label: "Radiation Dose", value: "1.82", unit: "mSv", note: "Within Mission Threshold", accent: "text-[#00D9FF]" },
      { label: "HRV Recovery", value: "42", unit: "ms", note: "Microgravity Fatigue Signal", accent: "text-amber-400" },
      { label: "Autonomy Mode", value: "EDGE", note: "Zero Ground-Link Required", accent: "text-emerald-400" },
    ],
    summaryTitle: "Autonomous Orbital Directive",
    summary:
      "Microgravity-induced ocular and circadian strain detected during extended orbital cycle. Initiating adaptive cabin lighting and fluid-shift countermeasures.",
    protocol:
      "PROTOCOL: Engage 20-min low-lux optical recovery cycle, hydrate 300ml electrolytes, and queue biometric sync.",
  },
  {
    id: "agroresq",
    label: "AgroResQ C++ Engine",
    file: "terminal // agroresq-allocator.cpp",
    rawLabel: "[DISASTER RELIEF GRAPH]",
    code: `// AGRORESQ ALGORITHMIC RELIEF ENGINE (C++)
struct FloodZoneNode {
  std::string district = "Sylhet-North";
  double crop_loss_index = 0.78;
  int affected_farms = 420;
  int priority_weight = 94;
};

auto dispatchPlan = ReliefOptimizer::allocate(
  floodZones,
  supplyDepots,
  Constraint::MIN_RESPONSE_TIME
);`,
    bytes: "960",
    latency: "4ms",
    matrixTitle: "AGRORESQ DISASTER RECOVERY MATRIX",
    badge: "C++ CORE · 4MS SOLVE",
    metrics: [
      { label: "Priority Index", value: "94", unit: "/100", note: "High-Urgency Agricultural Zone", accent: "text-amber-400" },
      { label: "Affected Farms", value: "420", note: "Mapped to Nearest Relief Depot", accent: "text-[#00D9FF]" },
      { label: "Route Engine", value: "OPTIMAL", note: "Shortest-Path Dispatch Ready", accent: "text-emerald-400" },
    ],
    summaryTitle: "Algorithmic Relief & Soil Recovery Plan",
    summary:
      "Computed optimal supply routing across flood-affected agricultural clusters with prioritized seed-kit dispatch and post-flood soil salinity recovery guidelines.",
    protocol:
      "PROTOCOL: Dispatch emergency seed & drainage kits via Route A-2 and activate post-flood soil rehabilitation checklist.",
  },
];

export default function InteractiveShowcase() {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [activeId, setActiveId] = useState(DEMOS[0].id);
  const containerRef = useRef<HTMLDivElement>(null);

  const demo = DEMOS.find((d) => d.id === activeId) ?? DEMOS[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const percent = Math.max(10, Math.min(90, (x / rect.width) * 100));
    setSliderPosition(percent);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!containerRef.current || !e.touches[0]) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    const percent = Math.max(10, Math.min(90, (x / rect.width) * 100));
    setSliderPosition(percent);
  };

  return (
    <section id="lab" className="relative bg-[#08090B] py-24 border-t border-b border-white/[0.08] overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        {/* Section Header + Demo Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div>
            <div className="font-mono text-xs text-[#00D9FF] uppercase tracking-[0.25em] mb-3 flex items-center gap-2">
              <Zap className="w-4 h-4" />
              <span>Interactive Architecture Demonstration</span>
            </div>
            <h2 className="font-display font-black text-3xl md:text-5xl text-white tracking-tight uppercase">
              From Raw Code<span className="text-[#00D9FF]">.</span> To Living Intelligence
              <span className="text-[#00D9FF]">.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DEMOS.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  sound.playClick();
                  setActiveId(item.id);
                }}
                className={`px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-all cursor-pointer ${
                  activeId === item.id
                    ? "bg-[#00D9FF] text-[#08090B] font-bold shadow-[0_0_18px_rgba(0,217,255,0.4)]"
                    : "bg-[#111418] text-white/60 hover:text-white border border-white/10"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Comparison Slider Container */}
        <div
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          className="relative h-[480px] md:h-[520px] rounded-2xl overflow-hidden border border-white/10 bg-[#111418] cursor-ew-resize select-none shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
        >
          {/* SIDE A: RAW DATA & CODE */}
          <div className="absolute inset-0 bg-[#0c0e12] p-6 md:p-10 font-mono text-xs md:text-sm text-white/80 overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <div className="flex items-center gap-2 text-white/40">
                  <span className="w-3 h-3 rounded-full bg-red-500/80" />
                  <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <span className="w-3 h-3 rounded-full bg-green-500/80" />
                  <span className="ml-2 text-xs text-[#00D9FF] flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{demo.file}</span>
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-widest text-white/40 font-bold">
                  {demo.rawLabel}
                </span>
              </div>

              <pre className="text-white/75 leading-relaxed font-mono text-[11px] md:text-xs overflow-hidden">
                <code>{demo.code}</code>
              </pre>
            </div>

            <div className="flex items-center gap-4 text-white/40 text-[11px]">
              <span className="text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Synthesis Buffer
              </span>
              <span>Input Bytes: {demo.bytes}</span>
              <span>Inference: {demo.latency}</span>
            </div>
          </div>

          {/* SIDE B: LIVING INTELLIGENCE */}
          <div
            className="absolute inset-0 bg-[#08090B] p-6 md:p-10 border-r border-[#00D9FF] overflow-hidden flex flex-col justify-between shadow-[10px_0_40px_rgba(0,217,255,0.25)]"
            style={{ width: `${sliderPosition}%` }}
          >
            <div className="w-[1000px] max-w-none">
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6 max-w-[850px]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#00D9FF] animate-ping" />
                  <span className="font-mono text-xs text-[#00D9FF] font-bold flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    <span>{demo.matrixTitle}</span>
                  </span>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {demo.badge}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 max-w-[850px] mb-6">
                {demo.metrics.map((m) => (
                  <div key={m.label} className="p-4 rounded-xl bg-[#111418] border border-white/10">
                    <div className="font-mono text-[10px] text-white/40 uppercase">{m.label}</div>
                    <div className="font-display font-black text-2xl text-white mt-1">
                      {m.value}{" "}
                      {m.unit && <span className="text-xs text-white/40 font-mono">{m.unit}</span>}
                    </div>
                    <div className={`font-mono text-[10px] mt-1 ${m.accent || "text-[#00D9FF]"}`}>
                      {m.note}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-[#111418] border border-white/10 max-w-[850px] space-y-2.5">
                <div className="font-mono text-[10px] text-[#00D9FF] uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{demo.summaryTitle}</span>
                </div>
                <p className="text-xs text-white/80 leading-relaxed font-sans">{demo.summary}</p>
                <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-400 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                  <span>{demo.protocol}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-[#00D9FF] pt-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Rendered from raw telemetry in {demo.latency}</span>
            </div>
          </div>

          {/* DRAGGABLE DIVIDER LINE & HANDLE */}
          <div
            className="absolute top-0 bottom-0 w-1 bg-[#00D9FF] shadow-[0_0_15px_#00D9FF] pointer-events-none flex items-center justify-center"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="w-8 h-8 rounded-full bg-[#08090B] border-2 border-[#00D9FF] text-[#00D9FF] flex items-center justify-center text-xs shadow-lg font-mono">
              ↔
            </div>
          </div>
        </div>

        {/* Drag Helper Text */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 font-mono text-[11px] text-white/40">
          <span className="flex items-center gap-1.5">
            <SlidersHorizontal className="w-3 h-3 text-[#00D9FF]" />
            <span>← Slide left/right to compare Raw Code vs Living UI →</span>
          </span>
          <span className="text-[#00D9FF]">Interactive engine switcher · 3 flagship architectures</span>
        </div>
      </div>
    </section>
  );
}
