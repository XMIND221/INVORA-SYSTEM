import { Link, useRouterState } from "@tanstack/react-router";
import { Home, LayoutGrid, Ticket, User, Plus } from "lucide-react";

const tabs = [
  { to: "/", icon: Home, label: "Accueil" },
  { to: "/mother-cards", icon: LayoutGrid, label: "Mother Cards" },
  { to: "/access", icon: Ticket, label: "Accès" },
  { to: "/account", icon: User, label: "Compte" },
] as const;

export function TabBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (to: string) => (to === "/" ? pathname === "/" : pathname.startsWith(to));

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[max(env(safe-area-inset-bottom),12px)]">
      <div className="pointer-events-auto relative mx-3 flex w-full max-w-[420px] items-center justify-between gap-1 rounded-full border border-border-strong bg-surface-2/85 px-2 py-2 backdrop-blur-xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
        {tabs.slice(0, 2).map((t) => (
          <TabBtn key={t.to} {...t} active={isActive(t.to)} />
        ))}

        <Link
          to="/mother-cards/create"
          className="relative -my-5 grid h-12 w-12 shrink-0 place-items-center rounded-full bg-foreground text-background shadow-[0_10px_30px_-8px_rgba(255,255,255,0.35)] transition-transform active:scale-95"
          aria-label="Créer"
        >
          <Plus className="h-5 w-5" strokeWidth={2.5} />
        </Link>

        {tabs.slice(2).map((t) => (
          <TabBtn key={t.to} {...t} active={isActive(t.to)} />
        ))}
      </div>
    </nav>
  );
}

function TabBtn({
  to, icon: Icon, label, active,
}: { to: string; icon: typeof Home; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      className={`flex h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] tracking-wide transition-colors ${
        active ? "text-foreground" : "text-muted-foreground"
      }`}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 1.8} />
      <span className="font-medium">{label}</span>
    </Link>
  );
}
