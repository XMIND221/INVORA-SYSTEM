import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, mockGuests } from "@/lib/invora-mock";
import { SurfaceCard } from "@/components/invora/Primitives";
import { useState } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/evenements/$id/invites")({
  component: Invites,
});

const STATUS = ["Tous", "Réclamé", "Envoyé", "En attente"] as const;

function Invites() {
  const { id } = useParams({ from: "/evenements/$id/invites" });
  const event = findEvent(id);
  const [f, setF] = useState<(typeof STATUS)[number]>("Tous");
  const map = { Réclamé: "claimed", Envoyé: "sent", "En attente": "pending" } as const;
  const list = mockGuests.filter((g) => f === "Tous" ? true : g.status === (map as any)[f]);
  return (
    <MobileShell header={<ScreenHeader back={`/evenements/${event.id}/preparer`} title="Invités" />}>
      <div className="px-5 pt-4 flex gap-2 overflow-x-auto scrollbar-none">
        {STATUS.map((s) => (
          <button key={s} onClick={() => setF(s)}
            className={cn("press h-9 shrink-0 rounded-full border px-4 text-[13px]",
              f === s ? "border-[color:var(--accent-inviter)] bg-[color:var(--accent-inviter)]/15 text-[color:var(--accent-inviter)]"
              : "border-[color:var(--border-strong)] text-[color:var(--muted-foreground)]"
            )}>{s}</button>
        ))}
      </div>
      <div className="space-y-2 px-5 pt-4 stagger">
        {list.map((g) => (
          <SurfaceCard key={g.id} className="!py-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-[color:var(--surface-2)] text-sm font-semibold">{g.name.split(" ").map(p=>p[0]).join("").slice(0,2)}</div>
              <div className="flex-1 min-w-0">
                <div className="truncate text-[14px] font-semibold">{g.name}</div>
                <div className="text-[11px] text-[color:var(--muted-foreground)]">{g.access} · {g.phone}</div>
              </div>
              <StatusPill s={g.status} />
            </div>
          </SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}

function StatusPill({ s }: { s: "claimed" | "sent" | "pending" }) {
  const map = {
    claimed: ["bg-[color:var(--success)]/15 text-[color:var(--success)]", "Réclamé"],
    sent: ["bg-[color:var(--accent-vendre)]/15 text-[color:var(--accent-vendre-soft)]", "Envoyé"],
    pending: ["bg-white/10 text-[color:var(--muted-foreground)]", "En attente"],
  } as const;
  return <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-medium", map[s][0])}>{map[s][1]}</span>;
}
