import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent } from "@/lib/invora-mock";
import { GlassPanel, SurfaceCard } from "@/components/invora/Primitives";

export const Route = createFileRoute("/wallet/$id")({
  component: PassDetail,
});

function PassDetail() {
  const { id } = useParams({ from: "/wallet/$id" });
  const event = findEvent(id);
  return (
    <MobileShell bg={event.universe} header={<ScreenHeader back="/wallet" title="Mon pass" />}>
      <div className="px-5 pt-4">
        <GlassPanel>
          <div className="text-[11px] uppercase tracking-[0.25em] text-[color:var(--muted-foreground)]">{event.category}</div>
          <h2 className="mt-1 font-display text-2xl">{event.title}</h2>
          <div className="mt-1 text-[13px] text-[color:var(--muted-foreground)]">{event.dateLabel} · {event.location}</div>
          <div className="mt-6 grid place-items-center">
            <div className="rounded-3xl bg-white p-5 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
              <FakeQR universe={event.universe} />
            </div>
          </div>
          <div className="mt-5 text-center">
            <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Code</div>
            <div className="mt-1 font-display text-xl">{event.secretCode}</div>
          </div>
        </GlassPanel>
        <SurfaceCard className="mt-4 !py-3">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-[color:var(--muted-foreground)]">Type d'accès</span>
            <span className="font-semibold">VIP</span>
          </div>
        </SurfaceCard>
      </div>
    </MobileShell>
  );
}

function FakeQR({ universe }: { universe: "inviter" | "vendre" }) {
  const dark = universe === "inviter" ? "#1A1028" : "#0F172A";
  return (
    <svg width="220" height="220" viewBox="0 0 21 21" shapeRendering="crispEdges">
      <rect width="21" height="21" fill="#fff" />
      {Array.from({ length: 21 }).map((_, y) =>
        Array.from({ length: 21 }).map((_, x) => {
          const on = (x * 31 + y * 17 + ((x + y) % 3)) % 2 === 0 && !(x < 3 && y < 3) && !(x > 17 && y < 3) && !(x < 3 && y > 17);
          return on ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={dark} /> : null;
        })
      )}
      {[[0,0],[14,0],[0,14]].map(([cx,cy], i) => (
        <g key={i}>
          <rect x={cx} y={cy} width="7" height="7" fill={dark} />
          <rect x={cx+1} y={cy+1} width="5" height="5" fill="#fff" />
          <rect x={cx+2} y={cy+2} width="3" height="3" fill={dark} />
        </g>
      ))}
    </svg>
  );
}
