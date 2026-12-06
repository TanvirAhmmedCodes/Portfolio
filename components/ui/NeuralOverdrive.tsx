"use client";

import { useEffect, useRef, useState } from "react";
import { X, Zap } from "lucide-react";

const GLYPHS = ["0", "1", "T", "A", "λ", "∑", "AI", "C+", "TS", "01"];

export default function NeuralOverdrive() {
  const [active, setActive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onToggle = () => setActive((prev) => !prev);
    window.addEventListener("toggle-neural-overdrive", onToggle);
    return () => window.removeEventListener("toggle-neural-overdrive", onToggle);
  }, []);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const fontSize = 14;
    let columns = 0;
    let drops: number[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      columns = Math.floor(canvas.width / fontSize);
      drops = Array.from({ length: columns }, () => Math.random() * -40);
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      ctx.fillStyle = "rgba(8, 9, 11, 0.08)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${fontSize}px monospace`;
      for (let i = 0; i < drops.length; i++) {
        const text = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        ctx.fillStyle = i % 5 === 0 ? "rgba(52, 211, 153, 0.55)" : "rgba(0, 217, 255, 0.45)";
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 0.65;
      }
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[5] pointer-events-none opacity-45"
      />
      <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#08090B]/90 backdrop-blur-md border border-emerald-400/40 shadow-[0_0_24px_rgba(52,211,153,0.2)]">
        <Zap className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-emerald-300">
          Neural Overdrive Active
        </span>
        <button
          type="button"
          onClick={() => setActive(false)}
          aria-label="Disable Neural Overdrive"
          className="p-0.5 rounded hover:bg-white/10 text-white/60 hover:text-white transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </>
  );
}
