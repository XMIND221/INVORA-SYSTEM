import { Link, useRouterState } from "@tanstack/react-router";
import { Home, LayoutGrid, Ticket, User, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/accueil", label: "Accueil", Icon: Home },
  { to: "/evenements", label: "Mother Cards", Icon: LayoutGrid },
  { to: "/wallet", label: "Accès", Icon: Ticket },
  { to: "/compte", label: "Compte", Icon: User },
] as const;

export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[430px] justify-center pb-[max(env(safe-area-inset-bottom),12px)] px-4">
      <div className="pointer-events-auto relative flex w-full items-center justify-between rounded-full glass-panel px-2 py-2 shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
        {tabs.slice(0, 2).map(({ to, label, Icon }) => (
          <TabBtn key={to} to={to} label={label} Icon={Icon} active={pathname.startsWith(to)} />
        ))}
        <Link
          to="/evenements/create/intent"
          aria-label="Créer une Mother Card"
          className="press relative -mt-7 grid h-14 w-14 place-items-center rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] shadow-[0_8px_24px_rgba(255,255,255,0.18)]"
        >
          <Plus className="h-6 w-6" strokeWidth={2.5} />
        </Link>
        {tabs.slice(2).map(({ to, label, Icon }) => (
          <TabBtn key={to} to={to} label={label} Icon={Icon} active={pathname.startsWith(to)} />
        ))}
      </div>
    </nav>
  );
}

function TabBtn({ to, label, Icon, active }: { to: string; label: string; Icon: any; active: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        "press relative flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-full transition-transform",
        active && "scale-[1.08]"
      )}
    >
      <Icon className={cn("h-5 w-5", active ? "text-[color:var(--foreground)]" : "text-[color:var(--muted-foreground)]")} />
      <span className={cn("text-[10px] leading-none", active ? "text-[color:var(--foreground)]" : "text-[color:var(--muted-foreground)]")}>{label}</span>
    </Link>
  );
}
