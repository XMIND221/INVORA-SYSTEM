import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import {
  Activity,
  ChevronRight,
  Gauge,
  Handshake,
  Headphones,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react';
import { AdminCommandPalette } from '@/components/admin/AdminCommandPalette';
import { AdminCountBadge } from '@/components/admin/AdminUi';
import { riskLevel } from '@/components/admin/adminAccessLabels';
import { useAdminConsoleCounters, useFraudCenter } from '@/hooks/usePlatformAdmin';
import {
  ADMIN_NAV_GROUPS,
  ADMIN_SPACES,
  adminPath,
  findSpace,
  spaceAlertCount,
  type AdminSpaceId,
} from '@/lib/admin-spaces';
import { ADMIN_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/supabase/client';

const SPACE_ICONS: Record<AdminSpaceId, LucideIcon> = {
  pilotage: Gauge,
  comptes: Users,
  activite: Activity,
  finance: Wallet,
  partenaires: Handshake,
  support: Headphones,
  securite: ShieldAlert,
  systeme: Settings,
};

function currentSpaceId(pathname: string): AdminSpaceId {
  const seg = pathname.split('/')[2];
  return findSpace(seg)?.id ?? 'pilotage';
}

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { pathname } = useLocation();
  const counters = useAdminConsoleCounters();
  const fraud = useFraudCenter(30);
  const activeSpace = currentSpaceId(pathname);
  const flaggedFraud = fraud.data?.detectors.filter((d) => d.count > 0 && d.severity !== 'low').length ?? 0;

  async function handleLogout() {
    await supabase.auth.signOut();
    void navigate(ADMIN_ROUTES.login);
  }

  const initials = (profile?.full_name ?? profile?.email ?? 'A')
    .split(/[\s@.]/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <aside className="flex h-full w-[264px] shrink-0 flex-col border-r border-[var(--admin-border)] bg-[var(--admin-panel)]/95 backdrop-blur">
      <Link to={ADMIN_ROUTES.dashboard} onClick={onNavigate} className="flex items-center gap-3 px-5 pb-4 pt-5">
        <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-[#e5c486] to-[#a87a35] text-[15px] font-bold text-[#17130b] shadow-[0_6px_20px_-8px_rgba(214,177,110,0.8)]">
          I
        </span>
        <span>
          <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="block w-auto" style={{ height: 15 }} />
          <span className="block text-[11px] text-[var(--admin-muted)]">Centre de contrôle</span>
        </span>
      </Link>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Espaces d’administration">
        {ADMIN_NAV_GROUPS.map((group) => {
          const spaces = ADMIN_SPACES.filter((s) => s.group === group);
          if (!spaces.length) return null;
          return (
            <div key={group}>
              <p className="admin-nav-group">{group}</p>
              <div className="space-y-0.5">
                {spaces.map((space) => {
                  const Icon = SPACE_ICONS[space.id];
                  const alerts = space.id === 'securite' ? flaggedFraud : spaceAlertCount(space, counters.data);
                  return (
                    <NavLink
                      key={space.id}
                      to={adminPath(space.id)}
                      onClick={onNavigate}
                      data-active={space.id === activeSpace}
                      className="admin-nav-link"
                    >
                      <Icon className="size-[17px] shrink-0" />
                      {space.label}
                      <AdminCountBadge value={alerts} alert />
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-[var(--admin-border)] p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="grid size-9 place-items-center rounded-full bg-white/[0.07] text-xs font-semibold text-[var(--admin-fg)]">
            {initials || 'A'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-[var(--admin-fg)]">{profile?.full_name ?? 'Administrateur'}</p>
            <p className="truncate text-[11px] text-[var(--admin-muted)]">{profile?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="grid size-8 place-items-center rounded-lg text-[var(--admin-muted)] transition hover:bg-rose-400/10 hover:text-rose-300"
            title="Se déconnecter"
            aria-label="Se déconnecter"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

function AdminTopbar({ onMenu, onSearch }: { onMenu: () => void; onSearch: () => void }) {
  const { pathname } = useLocation();
  const qc = useQueryClient();
  const fraud = useFraudCenter(30);
  const counters = useAdminConsoleCounters();
  const space = findSpace(currentSpaceId(pathname));
  const tabId = pathname.split('/')[3];
  const tab = space?.tabs.find((t) => t.id === tabId) ?? space?.tabs[0];
  const risk = fraud.data ? riskLevel(fraud.data.riskScore) : null;
  const [refreshing, setRefreshing] = useState(false);

  const updatedAt = counters.dataUpdatedAt
    ? new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' }).format(new Date(counters.dataUpdatedAt))
    : null;

  async function refreshAll() {
    setRefreshing(true);
    try {
      await qc.invalidateQueries();
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--admin-border)] bg-[var(--admin-bg)]/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="grid size-9 place-items-center rounded-lg text-[var(--admin-muted)] hover:bg-white/5 lg:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="size-5" />
        </button>

        <div className="hidden min-w-0 items-center gap-1.5 text-sm md:flex">
          <span className="text-[var(--admin-muted)]">{space?.label}</span>
          {tab ? (
            <>
              <ChevronRight className="size-3.5 text-[var(--admin-faint)]" />
              <span className="truncate font-medium text-[var(--admin-fg)]">{tab.label}</span>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onSearch}
          className="ml-auto flex h-9 w-full max-w-sm items-center gap-2 rounded-xl border border-[var(--admin-border)] bg-black/30 px-3 text-left text-sm text-[var(--admin-faint)] transition hover:border-[var(--admin-border-strong)] md:ml-6"
        >
          <Search className="size-4" />
          <span className="flex-1 truncate">Rechercher un compte, un événement, une page…</span>
          <span className="admin-kbd hidden sm:inline-flex">Ctrl K</span>
        </button>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {risk && fraud.data ? (
            <Link
              to={ADMIN_ROUTES.fraud}
              className="flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition hover:brightness-110"
              style={{ color: risk.color, borderColor: `${risk.color}40`, background: `${risk.color}14` }}
              title="Ouvrir le centre anti-fraude"
            >
              <ShieldAlert className="size-4" />
              Risque {fraud.data.riskScore}/100
            </Link>
          ) : null}
          <span className="flex h-9 items-center gap-2 rounded-xl border border-[var(--admin-border)] px-3 text-xs text-[var(--admin-muted)]">
            <span className="admin-live-dot" />
            {updatedAt ? `À jour · ${updatedAt}` : 'En direct'}
          </span>
          <button
            type="button"
            onClick={() => void refreshAll()}
            className="grid size-9 place-items-center rounded-xl border border-[var(--admin-border)] text-[var(--admin-muted)] transition hover:text-[var(--admin-fg)]"
            title="Tout actualiser"
            aria-label="Tout actualiser"
          >
            <RefreshCw className={`size-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="admin-shell flex min-h-screen">
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <AdminSidebar
          onNavigate={() => {
            setMobileOpen(false);
          }}
        />
        {mobileOpen ? (
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
            }}
            className="absolute right-3 top-5 grid size-8 place-items-center rounded-lg text-[var(--admin-muted)] hover:bg-white/5 lg:hidden"
            aria-label="Fermer le menu"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </div>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => {
            setMobileOpen(false);
          }}
        />
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar
          onMenu={() => {
            setMobileOpen(true);
          }}
          onSearch={() => {
            setPaletteOpen(true);
          }}
        />
        <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
      <AdminCommandPalette
        open={paletteOpen}
        onClose={() => {
          setPaletteOpen(false);
        }}
      />
    </div>
  );
}
