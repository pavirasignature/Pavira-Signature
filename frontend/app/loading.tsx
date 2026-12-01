export default function Loading() {
  return (
    <div
      className="min-h-screen bg-[#F9F6F0] flex items-center justify-center px-6"
      role="status"
      aria-live="polite"
      aria-label="Loading Pavira Signature"
    >
      <div className="flex flex-col items-center gap-5 text-center">
        <div className="relative w-14 h-14 flex items-center justify-center">
          <div className="absolute inset-0 border border-[#D4AF37]/40 animate-pulse" />
          <div
            className="w-7 h-7 border-2 border-[#0C3A2E] border-t-[#D4AF37] rounded-full animate-spin"
            style={{ animationDuration: "1.1s" }}
          />
        </div>
        <div className="space-y-1">
          <p className="font-serif text-lg tracking-[0.22em] uppercase text-[#0C3A2E]">
            Pavira Signature
          </p>
          <p className="text-[11px] text-[#1A1A1A]/55 font-medium tracking-[0.28em] uppercase">
            Curating your experience
          </p>
        </div>
      </div>
    </div>
  );
}
