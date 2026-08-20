import { MobileShell } from "./MobileShell";
import { ScreenHeader } from "./ScreenHeader";
import { EventOsMenuRow, EmptyState } from "./States";
import { GlassPanel, StatBadge, SurfaceCard } from "./Primitives";
import { CtaButton } from "./CtaButton";
import type { ReactNode } from "react";
import type { Universe } from "@/lib/invora-mock";

interface Props {
  title: string;
  back: string;
  universe?: Universe;
  eyebrow?: string;
  intro?: string;
  stat?: { value: ReactNode; label: string }[];
  cta?: { label: string; to?: string; onClick?: () => void; variant?: "primary" | "inviter" | "vendre" | "secondary" };
  rows?: { Icon: any; title: string; subtitle?: string; to: string; badge?: ReactNode }[];
  empty?: { title: string; hint?: string };
  children?: ReactNode;
  showTabs?: boolean;
  bg?: "default" | "inviter" | "vendre" | "hero";
}

export function ModuleScreen({
  title, back, universe, eyebrow, intro, stat, cta, rows, empty, children, showTabs, bg,
}: Props) {
  return (
    <MobileShell showTabs={showTabs} bg={bg} header={<ScreenHeader back={back} title={title} />}>
      {(eyebrow || intro || stat || cta) && (
        <div className="px-5 pt-4">
          <GlassPanel>
            {eyebrow && (
              <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">{eyebrow}</div>
            )}
            {intro && <div className="mt-1 font-display text-xl text-balance">{intro}</div>}
            {stat && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {stat.map((s, i) => (
                  <StatBadge key={i} value={s.value} label={s.label} accent={i === 0 ? universe : undefined} />
                ))}
              </div>
            )}
            {cta && (
              <div className="mt-4">
                <CtaButton
                  to={cta.to as any}
                  onClick={cta.onClick}
                  variant={cta.variant ?? (universe === "inviter" ? "inviter" : universe === "vendre" ? "vendre" : "primary")}
                  size="md" block
                >
                  {cta.label}
                </CtaButton>
              </div>
            )}
          </GlassPanel>
        </div>
      )}
      {rows && rows.length > 0 && (
        <div className="space-y-2 px-5 pt-5 stagger">
          {rows.map((r) => (
            <EventOsMenuRow key={r.title} Icon={r.Icon} title={r.title} subtitle={r.subtitle} to={r.to} universe={universe} badge={r.badge} />
          ))}
        </div>
      )}
      {rows && rows.length === 0 && empty && (
        <EmptyState title={empty.title} hint={empty.hint} />
      )}
      {children && <div className="px-5 pt-5">{children}</div>}
    </MobileShell>
  );
}

export { SurfaceCard };
