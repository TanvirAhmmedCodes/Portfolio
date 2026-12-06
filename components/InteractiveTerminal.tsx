"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Terminal as TerminalIcon, X, Maximize2, Minimize2, Sparkles } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { usePersonal } from "@/lib/usePersonal";
import { sound } from "@/lib/audio";
import { achievements as defaultAchievements } from "@/lib/config";
import { manualProjects } from "@/lib/projects";
import { formatRelativeTime } from "@/lib/github";

const flagshipProjects = manualProjects.filter((p) => p.featured).slice(0, 6);

interface TerminalLine {
  id: string;
  type: "input" | "output" | "accent" | "success" | "error" | "link";
  text: string;
  href?: string;
}

interface LiveGithubSummary {
  repos: number;
  stars: number;
  followers: number;
  latestRepo: string;
  latestPushed: string;
}

const QUICK_COMMANDS = [
  "whoami",
  "github",
  "awards",
  "projects",
  "stack",
  "ping",
  "matrix",
  "help",
];

const ALL_COMMANDS = [
  "help",
  "whoami",
  "awards",
  "achievements",
  "projects",
  "github",
  "stack",
  "ping",
  "matrix",
  "theme dark",
  "theme light",
  "contact",
  "clear",
  "exit",
];

function createWelcomeLines(): TerminalLine[] {
  return [
    {
      id: "boot-1",
      type: "accent",
      text: "TANVIR-OS v4.0 // Interactive CSE Engineering Shell (Dhaka, BD)",
    },
    {
      id: "boot-2",
      type: "output",
      text: "Type 'help' or click a quick command below. Press ` (backtick) or ESC to toggle.",
    },
  ];
}

export default function InteractiveTerminal() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [lines, setLines] = useState<TerminalLine[]>(createWelcomeLines);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const [liveAwards, setLiveAwards] = useState(defaultAchievements);
  const [githubSummary, setGithubSummary] = useState<LiveGithubSummary | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const personal = usePersonal();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTypingField =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "`" && !e.ctrlKey && !e.metaKey && !e.altKey && !isTypingField) {
        e.preventDefault();
        sound.playClick();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };

    const onCustomOpen = () => {
      sound.playClick();
      setOpen(true);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-tanvir-terminal", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-tanvir-terminal", onCustomOpen);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80);

    fetch("/api/owner-data")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.achievements && Array.isArray(data.achievements) && data.achievements.length > 0) {
          setLiveAwards(data.achievements);
        }
      })
      .catch(() => {});

    fetch("/api/github")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user && Array.isArray(data.repos)) {
          const stars = data.repos.reduce(
            (acc: number, r: { stargazers_count?: number }) => acc + (r.stargazers_count || 0),
            0
          );
          const latest = data.repos[0];
          setGithubSummary({
            repos: data.user.public_repos ?? data.repos.length,
            stars,
            followers: data.user.followers ?? 0,
            latestRepo: latest?.name || "Portfolio",
            latestPushed: latest?.pushed_at ? formatRelativeTime(latest.pushed_at) : "recently",
          });
        }
      })
      .catch(() => {});

    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, open]);

  const appendLines = useCallback((newLines: Omit<TerminalLine, "id">[]) => {
    const stamp = Date.now();
    setLines((prev) => [
      ...prev,
      ...newLines.map((l, idx) => ({ ...l, id: `${stamp}-${idx}-${Math.random()}` })),
    ]);
  }, []);

  const runCommand = useCallback(
    (raw: string) => {
      const cmd = raw.trim();
      if (!cmd) return;

      sound.playClick();
      setHistory((prev) => [cmd, ...prev.slice(0, 29)]);
      setHistoryIdx(-1);

      const lower = cmd.toLowerCase();
      const echoLine: Omit<TerminalLine, "id"> = {
        type: "input",
        text: `tanvir@dhaka:~$ ${cmd}`,
      };

      if (lower === "clear") {
        setLines(createWelcomeLines());
        return;
      }

      if (lower === "exit" || lower === "quit") {
        setOpen(false);
        return;
      }

      if (lower === "help") {
        appendLines([
          echoLine,
          { type: "accent", text: "AVAILABLE COMMANDS:" },
          { type: "output", text: "  whoami        - Engineering profile & BUBT CSE identity" },
          { type: "output", text: "  github        - Live GitHub stats & latest pushed repository" },
          { type: "output", text: "  awards        - Verified 2025-2026 competition honors" },
          { type: "output", text: "  projects      - Flagship engineering systems & links" },
          { type: "output", text: "  stack         - Core languages, AI & systems matrix" },
          { type: "output", text: "  ping          - Live telemetry to Dhaka & Vercel Edge" },
          { type: "output", text: "  matrix        - Toggle Neural Overdrive background mode" },
          { type: "output", text: "  theme <mode>  - Switch live theme ('theme dark' | 'theme light')" },
          { type: "output", text: "  contact       - Print email & jump to Contact section" },
          { type: "output", text: "  clear / exit  - Reset terminal or close shell" },
        ]);
        return;
      }

      if (lower === "whoami") {
        appendLines([
          echoLine,
          { type: "success", text: `NAME      : ${personal.name} (${personal.brand})` },
          { type: "output", text: `ROLE      : ${personal.title}` },
          { type: "output", text: `ACADEMICS : ${personal.degree} @ ${personal.university}` },
          { type: "output", text: `STATUS    : ${personal.academicStatus} (Grad: ${personal.expectedGraduation})` },
          { type: "output", text: `LOCATION  : ${personal.location} (23.8103 N, 90.4125 E)` },
          { type: "accent", text: `MISSION   : "${personal.tagline.replace(/\n/g, " ")}"` },
        ]);
        return;
      }

      if (lower === "awards" || lower === "achievements") {
        const sorted = [...liveAwards].sort((a, b) => Number(b.year) - Number(a.year));
        appendLines([
          echoLine,
          { type: "accent", text: `VERIFIED HONORS (${sorted.length}):` },
          ...sorted.map((a) => ({
            type: "success" as const,
            text: `  [${a.year}] ${a.title} - ${a.event} (${a.organizer})`,
          })),
        ]);
        return;
      }

      if (lower === "projects") {
        appendLines([
          echoLine,
          { type: "accent", text: "FLAGSHIP ENGINEERING SYSTEMS:" },
          ...flagshipProjects.map((p) => ({
            type: "link" as const,
            text: `  -> ${p.title} [${p.language}] - ${p.tagline}`,
            href: p.repo,
          })),
        ]);
        return;
      }

      if (lower === "github") {
        if (githubSummary) {
          appendLines([
            echoLine,
            { type: "success", text: `GITHUB HANDLE : @TanvirAhmmedCodes (LIVE)` },
            {
              type: "output",
              text: `REPOSITORIES  : ${githubSummary.repos} public | ${githubSummary.stars} stars | ${githubSummary.followers} followers`,
            },
            {
              type: "accent",
              text: `LATEST PUSH   : ${githubSummary.latestRepo} (${githubSummary.latestPushed})`,
            },
            {
              type: "link",
              text: `  -> Open github.com/TanvirAhmmedCodes`,
              href: personal.social.github,
            },
          ]);
        } else {
          appendLines([
            echoLine,
            { type: "output", text: "Syncing live GitHub telemetry..." },
            {
              type: "link",
              text: "  -> Open github.com/TanvirAhmmedCodes",
              href: personal.social.github,
            },
          ]);
        }
        return;
      }

      if (lower === "stack") {
        appendLines([
          echoLine,
          { type: "accent", text: "ENGINEERING CAPABILITY MATRIX:" },
          { type: "output", text: "  AI / LLM Systems    [##########] Python, Gemini API, LangChain, CV" },
          { type: "output", text: "  Full-Stack Web      [######### ] Next.js 16, React 19, TypeScript, Tailwind" },
          { type: "output", text: "  Systems & Core CS   [######### ] C, C++, OOP, DSA, DBMS, State Machines" },
          { type: "output", text: "  Cloud & DevOps      [########  ] Vercel Edge, GitHub Actions, REST APIs" },
        ]);
        return;
      }

      if (lower === "ping") {
        const latency = Math.floor(11 + Math.random() * 9);
        appendLines([
          echoLine,
          { type: "output", text: "PING tanvirahmmedcodes.vercel.app (Dhaka Edge Node): 56 data bytes" },
          { type: "success", text: `64 bytes from dhaka-bd-01: icmp_seq=0 ttl=58 time=${latency}.2 ms` },
          { type: "success", text: `64 bytes from dhaka-bd-01: icmp_seq=1 ttl=58 time=${latency + 1}.4 ms` },
          { type: "accent", text: "STATUS: ONLINE | AVAILABILITY: Open for Internships & AI/CSE Collaborations" },
        ]);
        return;
      }

      if (lower === "matrix") {
        window.dispatchEvent(new CustomEvent("toggle-neural-overdrive"));
        appendLines([
          echoLine,
          { type: "success", text: "Toggled Neural Overdrive mode on background canvas." },
        ]);
        return;
      }

      if (lower === "theme dark" || lower === "theme light") {
        const nextTheme = lower.endsWith("light") ? "light" : "dark";
        setTheme(nextTheme);
        appendLines([
          echoLine,
          { type: "success", text: `Theme switched to '${nextTheme}'.` },
        ]);
        return;
      }

      if (lower === "theme") {
        const nextTheme = theme === "dark" ? "light" : "dark";
        setTheme(nextTheme);
        appendLines([
          echoLine,
          { type: "success", text: `Theme toggled to '${nextTheme}'.` },
        ]);
        return;
      }

      if (lower === "contact") {
        appendLines([
          echoLine,
          { type: "success", text: `EMAIL    : ${personal.email}` },
          { type: "link", text: "LINKEDIN : linkedin.com/in/tanvir-ahmmed-codes", href: personal.social.linkedin },
          { type: "output", text: "Scrolling to Contact section..." },
        ]);
        const el = document.getElementById("contact");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        }
        return;
      }

      appendLines([
        echoLine,
        {
          type: "error",
          text: `zsh: command not found: ${cmd}. Type 'help' to see available commands.`,
        },
      ]);
    },
    [appendLines, githubSummary, liveAwards, personal, setTheme, theme]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length > 0) {
        const nextIdx = Math.min(historyIdx + 1, history.length - 1);
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx > 0) {
        const nextIdx = historyIdx - 1;
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      } else {
        setHistoryIdx(-1);
        setInput("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = input.trim().toLowerCase();
      if (!val) return;
      const match = ALL_COMMANDS.find((c) => c.startsWith(val));
      if (match) setInput(match);
    }
  };

  return (
    <>
      {/* Floating Terminal Launcher */}
      <motion.button
        type="button"
        onClick={() => {
          sound.playClick();
          setOpen(true);
        }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Open interactive engineering terminal"
        className="fixed bottom-6 left-6 z-40 inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[#0c0e12]/90 backdrop-blur-xl border border-[#00D9FF]/35 text-white hover:border-[#00D9FF] shadow-[0_10px_30px_rgba(0,217,255,0.18)] transition-all group"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D9FF] opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00D9FF]" />
        </span>
        <TerminalIcon className="w-3.5 h-3.5 text-[#00D9FF]" />
        <span className="font-mono text-[11px] uppercase tracking-wider font-semibold">
          Terminal
        </span>
        <kbd className="hidden sm:inline-block px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-mono text-white/70">
          `
        </kbd>
      </motion.button>

      {/* Interactive Terminal Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full ${
                expanded ? "max-w-5xl h-[82vh]" : "max-w-3xl h-[540px]"
              } flex flex-col rounded-2xl bg-[#090c10]/96 border border-[#00D9FF]/35 shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(0,217,255,0.12)] overflow-hidden transition-all`}
            >
              {/* Window Chrome */}
              <div className="flex items-center justify-between px-4 py-3 bg-[#11151c] border-b border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close terminal"
                    className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-400 transition-colors"
                  />
                  <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    aria-label="Toggle terminal size"
                    className="w-3 h-3 rounded-full bg-emerald-400/80 hover:bg-emerald-300 transition-colors"
                  />
                  <div className="ml-3 flex items-center gap-2 font-mono text-[11px] text-white/70">
                    <TerminalIcon className="w-3.5 h-3.5 text-[#00D9FF]" />
                    <span>tanvir@dhaka: ~ (zsh)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => !prev)}
                    className="p-1.5 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Resize terminal"
                  >
                    {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="p-1.5 rounded text-white/50 hover:text-white hover:bg-white/10 transition-colors"
                    aria-label="Close terminal"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Output Feed */}
              <div
                ref={scrollRef}
                onClick={() => inputRef.current?.focus()}
                className="flex-1 overflow-y-auto p-5 font-mono text-xs sm:text-[13px] leading-relaxed space-y-1.5 cursor-text"
              >
                {lines.map((line) => {
                  if (line.type === "link" && line.href) {
                    return (
                      <div key={line.id}>
                        <a
                          href={line.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#00D9FF] hover:underline break-all"
                        >
                          {line.text}
                        </a>
                      </div>
                    );
                  }
                  const colorClass =
                    line.type === "input"
                      ? "text-white font-semibold pt-2"
                      : line.type === "accent"
                      ? "text-[#00D9FF]"
                      : line.type === "success"
                      ? "text-emerald-400"
                      : line.type === "error"
                      ? "text-rose-400"
                      : "text-[#C4C9D4]";

                  return (
                    <div key={line.id} className={`${colorClass} whitespace-pre-wrap break-words`}>
                      {line.text}
                    </div>
                  );
                })}
              </div>

              {/* Quick Command Bar */}
              <div className="px-4 py-2 bg-[#0d1117] border-t border-white/[0.07] flex items-center gap-1.5 overflow-x-auto">
                <Sparkles className="w-3.5 h-3.5 text-[#00D9FF] shrink-0 mr-1" />
                {QUICK_COMMANDS.map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    onClick={() => runCommand(cmd)}
                    className="px-2.5 py-1 rounded-md bg-white/[0.04] hover:bg-[#00D9FF]/15 border border-white/10 hover:border-[#00D9FF]/40 font-mono text-[11px] text-white/75 hover:text-[#00D9FF] transition-colors shrink-0"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              {/* Prompt Input */}
              <div className="px-4 py-3 bg-[#0a0d12] border-t border-white/10 flex items-center gap-2 font-mono text-xs sm:text-sm">
                <span className="text-[#00D9FF] font-semibold shrink-0">tanvir@dhaka:~$</span>
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a command (e.g. whoami, github, matrix)..."
                  spellCheck={false}
                  autoComplete="off"
                  className="flex-1 bg-transparent text-white placeholder:text-white/30 focus:outline-none"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
