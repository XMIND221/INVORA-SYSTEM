import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ACCOUNT_NAV } from '@/integration/lovable/account-navigation';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { useEventStore } from '@/store/event.store';

function isTabActive(pathname: string, to: string): boolean {
  if (to === LOVABLE_ROUTES.accueil) return pathname === to;
  if (to === LOVABLE_ROUTES.wallet) {
    return pathname === LOVABLE_ROUTES.wallet || pathname.startsWith(LOVABLE_ROUTES.acces);
  }
  if (to === LOVABLE_ROUTES.evenements) {
    return (
      pathname === to ||
      pathname.startsWith(`${to}/`) ||
      pathname.startsWith(`${LOVABLE_ROUTES.experiences}/`)
    );
  }
  if (to === LOVABLE_ROUTES.creer) return pathname === to;
  if (to === LOVABLE_ROUTES.parametres) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function BottomNav() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const resetStudio = useEventStore((s) => s.resetStudio);
  const { isAuthenticated } = useAuth();
  const tabs = ACCOUNT_NAV.filter((t) => !t.requiresAuth || isAuthenticated);

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3 px-4"
      style={{
        background:
          'linear-gradient(to top, var(--color-background) 55%, color-mix(in oklab, var(--color-background) 80%, transparent) 80%, transparent)',
      }}
      aria-label="Navigation principale"
    >
      <div
        className={`mx-auto max-w-md flex items-center justify-around bg-surface/80 backdrop-blur-xl border border-border rounded-full h-16 px-2 ${
          tabs.length <= 4 ? 'max-w-sm' : ''
        }`}
      >
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = isTabActive(pathname, t.to);
          if (t.primary) {
            return (
              <button
                key={t.to}
                type="button"
                aria-label={t.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  if (pathname === t.to) {
                    resetStudio();
                  } else {
                    navigate(t.to);
                  }
                }}
                className="-my-4 size-14 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-[0_10px_30px_-10px_rgba(255,255,255,0.35)] ring-4 ring-background active:scale-95 transition touch-manipulation"
              >
                <Icon className="size-5" strokeWidth={2} />
              </button>
            );
          }
          return (
            <NavLink
              key={t.to}
              to={t.to}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center gap-0.5 flex-1 min-w-0 px-0.5 group"
            >
              <Icon
                className={`size-5 transition ${active ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground/70'}`}
                strokeWidth={1.5}
              />
              <span
                className={`text-[8px] uppercase tracking-[0.14em] truncate max-w-full ${
                  active ? 'text-foreground' : 'text-muted-foreground'
                }`}
              >
                {t.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
