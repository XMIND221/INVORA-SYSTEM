import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, mockAccessTypes, mockGuests } from "@/lib/invora-mock";
import { GlassPanel, ProgressRing, SurfaceCard } from "@/components/invora/Primitives";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/evenements/$id/mes-acces/$code")({
  component: AccessDetail,
});

function AccessDetail() {
  const { id, code } = useParams({ from: "/evenements/$id/mes-acces/$code" });
  const event = findEvent(id);
  const acc = mockAccessTypes.find((a) => a.id === code) ?? mockAccessTypes[0];
  return (
    <MobileShell header={<ScreenHeader back={`/evenements/${event.id}/mes-acces`} title={acc.name} />} bg="inviter">
      <div className="px-5 pt-4">
        <GlassPanel>
          <div className="flex items-center gap-4">
            <ProgressRing value={acc.claimed} max={acc.quota} size={96} universe="inviter" sublabel="réclamés" />
            <div className="min-w-0">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Code d'accès</div>
              <div className="mt-0.5 font-display text-2xl">{acc.code}</div>
              <div className="mt-2 text-[12px] text-[color:var(--muted-foreground)]">Quota {acc.quota}</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <CtaButton variant="inviter" size="md" to={`/evenements/${event.id}/mes-acces/distribute`}>Distribuer</CtaButton>
            <CtaButton variant="secondary" size="md">Modifier</CtaButton>
          </div>
        </GlassPanel>
      </div>
      <div className="px-5 pt-5 space-y-2 stagger">
        <div className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">Invités liés</div>
        {mockGuests.filter((g) => g.access.toLowerCase() === acc.name.toLowerCase()).map((g) => (
          <SurfaceCard key={g.id} className="!py-3">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{g.name}</div>
              <span className="text-[11px] capitalize text-[color:var(--muted-foreground)]">{g.status}</span>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}
