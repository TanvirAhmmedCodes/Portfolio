"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { sound } from "@/lib/audio";

const SECTIONS = [
  { id: "hero", code: "01", label: "Hero" },
  { id: "projects", code: "02", label: "Projects" },
  { id: "lab", code: "03", label: "Lab" },
  { id: "about", code: "04", label: "About" },
  { id: "achievements", code: "05", label: "Honors" },
  { id: "skills", code: "06", label: "Stack" },
  { id: "github", code: "07", label: "GitHub" },
  { id: "contact", code: "08", label: "Contact" },
];

export default function ScrollProgressHUD() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const [activeId, setActiveId] = useState("hero");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-30% 0px -50% 0px", threshold: [0.1, 0.35, 0.6] }
    );

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const jumpTo = (id: string) => {
    sound.playClick();
    if (id === "hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Top Razor Neon Scroll Progress Beam */}
      <motion.div
        style={{ scaleX, transformOrigin: "0% 50%" }}
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] bg-gradient-to-r from-[#00D9FF] via-[#38E1FF] to-indigo-400 shadow-[0_0_12px_rgba(0,217,255,0.85)] pointer-events-none"
      />

      {/* Right-Edge Desktop Section Telemetry Rail */}
      <nav
        aria-label="Section telemetry navigation"
        className="hidden 2xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-2.5 p-2 rounded-full bg-[#0c0e12]/70 backdrop-blur-md border border-white/[0.08]"
      >
        {SECTIONS.map((sec) => {
          const isActive = activeId === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => jumpTo(sec.id)}
              title={`${sec.code} - ${sec.label}`}
              aria-label={`Jump to ${sec.label}`}
              className="group relative flex items-center justify-center w-4 h-4"
            >
              <span
                className={`block rounded-full transition-all duration-300 ${
                  isActive
                    ? "w-2.5 h-2.5 bg-[#00D9FF] shadow-[0_0_10px_#00D9FF]"
                    : "w-1.5 h-1.5 bg-white/30 group-hover:bg-white/75"
                }`}
              />
              <span className="pointer-events-none opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 transition-all absolute right-7 px-2.5 py-1 rounded-md bg-[#0c0e12]/95 border border-white/15 font-mono text-[10px] text-white whitespace-nowrap shadow-lg">
                <span className="text-[#00D9FF] mr-1.5">{sec.code}</span>
                {sec.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
