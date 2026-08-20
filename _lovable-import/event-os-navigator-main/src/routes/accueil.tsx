import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { mockEvents, mockUser } from "@/lib/invora-mock";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { Link } from "@tanstack/react-router";
import { ScanLine, Plus, Bell } from "lucide-react";
import { GlassPanel, StatBadge } from "@/components/invora/Primitives";
import { CtaButton } from "@/components/invora/CtaButton";
import { NavLink } from "@/components/invora/NavLink";

export const Route = createFileRoute("/accueil")({
  head: () => ({ meta: [{ title: "Accueil — INVORA" }] }),
  component: Accueil,
});

function Accueil() {
  const upcoming = mockEvents.filter((e) => e.status !== "archived");
  const activeCount = upcoming.length;
  const distributed = mockEvents.reduce((s, e) => s + (e.claimed ?? 0) + (e.ticketsSold ?? 0), 0);
  return (
    <MobileShell showTabs>
      <header className="flex items-center justify-between px-5 pt-6">
        <div className="min-w-0">
          <div className="text-[12px] text-[color:var(--muted-foreground)]">Bonsoir,</div>
          <div className="truncate font-display text-2xl">{mockUser.name}</div>
        </div>
        <Link to="/compte/notifications" className="press relative grid h-11 w-11 place-items-center rounded-full bg-[color:var(--surface-2)]">
          <Bell className="h-5 w-5" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[color:var(--accent-inviter)]" />
        </Link>
      </header>

      <section className="px-5 pt-6">
        <GlassPanel className="!p-4">
          <div className="grid grid-cols-2 gap-4">
            <StatBadge value={activeCount} label="Mother Cards actives" />
            <StatBadge value={distributed} label="Accès distribués" accent="inviter" />
          </div>
        </GlassPanel>
      </section>

      <section className="pt-6">
        <div className="flex items-baseline justify-between px-5">
          <h2 className="font-display text-xl">Prochaines Mother Cards</h2>
          <Link to="/evenements" className="text-[12px] text-[color:var(--muted-foreground)]">Tout voir</Link>
        </div>
        <div className="mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 scrollbar-none">
          {upcoming.map((e) => (
            <NavLink key={e.id} to={`/evenements/${e.id}`} className="press w-[78%] shrink-0 snap-start">
              <MotherCardPreview event={e} size="md" />
            </NavLink>
          ))}
        </div>
      </section>

      <section className="px-5 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <CtaButton to="/evenements/create/intent" variant="primary" size="lg" block>
            <Plus className="h-4 w-4" /> Créer
          </CtaButton>
          <CtaButton to="/scanner" variant="secondary" size="lg" block>
            <ScanLine className="h-4 w-4" /> Scanner
          </CtaButton>
        </div>
      </section>
    </MobileShell>
  );
}
