export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#08090B] flex flex-col items-center justify-center gap-5 px-6"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center">
        <div className="w-20 h-20 rounded-2xl border border-[#00D9FF]/30 bg-[#111418] flex items-center justify-center shadow-[0_0_35px_rgba(0,217,255,0.2)]">
          <img src="/logo.svg" alt="TANVIR" className="w-12 h-8 object-contain" />
        </div>
        <div className="absolute -inset-2 rounded-3xl border border-[#00D9FF]/20 animate-ping" />
      </div>
      <div className="font-mono text-xs uppercase tracking-[0.3em] text-[#00D9FF]">
        INITIALIZING PORTFOLIO...
      </div>
    </div>
  );
}
