"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { usePersonal } from "@/lib/usePersonal";
import { achievements as defaultAchievements, type Achievement } from "@/lib/config";
import { getGithubSnapshot, formatRelativeTime } from "@/lib/github";
import { sound } from "@/lib/audio";
import {
  ArrowDown,
  ArrowUpRight,
  Sparkles,
  MapPin,
  GraduationCap,
  FileText,
  GitBranch,
  Clock,
} from "lucide-react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "@/components/ui/BrandIcons";

const ROLE_TITLES = [
  "Aspiring Software Engineer",
  "AI & Medical Tech Builder",
  "Full-Stack CSE Innovator",
  "AI Talent Hunt 2026 Champion",
];

export default function Hero() {
  const personal = usePersonal();
  const [roleIndex, setRoleIndex] = useState(0);
  const [liveAchievements, setLiveAchievements] = useState<Achievement[]>(defaultAchievements);
  const [repoCount, setRepoCount] = useState<number | null>(null);
  const [latestRepo, setLatestRepo] = useState<{ name: string; url: string; pushedAt: string } | null>(null);
  const [dhakaTime, setDhakaTime] = useState<string>("");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const id = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % ROLE_TITLES.length);
    }, 3200);
    return () => clearInterval(id);
  }, []);

  // Live Dhaka clock for HUD bar
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-US", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setDhakaTime(formatted);
      } catch {
        setDhakaTime("");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  // Live-sync achievements & GitHub repo count so Hero is NEVER stale
  useEffect(() => {
    let active = true;

    fetch("/api/owner-data")
      .then((r) => r.json())
      .then((data) => {
        if (active && Array.isArray(data?.achievements) && data.achievements.length > 0) {
          setLiveAchievements(data.achievements);
        }
      })
      .catch(() => {});

    getGithubSnapshot(false)
      .then((snap) => {
        if (!active) return;
        const count = snap.user?.public_repos ?? snap.repos.length;
        if (count > 0) setRepoCount(count);
        if (snap.repos.length > 0) {
          const newest = snap.repos[0];
          setLatestRepo({
            name: newest.name,
            url: newest.html_url,
            pushedAt: newest.pushed_at,
          });
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const openResume = () => {
    sound.playClick();
    window.dispatchEvent(new CustomEvent("tanvir:open-resume"));
  };

  // Show the latest 3 achievements (newest first) in the floating accolades strip
  const topHonors = [...liveAchievements].reverse().slice(0, 3);

  return (
    <section
      id="hero"
      className="relative min-h-screen bg-[#08090B] flex flex-col justify-between overflow-hidden pt-24 md:pt-28 pb-8"
    >
      <div id="home" className="absolute top-0 left-0 w-px h-px pointer-events-none" aria-hidden="true" />
      {/* 1. ARCHITECTURAL OVERSIZED BACKGROUND TYPOGRAPHY (Z-0) */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden z-0">
        <span
          className="font-display font-black text-[20vw] leading-none text-white/[0.028] tracking-tighter uppercase whitespace-nowrap"
          style={{ letterSpacing: "-0.04em" }}
        >
          {personal.brand}
        </span>
      </div>

      {/* 2. AMBIENT ATMOSPHERIC GLOWS */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[540px] bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.13)_0%,rgba(29,99,237,0.05)_45%,transparent_72%)] blur-3xl" />
        <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-[#08090B] via-[#08090B]/80 to-transparent z-20" />
      </div>

      {/* 3. WIDE CINEMATIC HERO STAGE (Z-10) */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 md:px-12 flex-1 flex flex-col justify-center">
        {/* DESKTOP WIDE EDITORIAL STAGE (lg+) */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="hidden lg:block relative w-full"
        >
          {/* THE WIDE CINEMATIC PHOTOGRAPH CANVAS */}
          <div className="hero-cinematic-stage relative w-full h-[640px] xl:h-[700px] rounded-3xl overflow-hidden border border-white/12 bg-[#0d1014] shadow-[0_30px_95px_rgba(0,0,0,0.92)] ring-1 ring-[#00D9FF]/20">
            {/* Precision Architectural Corner Brackets */}
            <span aria-hidden="true" className="pointer-events-none absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-[#00D9FF]/60 rounded-tl-md z-30" />
            <span aria-hidden="true" className="pointer-events-none absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-[#00D9FF]/60 rounded-tr-md z-30" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 w-5 h-5 border-b-2 border-l-2 border-[#00D9FF]/40 rounded-bl-md z-30" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 w-5 h-5 border-b-2 border-r-2 border-[#00D9FF]/60 rounded-br-md z-30" />

            {/* Original Unmodified Personal Photograph (100% intact visual appearance) */}
            <Image
              src="/tanvir-hero.jpg"
              alt="MD Tanvir Ahmmed - Personal Identity & Portrait"
              fill
              priority
              sizes="1440px"
              className="object-cover"
              style={{
                objectPosition: "72% 12%",
              }}
            />

            {/* Cinematic Gradient Overlays for readability without modifying the photo file */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#08090B]/96 via-[#08090B]/50 to-transparent w-[58%] pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-transparent opacity-90 pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#08090B]/65 via-transparent to-transparent h-28 pointer-events-none" />

            {/* Top-Right Live Telemetry HUD Pill */}
            <div className="absolute top-6 right-6 xl:top-8 xl:right-8 z-20 flex items-center gap-2.5">
              {latestRepo && (
                <a
                  href={latestRepo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#08090B]/85 border border-[#00D9FF]/35 backdrop-blur-md text-[11px] font-mono text-white/85 hover:border-[#00D9FF] hover:text-[#00D9FF] transition-all shadow-lg"
                  title="Latest synced GitHub push"
                >
                  <GitBranch className="w-3.5 h-3.5 text-[#00D9FF]" />
                  <span>Latest Push:</span>
                  <span className="font-bold text-[#00D9FF]">{latestRepo.name}</span>
                  <span className="text-white/40">· {formatRelativeTime(latestRepo.pushedAt)}</span>
                </a>
              )}
              {dhakaTime && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#08090B]/85 border border-white/15 backdrop-blur-md text-[11px] font-mono text-white/75 shadow-lg">
                  <Clock className="w-3 h-3 text-[#00D9FF]" />
                  <span>DHAKA {dhakaTime}</span>
                </div>
              )}
            </div>

            {/* Giant Bold Name Watermark */}
            <div className="absolute top-8 left-10 xl:left-14 z-20 pointer-events-none select-none">
              <span className="font-display font-black text-6xl xl:text-7xl text-white/[0.08] tracking-tight uppercase block leading-none">
                {personal.name}
              </span>
            </div>

            {/* Left Content Column Overlay */}
            <div className="absolute inset-y-0 left-0 w-[56%] xl:w-[52%] p-10 xl:p-14 z-20 flex flex-col justify-center">
              {/* Live Status Pill */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#00D9FF]/45 bg-[#00D9FF]/10 backdrop-blur-md mb-5 w-fit shadow-[0_0_20px_rgba(0,217,255,0.18)]">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D9FF] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00D9FF]" />
                </span>
                <span className="font-mono text-[11px] text-[#00D9FF] uppercase tracking-[0.2em] font-semibold">
                  {personal.title}
                </span>
              </div>

              <p className="font-serif italic text-2xl xl:text-3xl text-white/80 mb-2">
                Hello, I&apos;m
              </p>

              <h1 className="font-display font-black text-5xl xl:text-6xl text-white tracking-tight uppercase leading-[0.92] mb-4">
                {personal.name.split(" ").slice(0, 2).join(" ")}
                <br />
                <span className="bg-gradient-to-r from-white via-white to-[#8EEFFF] bg-clip-text text-transparent">
                  {personal.name.split(" ").slice(2).join(" ") || "AHMMED"}
                </span>
                <span className="text-[#00D9FF]">.</span>
              </h1>

              {/* Animated Role Title Switcher */}
              <div className="h-6 mb-4 overflow-hidden flex items-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={roleIndex}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -12, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="font-mono text-xs xl:text-sm text-[#00D9FF] uppercase tracking-[0.2em] font-bold"
                  >
                    {ROLE_TITLES[roleIndex]}
                  </motion.div>
                </AnimatePresence>
              </div>

              <p className="text-[#A7ABB3] text-sm xl:text-base font-light leading-relaxed mb-7 max-w-lg">
                Computer Science student exploring Artificial Intelligence, Machine Learning, and software systems - turning raw code into living intelligence.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 mb-6">
                <a
                  href="#projects"
                  onClick={() => sound.playClick()}
                  className="group relative overflow-hidden inline-flex items-center gap-2 px-6 py-3.5 bg-[#00D9FF] text-[#08090B] font-display font-black text-xs uppercase tracking-wider rounded-md hover:bg-[#38e1ff] hover:shadow-[0_0_32px_rgba(0,217,255,0.5)] transition-all duration-300"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full group-hover:animate-[shimmer-sweep_0.9s_ease-out]"
                  />
                  <span className="relative z-10">Explore My Work</span>
                  <ArrowDown className="w-3.5 h-3.5 relative z-10 transition-transform group-hover:translate-y-0.5" />
                </a>

                <a
                  href="#contact"
                  onClick={() => sound.playClick()}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-md border border-white/20 bg-black/45 backdrop-blur-md text-white font-display font-bold text-xs uppercase tracking-wider hover:border-[#00D9FF]/70 hover:bg-[#00D9FF]/10 hover:text-[#00D9FF] transition-all duration-300"
                >
                  <span>Let&apos;s Connect</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={openResume}
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-md border border-white/15 bg-black/40 backdrop-blur-md text-white/85 font-mono text-xs uppercase tracking-wider hover:border-[#00D9FF]/60 hover:text-[#00D9FF] transition-all duration-300 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#00D9FF]" />
                  <span>CV</span>
                </button>
              </div>

              {/* Metadata & Social Quick-Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-white/50 pt-3 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#00D9FF]" />
                    <span>{personal.location}</span>
                  </span>
                  <span className="text-white/20">|</span>
                  <span className="flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#00D9FF]" />
                    <span>BUBT · Class of {personal.expectedGraduation.split(" ").pop() || "2029"}</span>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={personal.social.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    onClick={() => sound.playClick()}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-[#00D9FF] hover:border-[#00D9FF]/40 transition-colors"
                  >
                    <GithubIcon className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={personal.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    onClick={() => sound.playClick()}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-[#00D9FF] hover:border-[#00D9FF]/40 transition-colors"
                  >
                    <LinkedinIcon className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={personal.social.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X (Twitter)"
                    onClick={() => sound.playClick()}
                    className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-[#00D9FF] hover:border-[#00D9FF]/40 transition-colors"
                  >
                    <TwitterIcon className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Bottom LIVE-SYNCED Floating Badges Overlay */}
            <div className="absolute bottom-6 right-6 xl:bottom-8 xl:right-8 z-20 flex flex-col items-end gap-3 max-w-[44%]">
              {/* Guiding Philosophy Snippet */}
              <div className="bg-[#08090B]/85 backdrop-blur-md border border-white/15 p-4 rounded-xl max-w-xs shadow-xl">
                <div className="font-mono text-[10px] text-[#00D9FF] uppercase tracking-wider flex items-center gap-1 mb-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Guiding Philosophy</span>
                </div>
                <p className="font-serif italic text-xs text-white/90">
                  &ldquo;{personal.tagline.replace("\n", " ")}&rdquo;
                </p>
              </div>

              {/* LIVE Accolades & Open Source Pills (synced dynamically) */}
              <div className="flex flex-wrap justify-end items-center gap-2">
                {topHonors.map((honor, idx) => (
                  <a
                    key={honor.id}
                    href="#achievements"
                    onClick={() => sound.playClick()}
                    className={`px-3.5 py-2 rounded-xl bg-[#08090B]/88 backdrop-blur-md text-right transition-all hover:-translate-y-0.5 ${
                      idx === 0
                        ? "border border-[#00D9FF]/50 shadow-[0_0_20px_rgba(0,217,255,0.18)]"
                        : "border border-white/15 hover:border-[#00D9FF]/40"
                    }`}
                  >
                    <div className="font-mono text-[9px] text-[#00D9FF] uppercase tracking-wider">
                      {honor.title}
                    </div>
                    <div className="font-display font-bold text-xs text-white">
                      {honor.event.replace(" (Junior Level)", "").replace(" - On-Campus", "")} {honor.year}
                    </div>
                  </a>
                ))}

                <a
                  href="#github"
                  onClick={() => sound.playClick()}
                  className="px-3.5 py-2 rounded-xl bg-[#08090B]/88 border border-white/15 hover:border-[#00D9FF]/40 backdrop-blur-md text-right transition-all hover:-translate-y-0.5"
                >
                  <div className="font-mono text-[9px] text-[#00D9FF] uppercase tracking-wider">
                    Live GitHub
                  </div>
                  <div className="font-display font-bold text-xs text-white">
                    {repoCount !== null ? `${repoCount} Public Repos` : "Live Sync"}
                  </div>
                </a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* MOBILE & TABLET HERO STAGE (< lg) */}
        <div className="lg:hidden flex flex-col space-y-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/5 backdrop-blur-md mb-3">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D9FF] opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#00D9FF]" />
              </span>
              <span className="font-mono text-[10px] text-[#00D9FF] uppercase tracking-wider font-semibold">
                CSE Student · AI Explorer · BUBT
              </span>
            </div>

            <p className="font-serif italic text-lg text-white/70">Hello, I&apos;m</p>

            <h1 className="font-display font-black text-4xl sm:text-5xl leading-[0.9] tracking-tight text-white uppercase mt-1 mb-2">
              {personal.name.split(" ").slice(0, 2).join(" ")}
              <br />
              <span className="text-white">
                {personal.name.split(" ").slice(2).join(" ") || "AHMMED"}
                <span className="text-[#00D9FF]">.</span>
              </span>
            </h1>

            <div className="font-mono text-xs text-[#00D9FF] uppercase tracking-wider font-bold mb-1">
              {ROLE_TITLES[roleIndex]}
            </div>
          </div>

          {/* Wide Mobile Photograph Frame - Original Unmodified Photo */}
          <div className="hero-cinematic-stage relative w-full h-[320px] sm:h-[420px] rounded-2xl overflow-hidden border border-white/15 bg-[#111418] shadow-2xl">
            <Image
              src="/tanvir-hero.jpg"
              alt="MD Tanvir Ahmmed - Portfolio Portrait"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
              style={{
                objectPosition: "72% 15%",
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-transparent to-transparent opacity-80 pointer-events-none" />

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono text-white/90 bg-[#08090B]/85 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
              <span className="font-display font-bold text-white">{personal.name.toUpperCase()}</span>
              <span className="text-[#00D9FF] font-semibold">
                {repoCount !== null ? `${repoCount} Repos · BUBT` : "BUBT CSE · Dhaka"}
              </span>
            </div>
          </div>

          <p className="text-[#A7ABB3] text-sm leading-relaxed font-light">
            Computer Science student exploring Artificial Intelligence, Machine Learning, and software systems - turning raw code into living intelligence.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href="#projects"
              onClick={() => sound.playClick()}
              className="w-full text-center py-3.5 bg-[#00D9FF] text-[#08090B] font-display font-black text-xs uppercase tracking-wider rounded-md shadow-lg"
            >
              Explore My Work ↓
            </a>
            <a
              href="#contact"
              onClick={() => sound.playClick()}
              className="w-full text-center py-3.5 border border-white/20 text-white font-display font-bold text-xs uppercase tracking-wider rounded-md bg-white/[0.03]"
            >
              Let&apos;s Connect ↗
            </a>
            <button
              type="button"
              onClick={openResume}
              className="w-full sm:w-auto px-5 py-3.5 border border-[#00D9FF]/35 text-[#00D9FF] font-mono text-xs uppercase tracking-wider rounded-md bg-[#00D9FF]/5"
            >
              View CV
            </button>
          </div>

          {/* Mobile Live-Synced Honors */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            {[...liveAchievements].reverse().slice(0, 4).map((honor, idx) => (
              <a
                key={honor.id}
                href="#achievements"
                className={`p-3 rounded-xl bg-[#111418] border ${
                  idx === 0 ? "border-[#00D9FF]/40" : "border-white/10"
                }`}
              >
                <div className="font-mono text-[9px] text-[#00D9FF] uppercase tracking-wider">
                  {honor.title}
                </div>
                <div className="font-display font-bold text-xs text-white mt-0.5 line-clamp-1">
                  {honor.event.replace(" (Junior Level)", "").replace(" - On-Campus", "")} {honor.year}
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* 4. ARCHITECTURAL BOTTOM BAR */}
      <div className="relative z-20 border-t border-white/[0.08] bg-[#08090B]/90 backdrop-blur-md mt-6">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-3.5 flex items-center justify-between text-xs font-mono text-white/50">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#00D9FF] animate-pulse" />
            <span className="tracking-widest uppercase text-[10px] md:text-xs">TANVIR.DEV // 2024-2029</span>
          </div>

          <a
            href="#projects"
            onClick={() => sound.playClick()}
            className="flex items-center gap-1.5 hover:text-[#00D9FF] transition-colors text-[10px] md:text-xs group"
          >
            <span className="tracking-widest uppercase">SCROLL TO DISCOVER</span>
            <ArrowDown className="w-3 h-3 transition-transform group-hover:translate-y-0.5 text-[#00D9FF]" />
          </a>

          <div className="hidden sm:block tracking-widest uppercase text-white/40 text-[10px] md:text-xs">
            BANGLADESH UNIVERSITY OF BUSINESS &amp; TECHNOLOGY
          </div>
        </div>
      </div>
    </section>
  );
}
