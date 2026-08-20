import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, mockTicketTypes, fcfa } from "@/lib/invora-mock";
import { SurfaceCard, IconWell, StatBadge } from "@/components/invora/Primitives";
import { Ticket, Plus } from "lucide-react";
import { CtaButton } from "@/components/invora/CtaButton";
import { NavLink } from "@/components/invora/NavLink";

export const Route = createFileRoute("/evenements/$id/billets/")({
  component: Billets,
});

function Billets() {
  const { id } = useParams({ from: "/evenements/$id/billets/" });
  const event = findEvent(id);
  return (
    <MobileShell bg="vendre" header={<ScreenHeader back={`/evenements/${event.id}/preparer`} title="Billets" />}>
      <div className="px-5 pt-4 space-y-3 stagger">
        {mockTicketTypes.map((t) => (
          <NavLink key={t.id} to={`/evenements/${event.id}/billets/${t.id}`} className="press block">
            <SurfaceCard universe="vendre">
              <div className="flex items-center gap-3">
                <IconWell Icon={Ticket} universe="vendre" />
                <div className="flex-1 min-w-0">
                  <div className="truncate font-semibold">{t.name}</div>
                  <div className="text-[12px] text-[color:var(--muted-foreground)]">{fcfa(t.priceFcfa)}</div>
                </div>
                <StatBadge value={`${t.sold}/${t.stock}`} label="vendus" accent="vendre" />
              </div>
            </SurfaceCard>
          </NavLink>
        ))}
        <CtaButton to={`/evenements/${event.id}/billets/create`} variant="vendre" size="md" block>
          <Plus className="h-4 w-4" /> Ajouter un type de billet
        </CtaButton>
      </div>
    </MobileShell>
  );
}
