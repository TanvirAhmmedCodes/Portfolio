import Link from "next/link";
import { ArrowLeft, Terminal, Code2 } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#08090B] text-[#F2F1ED] flex items-center justify-center px-6 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] bg-[radial-gradient(ellipse_at_center,rgba(0,217,255,0.12)_0%,transparent_70%)] blur-3xl" />
      </div>

      <div className="relative z-10 max-w-lg w-full rounded-2xl bg-[#111418]/90 backdrop-blur-xl border border-white/10 p-8 md:p-10 text-center space-y-6 shadow-2xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00D9FF]/10 border border-[#00D9FF]/30 font-mono text-xs text-[#00D9FF] uppercase tracking-widest">
          <Terminal className="w-3.5 h-3.5" />
          <span>ERR 404 // ROUTE NOT FOUND</span>
        </div>

        <h1 className="font-display font-black text-7xl md:text-8xl tracking-tight text-white leading-none">
          404<span className="text-[#00D9FF]">.</span>
        </h1>

        <p className="text-sm text-[#A7ABB3] font-light leading-relaxed">
          The page or endpoint you requested does not exist on this portfolio. Return to the main showcase or jump directly into Selected Work.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#00D9FF] text-[#08090B] font-display font-bold text-xs uppercase tracking-wider hover:bg-[#38e1ff] transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/#projects"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-white/15 bg-white/[0.03] text-white font-display font-bold text-xs uppercase tracking-wider hover:border-[#00D9FF]/60 hover:text-[#00D9FF] transition-all"
          >
            <Code2 className="w-4 h-4" />
            <span>Explore Projects</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
