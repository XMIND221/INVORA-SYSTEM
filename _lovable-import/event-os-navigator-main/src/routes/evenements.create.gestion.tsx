import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CreateStudioShell } from "@/components/invora/CreateStudioShell";
import { User, Users } from "lucide-react";
import { useState } from "react";
import { SurfaceCard, IconWell } from "@/components/invora/Primitives";

export const Route = createFileRoute("/evenements/create/gestion")({
  head: () => ({ meta: [{ title: "Gestion — INVORA" }] }),
  component: CreateGestion,
});

function CreateGestion() {
  const navigate = useNavigate();
  const [sel, setSel] = useState<"solo" | "team" | null>("solo");
  return (
    <CreateStudioShell
      step={2} back="/evenements/create/intent"
      footer={
        <button
          disabled={!sel}
          onClick={() => navigate({ to: "/evenements/create/essentiel" })}
          className="press h-14 w-full rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] font-semibold disabled:opacity-40"
        >
          Continuer
        </button>
      }
    >
      <h1 className="font-display text-3xl">Comment gérez-vous ?</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">Vous pourrez changer plus tard.</p>
      <div className="mt-6 space-y-3">
        {[
          { id: "solo" as const, Icon: User, title: "Solo", desc: "Vous pilotez seul." },
          { id: "team" as const, Icon: Users, title: "Collaboratif", desc: "Invitez des membres avec des rôles." },
        ].map(({ id, Icon, title, desc }) => (
          <button key={id} onClick={() => setSel(id)} className="block w-full text-left">
            <SurfaceCard className={`flex items-center gap-3 ${sel === id ? "!border-[color:var(--foreground)]" : ""}`}>
              <IconWell Icon={Icon} />
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{title}</div>
                <div className="text-[12px] text-[color:var(--muted-foreground)]">{desc}</div>
              </div>
              <span className={`h-5 w-5 rounded-full border-2 ${sel === id ? "border-[color:var(--foreground)] bg-[color:var(--foreground)]" : "border-[color:var(--border-strong)]"}`} />
            </SurfaceCard>
          </button>
        ))}
      </div>
    </CreateStudioShell>
  );
}
