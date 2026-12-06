"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "motion/react";
import { navLinks } from "@/lib/config";
import { usePersonal } from "@/lib/usePersonal";
import { useTheme } from "@/components/ThemeProvider";
import { cn } from "@/lib/utils";
import { sound } from "@/lib/audio";
import Logo from "./ui/Logo";
import CommandPalette from "./CommandPalette";
import ResumeModal from "./ResumeModal";
import {
  Volume2,
  VolumeX,
  ArrowUpRight,
  Menu,
  X,
  Sun,
  Moon,
  Search,
} from "lucide-react";

export default function Navbar() {
  const personal = usePersonal();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("#home");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    sound.setupGlobalAutoplay();
    const unsubscribe = sound.subscribe((enabled, musicActive) => {
      setSoundEnabled(enabled);
      setIsPlaying(musicActive);
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Custom event so Hero or other sections can open the Resume Modal
    const onOpenResume = () => setResumeOpen(true);
    window.addEventListener("tanvir:open-resume", onOpenResume);

    // Active section observer
    const sectionIds = navLinks.map((l) => l.href.replace("#", ""));
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveSection(`#${visible[0].target.id}`);
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("tanvir:open-resume", onOpenResume);
      observer.disconnect();
      unsubscribe();
    };
  }, []);

  const handleSoundToggle = () => {
    sound.toggle();
  };

  return (
    <>
      {/* Top Reading Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#00D9FF] via-[#7ae5ff] to-[#00D9FF] origin-left z-[60] shadow-[0_0_12px_rgba(0,217,255,0.7)]"
      />

      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-[#08090B]/94 backdrop-blur-xl border-b border-white/[0.08] shadow-[0_4px_30px_rgba(0,0,0,0.45)]"
            : "bg-transparent",
        )}
      >
        <nav
          aria-label="Primary Navigation"
          className="max-w-[1440px] mx-auto px-6 md:px-12 flex items-center justify-between h-20 md:h-24"
        >
          {/* Left: Brand logo & name */}
          <a
            href="#home"
            onClick={() => sound.playClick()}
            className="flex items-center gap-3.5 group cursor-pointer"
          >
            <Logo size={36} />
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-black text-xl tracking-tight text-white group-hover:text-[#00D9FF] transition-colors">
                {personal.brand}
              </span>
              <span className="font-mono text-xs text-[#00D9FF] font-bold">®</span>
            </div>
          </a>

          {/* Center: Editorial navigation links with active indicator */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-8 px-6 py-2 rounded-full border border-white/[0.08] bg-[#111418]/70 backdrop-blur-md shadow-[0_4px_20px_rgba(0,0,0,0.25)]">
            {navLinks.map((l) => {
              const isActive = activeSection === l.href;
              return (
                <a
                  key={l.href}
                  href={l.href}
                  onMouseEnter={() => sound.playHover()}
                  onClick={() => sound.playClick()}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "text-xs uppercase tracking-[0.18em] font-mono transition-colors relative py-1 group",
                    isActive ? "text-[#00D9FF] font-bold" : "text-white/60 hover:text-white",
                  )}
                >
                  {l.label}
                  <span
                    className={cn(
                      "absolute bottom-0 left-0 h-[2px] bg-[#00D9FF] transition-all duration-300 rounded-full",
                      isActive ? "w-full" : "w-0 group-hover:w-full",
                    )}
                  />
                </a>
              );
            })}
          </div>

          {/* Right: Command Palette + Theme + Sound Controller + Let's Talk CTA */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Command Palette Button */}
            <button
              onClick={() => {
                sound.playClick();
                setPaletteOpen(true);
              }}
              aria-label="Open command palette (Ctrl+K)"
              title="Quick Navigation (Ctrl+K)"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-full border border-white/10 bg-[#111418]/80 text-white/60 hover:text-[#00D9FF] hover:border-[#00D9FF]/40 text-xs font-mono transition-all cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline text-[10px] text-white/40">⌘K</span>
            </button>

            {/* Theme Switcher */}
            <button
              onClick={() => {
                sound.playClick();
                toggleTheme();
              }}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="p-2.5 rounded-full border border-white/10 bg-[#111418]/80 text-white/70 hover:text-[#00D9FF] hover:border-[#00D9FF]/40 transition-all cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>

            {/* Unified Sound Toggle */}
            <button
              onClick={handleSoundToggle}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-mono transition-all duration-300 group cursor-pointer shadow-md",
                isPlaying
                  ? "bg-[#00D9FF]/10 border-[#00D9FF]/50 text-[#00D9FF] hover:bg-[#00D9FF]/20 shadow-[0_0_15px_rgba(0,217,255,0.25)]"
                  : soundEnabled
                    ? "bg-[#00D9FF]/5 border-[#00D9FF]/30 text-[#00D9FF]/90 hover:bg-[#00D9FF]/15"
                    : "bg-[#111418]/80 border-white/10 text-white/40 hover:text-white hover:border-white/20",
              )}
              title={isPlaying ? "Mute All Sound & Music" : soundEnabled ? "Click to Start Ambient Soundtrack" : "Unmute Sound"}
            >
              {isPlaying ? (
                <>
                  <div className="flex items-end gap-[2px] h-3">
                    <span className="w-[2px] rounded-full bg-[#00D9FF] animate-[soundwave_0.8s_ease-in-out_infinite] h-3" />
                    <span className="w-[2px] rounded-full bg-[#00D9FF] animate-[soundwave_1.1s_ease-in-out_infinite_0.2s] h-3.5" />
                    <span className="w-[2px] rounded-full bg-[#00D9FF] animate-[soundwave_0.9s_ease-in-out_infinite_0.4s] h-2.5" />
                  </div>
                  <span className="tracking-wider font-bold hidden xl:inline">SOUND ON</span>
                </>
              ) : soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#00D9FF]" />
                  <span className="tracking-wider font-semibold hidden xl:inline">SOUND</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-white/40 group-hover:text-white" />
                  <span className="tracking-wider hidden xl:inline">MUTED</span>
                </>
              )}
            </button>

            {/* Let's Talk CTA */}
            <a
              href="#contact"
              onClick={() => sound.playClick()}
              className="group inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#00D9FF] text-[#08090B] font-display font-bold text-xs uppercase tracking-wider hover:bg-[#38e1ff] hover:shadow-[0_0_25px_rgba(0,217,255,0.45)] hover:-translate-y-0.5 transition-all duration-300"
            >
              <span>Let&apos;s talk</span>
              <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
          </div>

          {/* Mobile menu buttons */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              onClick={() => {
                sound.playClick();
                toggleTheme();
              }}
              aria-label="Toggle theme"
              className="p-2 rounded-lg border border-white/10 bg-[#111418] text-white/70 hover:text-[#00D9FF] transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={handleSoundToggle}
              aria-label="Toggle sound"
              className={cn(
                "p-2 rounded-lg border text-xs font-mono transition-all",
                soundEnabled
                  ? "bg-[#00D9FF]/10 border-[#00D9FF]/40 text-[#00D9FF]"
                  : "bg-[#111418] border-white/10 text-white/40",
              )}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#00D9FF]" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              aria-label="Toggle navigation menu"
              aria-expanded={open}
              onClick={() => {
                sound.playClick();
                setOpen((v) => !v);
              }}
              className="p-2.5 rounded-lg border border-white/10 bg-[#111418]/80 text-white hover:text-[#00D9FF] transition-colors"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden bg-[#08090B]/98 backdrop-blur-2xl border-b border-white/10 overflow-hidden"
            >
              <div className="px-6 py-8 flex flex-col gap-3">
                {navLinks.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => {
                      sound.playClick();
                      setOpen(false);
                    }}
                    className={cn(
                      "font-display text-xl py-2 border-b border-white/5 flex items-center justify-between",
                      activeSection === l.href ? "text-[#00D9FF]" : "text-white/80 hover:text-[#00D9FF]",
                    )}
                  >
                    <span>{l.label}</span>
                    <span className="font-mono text-xs text-[#00D9FF]">→</span>
                  </a>
                ))}

                <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setOpen(false);
                      setResumeOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-full border border-white/15 text-xs font-mono text-white/80 hover:border-[#00D9FF] hover:text-[#00D9FF]"
                  >
                    View / Save CV
                  </button>
                  <a
                    href="#contact"
                    onClick={() => setOpen(false)}
                    className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-[#00D9FF] text-[#08090B] font-display font-bold text-xs uppercase"
                  >
                    <span>Let&apos;s talk</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenResume={() => setResumeOpen(true)}
      />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}
