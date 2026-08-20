import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, fcfa } from "@/lib/invora-mock";
import { SurfaceCard, StatBadge } from "@/components/invora/Primitives";

export const Route = createFileRoute("/evenements/$id/statistiques")({
  component: Stats,
});

function Stats() {
  const { id } = useParams({ from: "/evenements/$id/statistiques" });
  const event = findEvent(id);
  const isInviter = event.universe === "inviter";
  return (
    <MobileShell header={<ScreenHeader back={`/evenements/${event.id}/jour-j`} title="Statistiques" />}>
      <div className="px-5 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <SurfaceCard universe={event.universe}>
            <StatBadge value={isInviter ? event.claimed : event.ticketsSold} label={isInviter ? "réclamés" : "billets vendus"} accent={event.universe} />
          </SurfaceCard>
          <SurfaceCard>
            <StatBadge value={event.scansToday ?? 0} label="scans aujourd'hui" />
          </SurfaceCard>
          <SurfaceCard>
            <StatBadge value={isInviter ? event.sent : (event.ticketTypes ?? 0)} label={isInviter ? "envoyés" : "types billets"} />
          </SurfaceCard>
          <SurfaceCard universe={event.universe}>
            <StatBadge
              value={isInviter ? `${event.totalAccess ?? 0}` : fcfa(event.grossRevenueFcfa ?? 0).replace(" FCFA","")}
              label={isInviter ? "accès totaux" : "revenus FCFA"}
              accent={event.universe}
            />
          </SurfaceCard>
        </div>
      </div>
      <div className="px-5 pt-5">
        <SurfaceCard>
          <div className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">Évolution 7 jours</div>
          <div className="mt-3 flex h-32 items-end gap-1.5">
            {[18,22,30,28,42,55,47].map((v, i) => (
              <div key={i} className="flex-1 rounded-t-md" style={{
                height: `${v*1.6}%`,
                background: `linear-gradient(180deg, ${event.universe === 'inviter' ? 'var(--accent-inviter)' : 'var(--accent-vendre)'} 0%, transparent 100%)`,
              }} />
            ))}
          </div>
          <div className="mt-2 flex justify-between text-[10px] text-[color:var(--muted-foreground)]">
            <span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span>
          </div>
        </SurfaceCard>
      </div>
    </MobileShell>
  );
}
