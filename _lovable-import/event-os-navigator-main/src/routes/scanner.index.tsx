import { createFileRoute, Link } from "@tanstack/react-router";
import { Zap, X, ScanLine } from "lucide-react";

export const Route = createFileRoute("/scanner/")({
  head: () => ({ meta: [{ title: "Scanner — INVORA" }] }),
  component: Scanner,
});

function Scanner() {
  return (
    <div className="mobile-shell relative overflow-hidden" style={{ background: "#000" }}>
      {/* simulated camera feed */}
      <div className="absolute inset-0" style={{
        background: "radial-gradient(circle at 50% 40%, #1a1a1f 0%, #000 70%)",
      }} />
      <div className="absolute inset-0" style={{
        backgroundImage: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
      }} />
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),16px)] pb-4">
        <Link to="/accueil" className="press grid h-11 w-11 place-items-center rounded-full bg-black/50 backdrop-blur">
          <X className="h-5 w-5 text-white" />
        </Link>
        <div className="rounded-full bg-black/50 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-white/80 backdrop-blur">Scanner</div>
        <button className="press grid h-11 w-11 place-items-center rounded-full bg-black/50 text-white backdrop-blur">
          <Zap className="h-5 w-5" />
        </button>
      </header>
      <div className="relative grid min-h-dvh place-items-center">
        <div className="relative h-64 w-64">
          <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
          <div className="absolute inset-x-0 top-0 h-0.5 animate-[invora-scanline_2s_ease-in-out_infinite] bg-[color:var(--accent-vendre)] shadow-[0_0_20px_var(--accent-vendre)]" />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-6 text-center">
        <p className="text-[13px] text-white/70">Alignez le QR dans le cadre</p>
        <div className="mt-4 flex justify-center gap-3">
          <Link to="/scanner/result-valid" className="press rounded-full bg-[color:var(--success)]/20 px-4 py-2 text-[12px] text-[color:var(--success)] backdrop-blur">Simuler valide</Link>
          <Link to="/scanner/result-denied" className="press rounded-full bg-[color:var(--destructive)]/20 px-4 py-2 text-[12px] text-[color:var(--destructive)] backdrop-blur">Simuler refus</Link>
        </div>
      </div>
      <style>{`@keyframes invora-scanline { 0%,100% { top: 0; } 50% { top: calc(100% - 2px); } }`}</style>
    </div>
  );
}

function Corner({ pos }: { pos: "tl"|"tr"|"bl"|"br" }) {
  const base = "absolute h-7 w-7 border-[color:var(--accent-vendre)]";
  const cls = {
    tl: "top-0 left-0 border-l-2 border-t-2 rounded-tl-xl",
    tr: "top-0 right-0 border-r-2 border-t-2 rounded-tr-xl",
    bl: "bottom-0 left-0 border-l-2 border-b-2 rounded-bl-xl",
    br: "bottom-0 right-0 border-r-2 border-b-2 rounded-br-xl",
  }[pos];
  return <div className={`${base} ${cls}`} />;
}
