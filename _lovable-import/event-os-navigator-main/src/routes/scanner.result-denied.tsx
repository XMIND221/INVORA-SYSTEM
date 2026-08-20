import { createFileRoute, Link } from "@tanstack/react-router";
import { X } from "lucide-react";

export const Route = createFileRoute("/scanner/result-denied")({
  component: Comp,
});

function Comp() {
  return (
    <div className="mobile-shell flex min-h-dvh flex-col items-center justify-center px-6 text-center" style={{ background: "linear-gradient(180deg, #3a0a0a 0%, #000 100%)" }}>
      <div className="grid h-24 w-24 place-items-center rounded-full bg-[color:var(--destructive)] shadow-[0_0_60px_var(--destructive)] animate-enter">
        <X className="h-12 w-12 text-white" strokeWidth={3} />
      </div>
      <h1 className="mt-6 font-display text-4xl text-white">Accès refusé</h1>
      <div className="mt-3 text-[14px] text-white/80">QR déjà utilisé</div>
      <div className="mt-1 text-[12px] text-white/50">Scanné il y a 12 min</div>
      <div className="mt-10 flex w-full max-w-xs gap-3">
        <Link to="/scanner" className="press flex-1 rounded-full bg-white py-3 text-center font-semibold text-black">Scanner suivant</Link>
      </div>
    </div>
  );
}
