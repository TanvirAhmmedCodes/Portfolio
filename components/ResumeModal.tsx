"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { usePersonal } from "@/lib/usePersonal";
import { achievements, skills } from "@/lib/config";
import { manualProjects } from "@/lib/projects";
import { sound } from "@/lib/audio";
import { X, Printer, Mail, MapPin, GraduationCap, ExternalLink } from "lucide-react";

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  const personal = usePersonal();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const handlePrint = () => {
    sound.playClick();
    window.print();
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[85] flex items-center justify-center p-4 md:p-6 bg-black/85 backdrop-blur-md overflow-y-auto"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Curriculum Vitae Preview"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#111418] border border-[#00D9FF]/35 shadow-[0_25px_80px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            {/* Modal Toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#08090B]/90">
              <div className="font-mono text-xs text-[#00D9FF] uppercase tracking-widest">
                Curriculum Vitae // Live Snapshot
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00D9FF] text-[#08090B] font-display font-bold text-xs uppercase tracking-wider hover:bg-[#38e1ff] transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print / Save PDF</span>
                </button>
                <button
                  onClick={onClose}
                  aria-label="Close CV preview"
                  className="p-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable CV Content (100% Grounded in Real Config Data) */}
            <div
              id="printable-cv"
              className="overflow-y-auto p-6 md:p-10 space-y-7 bg-[#0c0e12] text-[#F2F1ED]"
            >
              {/* Header */}
              <div className="pb-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display font-black text-3xl text-white uppercase tracking-tight">
                    {personal.name}
                  </h2>
                  <p className="font-mono text-xs text-[#00D9FF] uppercase tracking-wider mt-1">
                    {personal.subtitle}
                  </p>
                </div>
                <div className="space-y-1 font-mono text-[11px] text-white/70 sm:text-right">
                  <div className="flex sm:justify-end items-center gap-1.5">
                    <Mail className="w-3 h-3 text-[#00D9FF]" />
                    <span>{personal.email}</span>
                  </div>
                  <div className="flex sm:justify-end items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-[#00D9FF]" />
                    <span>{personal.location}</span>
                  </div>
                  <div className="flex sm:justify-end items-center gap-1.5">
                    <ExternalLink className="w-3 h-3 text-[#00D9FF]" />
                    <span>github.com/{personal.github}</span>
                  </div>
                </div>
              </div>

              {/* Profile */}
              <div className="space-y-2">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#00D9FF] font-bold">
                  Profile
                </h3>
                <p className="text-xs leading-relaxed text-[#A7ABB3]">
                  {personal.shortBio}
                </p>
              </div>

              {/* Education */}
              <div className="space-y-2">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#00D9FF] font-bold flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Education</span>
                </h3>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <div>
                    <div className="font-display font-bold text-sm text-white">
                      {personal.degree}
                    </div>
                    <div className="font-mono text-xs text-white/60">
                      {personal.university}
                    </div>
                  </div>
                  <div className="font-mono text-xs text-white/60 sm:text-right">
                    <div>{personal.academicStatus}</div>
                    <div className="text-[#00D9FF]">Expected Graduation: {personal.expectedGraduation}</div>
                  </div>
                </div>
              </div>

              {/* Technical Skills */}
              <div className="space-y-2">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#00D9FF] font-bold">
                  Technical Skills
                </h3>
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs font-mono text-white/80">
                  <div>
                    <span className="text-white/40">Languages: </span>
                    {skills.programming.join(", ")}
                  </div>
                  <div>
                    <span className="text-white/40">Web &amp; UI: </span>
                    {skills.web.join(", ")}
                  </div>
                  <div>
                    <span className="text-white/40">Database: </span>
                    {skills.database.join(", ")}
                  </div>
                  <div>
                    <span className="text-white/40">Tools: </span>
                    {skills.tools.join(", ")}
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-white/40">Domains: </span>
                    {skills.exploration.join(", ")}
                  </div>
                </div>
              </div>

              {/* Selected Projects */}
              <div className="space-y-3">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#00D9FF] font-bold">
                  Featured Engineering Projects
                </h3>
                <div className="space-y-3">
                  {manualProjects
                    .filter((p) => p.featured)
                    .map((proj) => (
                      <div key={proj.id} className="pb-2.5 border-b border-white/5 last:border-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display font-bold text-sm text-white">
                            {proj.title}
                          </span>
                          <span className="font-mono text-[10px] text-[#00D9FF]">
                            {proj.language} · {proj.highlight || proj.category}
                          </span>
                        </div>
                        <p className="text-xs text-[#A7ABB3] mt-1 leading-relaxed">
                          {proj.description}
                        </p>
                      </div>
                    ))}
                </div>
              </div>

              {/* Achievements */}
              <div className="space-y-3">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#00D9FF] font-bold">
                  Honors &amp; Competitive Achievements
                </h3>
                <div className="space-y-2.5">
                  {achievements.map((ach) => (
                    <div key={ach.id} className="flex flex-col sm:flex-row sm:items-start justify-between gap-1">
                      <div>
                        <div className="font-display font-bold text-sm text-white">
                          {ach.title} — {ach.event}
                        </div>
                        <div className="font-mono text-[11px] text-white/50">
                          {ach.organizer} · Project: {ach.project}
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#00D9FF] shrink-0">
                        {ach.year}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
