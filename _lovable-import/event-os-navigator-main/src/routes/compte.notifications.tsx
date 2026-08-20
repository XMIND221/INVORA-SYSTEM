import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { mockNotifications } from "@/lib/invora-mock";
import { SurfaceCard } from "@/components/invora/Primitives";

export const Route = createFileRoute("/compte/notifications")({
  component: Notifications,
});

function Notifications() {
  return (
    <MobileShell header={<ScreenHeader back="/compte" title="Notifications" right={<button className="text-[12px] text-[color:var(--muted-foreground)] press">Tout lire</button>} />}>
      <div className="space-y-2 px-5 pt-4 stagger">
        {mockNotifications.map((n) => (
          <SurfaceCard key={n.id}>
            <div className="flex items-start gap-3">
              {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[color:var(--accent-inviter)]" />}
              <div className="flex-1 min-w-0">
                <div className="text-[14px] font-semibold">{n.title}</div>
                <div className="text-[11px] text-[color:var(--muted-foreground)]">{n.time}</div>
              </div>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </MobileShell>
  );
}
