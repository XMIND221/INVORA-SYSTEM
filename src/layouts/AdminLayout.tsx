import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  CreditCard,
  Headphones,
  Landmark,
  LayoutDashboard,
  Megaphone,
  LogOut,
  Menu,
  MessageSquare,
  Receipt,
  ScrollText,
  Settings,
  Ticket,
  Users,
  Wallet,
  Banknote,
} from 'lucide-react';
import { ADMIN_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/supabase/client';

/** Uniquement des modules avec route + UI + RPC réels — aucun lien fantôme. */
const NAV = [
  {
    group: 'Piloter',
    items: [{ to: ADMIN_ROUTES.dashboard, label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Décider',
    items: [
      { to: ADMIN_ROUTES.professionalApplications, label: 'Professionnels', icon: Building2 },
      { to: ADMIN_ROUTES.referralApplications, label: 'Parrainage', icon: Megaphone },
      { to: ADMIN_ROUTES.payouts, label: 'Retraits', icon: Banknote },
    ],
  },
  {
    group: 'Offre',
    items: [
      { to: ADMIN_ROUTES.venues, label: 'Établissements', icon: Landmark },
      { to: ADMIN_ROUTES.events, label: 'Événements', icon: Ticket },
      { to: ADMIN_ROUTES.users, label: 'Utilisateurs', icon: Users },
    ],
  },
  {
    group: 'Argent',
    items: [
      { to: ADMIN_ROUTES.financeOverview, label: 'Finances', icon: Wallet },
      { to: ADMIN_ROUTES.transactions, label: 'Transactions', icon: Receipt },
      { to: ADMIN_ROUTES.credits, label: 'Crédits', icon: CreditCard },
      { to: ADMIN_ROUTES.payments, label: 'Paiements', icon: Activity },
    ],
  },
  {
    group: 'Ops',
    items: [
      { to: ADMIN_ROUTES.sms, label: 'SMS', icon: MessageSquare },
      { to: ADMIN_ROUTES.support, label: 'Support', icon: Headphones },
      { to: ADMIN_ROUTES.logs, label: 'Logs', icon: ScrollText },
      { to: ADMIN_ROUTES.settings, label: 'Paramètres', icon: Settings },
    ],
  },
] as const;

export function AdminSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const navigate = useNavigate();
  const { profile } = useAuth();

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate(ADMIN_ROUTES.login);
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-[var(--admin-border)] bg-[var(--admin-bg)]">
      <div className="border-b border-[var(--admin-border)] px-5 py-6">
        <p className="admin-eyebrow mb-1">INVORA</p>
        <p className="font-serif text-xl italic text-[var(--admin-fg)]">Administration</p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3">
        {NAV.map((section) => (
          <div key={section.group} className="mb-2">
            <p className="admin-nav-group">{section.group}</p>
            <div className="space-y-0.5">
              {section.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === ADMIN_ROUTES.dashboard}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    [
                      'admin-nav-link',
                      isActive
                        ? 'border border-[var(--admin-border)] bg-white/[0.07] text-[var(--admin-fg)]'
                        : '',
                    ].join(' ')
                  }
                >
                  <Icon className="size-4 shrink-0 opacity-80" />
                  {label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-[var(--admin-border)] p-4">
        <p className="truncate text-xs text-[var(--admin-muted)]">{profile?.email}</p>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="admin-btn-ghost mt-3 w-full justify-start text-[var(--admin-muted)] hover:text-rose-300"
        >
          <LogOut className="size-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="admin-shell flex min-h-screen">
      <div
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 lg:relative lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <AdminSidebar onNavigate={() => setMobileOpen(false)} />
      </div>
      {mobileOpen ? (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}
      <main className="flex min-w-0 flex-1 flex-col overflow-auto">
        <div className="flex items-center gap-3 border-b border-[var(--admin-border)] px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-[var(--admin-muted)] hover:bg-white/5"
          >
            <Menu className="size-5" />
          </button>
          <span className="admin-eyebrow">INVORA Admin</span>
        </div>
        <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
