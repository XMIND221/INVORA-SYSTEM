import { createFileRoute, Link } from "@tanstack/react-router";
import { X, ScanLine } from "lucide-react";

export const Route = createFileRoute("/public/scanner")({
  head: () => ({ meta: [{ title: "Scanner staff — INVORA" }] }),
  component: PublicScanner,
});

function PublicScanner() {
  return (
    <div className="mobile-shell relative" style={{ background: "#000" }}>
      <div className="absolute inset-0" style={{ background: "radial-gradient(circle at 50% 40%, #1a1a1f 0%, #000 70%)" }} />
      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 pt-4">
        <Link to="/public" className="press grid h-11 w-11 place-items-center rounded-full bg-black/50 text-white"><X className="h-5 w-5" /></Link>
        <div className="rounded-full bg-black/50 px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-white/80">Scanner staff</div>
        <span className="w-11" />
      </header>
      <div className="relative grid min-h-dvh place-items-center">
        <div className="text-center text-white/80">
          <ScanLine className="mx-auto h-10 w-10" />
          <div className="mt-3 text-sm">Mode staff temporaire</div>
          <Link to="/scanner/result-valid" className="press mt-6 inline-block rounded-full bg-white px-5 py-2 text-sm font-semibold text-black">Démarrer le scan</Link>
        </div>
      </div>
    </div>
  );
}
