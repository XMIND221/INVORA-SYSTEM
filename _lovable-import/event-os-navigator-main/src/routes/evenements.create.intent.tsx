import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CreateStudioShell } from "@/components/invora/CreateStudioShell";
import { Crown, Ticket } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/evenements/create/intent")({
  head: () => ({ meta: [{ title: "Choisir l'univers — INVORA" }] }),
  component: CreateIntent,
});

function CreateIntent() {
  const navigate = useNavigate();
  const [sel, setSel] = useState<"inviter" | "vendre" | null>(null);
  return (
    <CreateStudioShell
      step={1} close="/evenements"
      footer={
        <button
          disabled={!sel}
          onClick={() => navigate({ to: "/evenements/create/gestion" })}
          className="press h-14 w-full rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] font-semibold disabled:opacity-40"
        >
          Continuer
        </button>
      }
    >
      <h1 className="font-display text-3xl text-balance">Quel univers ?</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">Vous connaissez vos invités, ou vous ouvrez au public.</p>
      <div className="mt-6 space-y-4">
        <button
          onClick={() => setSel("inviter")}
          className={`press relative w-full overflow-hidden rounded-[24px] p-6 text-left transition ${sel === "inviter" ? "ring-2 ring-[color:var(--accent-inviter)] shadow-gold" : ""}`}
          style={{ background: "var(--gradient-inviter)" }}
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl" style={{ background: "var(--gradient-gold)", color: "#1A1028" }}>
            <Crown className="h-6 w-6" />
          </div>
          <div className="mt-5 font-display text-2xl text-white">Inviter</div>
          <div className="mt-1 text-[13px] text-white/70">Distribution privée à vos invités.</div>
        </button>
        <button
          onClick={() => setSel("vendre")}
          className={`press relative w-full overflow-hidden rounded-[24px] p-6 text-left transition ${sel === "vendre" ? "ring-2 ring-[color:var(--accent-vendre)] shadow-blue" : ""}`}
          style={{ background: "var(--gradient-vendre)" }}
        >
          <div className="grid h-12 w-12 place-items-center rounded-2xl text-white" style={{ background: "var(--gradient-blue)" }}>
            <Ticket className="h-6 w-6" />
          </div>
          <div className="mt-5 font-display text-2xl text-white">Vendre</div>
          <div className="mt-1 text-[13px] text-white/70">Billetterie publique ouverte.</div>
        </button>
      </div>
    </CreateStudioShell>
  );
}
