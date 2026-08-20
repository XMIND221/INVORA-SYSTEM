import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, mockTicketTypes, fcfa } from "@/lib/invora-mock";
import { GlassPanel, StatBadge, SurfaceCard } from "@/components/invora/Primitives";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/evenements/$id/billets/$typeId")({
  component: BilletDetail,
});

function BilletDetail() {
  const { id, typeId } = useParams({ from: "/evenements/$id/billets/$typeId" });
  const event = findEvent(id);
  const t = mockTicketTypes.find((x) => x.id === typeId) ?? mockTicketTypes[0];
  return (
    <MobileShell bg="vendre" header={<ScreenHeader back={`/evenements/${event.id}/billets`} title={t.name} />}>
      <div className="px-5 pt-4">
        <GlassPanel>
          <div className="grid grid-cols-3 gap-3">
            <StatBadge value={t.sold} label="vendus" accent="vendre" />
            <StatBadge value={t.stock - t.sold} label="restants" />
            <StatBadge value={fcfa(t.priceFcfa * t.sold).replace(" FCFA","")} label="revenus" />
          </div>
          <div className="mt-3 text-[12px] text-[color:var(--muted-foreground)]">Prix unitaire · {fcfa(t.priceFcfa)}</div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <CtaButton variant="vendre" size="md">Modifier</CtaButton>
            <CtaButton variant="secondary" size="md">Désactiver</CtaButton>
          </div>
        </GlassPanel>
      </div>
      <div className="px-5 pt-5 space-y-2 stagger">
        <div className="text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">Dernières ventes</div>
        {["+15 000 · il y a 5 min","+15 000 · il y a 22 min","+15 000 · il y a 1h"].map((s, i) => (
          <SurfaceCard key={i} className="!py-3"><div className="text-[13px]">{s}</div></SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}
