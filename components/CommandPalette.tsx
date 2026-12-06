"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { navLinks } from "@/lib/config";
import { manualProjects } from "@/lib/projects";
import { usePersonal } from "@/lib/usePersonal";
import { useTheme } from "@/components/ThemeProvider";
import { sound } from "@/lib/audio";
import {
  Search,
  X,
  ArrowUpRight,
  Compass,
  Code2,
  Sun,
  Moon,
  Volume2,
  Mail,
  FileText,
  Copy,
  Check,
} from "lucide-react";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenResume: () => void;
}

export default function CommandPalette({
  open,
  onClose,
  onOpenResume,
}: CommandPaletteProps) {
  return (
    <AnimatePresence>
      {open && (
        <CommandPaletteDialog
          key="command-palette-dialog"
          onClose={onClose}
          onOpenResume={onOpenResume}
        />
      )}
    </AnimatePresence>
  );
}

function CommandPaletteDialog({
  onClose,
  onOpenResume,
}: {
  onClose: () => void;
  onOpenResume: () => void;
}) {
  const personal = usePersonal();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const q = query.trim().toLowerCase();

  const filteredSections = useMemo(
    () => navLinks.filter((l) => !q || l.label.toLowerCase().includes(q)),
    [q],
  );

  const filteredProjects = useMemo(
    () =>
      manualProjects
        .filter(
          (p) =>
            !q ||
            p.title.toLowerCase().includes(q) ||
            p.language.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q)),
        )
        .slice(0, 5),
    [q],
  );

  const navigateTo = (href: string) => {
    sound.playClick();
    onClose();
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.assign(href);
    }
  };

  const handleCopyEmail = () => {
    sound.playClick();
    navigator.clipboard.writeText(personal.email);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      onClose();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center pt-[12vh] px-4 bg-black/75 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
    >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-[#111418] border border-[#00D9FF]/30 shadow-[0_25px_70px_rgba(0,0,0,0.85)] overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
              <Search className="w-4 h-4 text-[#00D9FF] shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, search projects, or run an action..."
                className="w-full bg-transparent text-sm font-mono text-white placeholder:text-white/40 focus:outline-none"
              />
              <button
                onClick={onClose}
                aria-label="Close command palette"
                className="p-1.5 rounded-lg bg-white/5 text-white/50 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {/* Quick Actions */}
              <div>
                <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white/40">
                  Quick Actions
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <button
                    onClick={() => {
                      sound.playClick();
                      onClose();
                      onOpenResume();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-mono text-white/80 hover:bg-[#00D9FF]/10 hover:text-[#00D9FF] transition-colors"
                  >
                    <FileText className="w-4 h-4 text-[#00D9FF]" />
                    <span>View / Download CV</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.playClick();
                      toggleTheme();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-mono text-white/80 hover:bg-[#00D9FF]/10 hover:text-[#00D9FF] transition-colors"
                  >
                    {theme === "dark" ? (
                      <Sun className="w-4 h-4 text-[#00D9FF]" />
                    ) : (
                      <Moon className="w-4 h-4 text-[#00D9FF]" />
                    )}
                    <span>Switch to {theme === "dark" ? "Light" : "Dark"} Mode</span>
                  </button>
                  <button
                    onClick={() => {
                      sound.toggle();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-mono text-white/80 hover:bg-[#00D9FF]/10 hover:text-[#00D9FF] transition-colors"
                  >
                    <Volume2 className="w-4 h-4 text-[#00D9FF]" />
                    <span>Toggle Ambient Sound</span>
                  </button>
                  <button
                    onClick={handleCopyEmail}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-mono text-white/80 hover:bg-[#00D9FF]/10 hover:text-[#00D9FF] transition-colors"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-[#00D9FF]" />
                    )}
                    <span>{copied ? "Email Copied!" : "Copy Contact Email"}</span>
                  </button>
                </div>
              </div>

              {/* Navigation Sections */}
              {filteredSections.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white/40">
                    Sections
                  </div>
                  <div className="space-y-1">
                    {filteredSections.map((link) => (
                      <button
                        key={link.href}
                        onClick={() => navigateTo(link.href)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-white/80 hover:bg-white/5 hover:text-[#00D9FF] transition-colors"
                      >
                        <span className="flex items-center gap-2.5">
                          <Compass className="w-3.5 h-3.5 text-white/40" />
                          <span>{link.label}</span>
                        </span>
                        <span className="text-[10px] text-white/30">{link.href}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Projects */}
              {filteredProjects.length > 0 && (
                <div>
                  <div className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white/40">
                    Repositories &amp; Projects
                  </div>
                  <div className="space-y-1">
                    {filteredProjects.map((proj) => (
                      <a
                        key={proj.id}
                        href={proj.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          sound.playClick();
                          onClose();
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-mono text-white/80 hover:bg-white/5 hover:text-[#00D9FF] transition-colors"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Code2 className="w-3.5 h-3.5 text-[#00D9FF] shrink-0" />
                          <span className="truncate">{proj.title}</span>
                          <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] text-white/40 shrink-0">
                            {proj.language}
                          </span>
                        </span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-white/40 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Hint */}
            <div className="px-5 py-2.5 border-t border-white/10 bg-[#08090B]/60 flex items-center justify-between font-mono text-[10px] text-white/40">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3 h-3 text-[#00D9FF]" />
                <span>{personal.email}</span>
              </span>
              <span>ESC to close</span>
            </div>
          </motion.div>
    </div>
  );
}
