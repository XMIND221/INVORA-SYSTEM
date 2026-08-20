import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, mockAccessTypes } from "@/lib/invora-mock";
import { SurfaceCard, IconWell, StatBadge } from "@/components/invora/Primitives";
import { Link } from "@tanstack/react-router";
import { Shield, Plus, ChevronRight } from "lucide-react";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/evenements/$id/mes-acces/")({
  component: MesAcces,
});

function MesAcces() {
  const { id } = useParams({ from: "/evenements/$id/mes-acces/" });
  const event = findEvent(id);
  return (
    <MobileShell header={<ScreenHeader back={`/evenements/${event.id}/preparer`} title="Mes accès" />} bg="inviter">
      <div className="px-5 pt-4 space-y-3 stagger">
        {mockAccessTypes.map((a) => (
          <Link key={a.id} to={`/evenements/${event.id}/mes-acces/${a.id}` as any} className="press block">
            <SurfaceCard universe="inviter">
              <div className="flex items-center gap-3">
                <IconWell Icon={Shield} universe="inviter" />
                <div className="flex-1">
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-[12px] text-[color:var(--muted-foreground)]">Code · {a.code}</div>
                </div>
                <StatBadge value={`${a.claimed}/${a.quota}`} label="réclamés" accent="inviter" />
                <ChevronRight className="h-4 w-4 text-[color:var(--muted-foreground)]" />
              </div>
            </SurfaceCard>
          </Link>
        ))}
        <CtaButton variant="glass" size="md" block to={`/evenements/${event.id}/mes-acces/distribute`}>
          <Plus className="h-4 w-4" /> Distribuer maintenant
        </CtaButton>
      </div>
    </MobileShell>
  );
}
