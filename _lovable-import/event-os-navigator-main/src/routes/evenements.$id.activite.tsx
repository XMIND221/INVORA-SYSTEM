import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, mockActivity } from "@/lib/invora-mock";
import { SurfaceCard } from "@/components/invora/Primitives";

export const Route = createFileRoute("/evenements/$id/activite")({
  component: Activite,
});

function Activite() {
  const { id } = useParams({ from: "/evenements/$id/activite" });
  const event = findEvent(id);
  return (
    <MobileShell header={<ScreenHeader back={`/evenements/${event.id}/jour-j`} title="Activité" />}>
      <div className="px-5 pt-4 space-y-2 stagger">
        {mockActivity.map((a) => (
          <SurfaceCard key={a.id} className="!py-3">
            <div className="flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[color:var(--success)]" />
              <div className="flex-1 min-w-0">
                <div className="text-[13px]">{a.text}</div>
                <div className="text-[11px] text-[color:var(--muted-foreground)]">{a.time}</div>
              </div>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}
