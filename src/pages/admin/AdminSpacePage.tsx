import { lazy, Suspense, type ComponentType, type LazyExoticComponent } from 'react';
import { Navigate, NavLink, useParams } from 'react-router-dom';
import { AdminCountBadge, AdminEmbeddedContext, AdminLoading } from '@/components/admin/AdminUi';
import { useAdminConsoleCounters } from '@/hooks/usePlatformAdmin';
import { adminPath, findSpace, type AdminSpaceId } from '@/lib/admin-spaces';

type Page = LazyExoticComponent<ComponentType>;

const PAGES: Record<AdminSpaceId, Record<string, Page>> = {
  pilotage: {
    apercu: lazy(() => import('@/pages/admin/AdminOverviewPage')),
    statistiques: lazy(() => import('@/pages/admin/AdminDashboardPage')),
  },
  comptes: {
    utilisateurs: lazy(() => import('@/pages/admin/AdminUsersPage')),
    organisateurs: lazy(() => import('@/pages/admin/AdminOrganizersPage')),
    etablissements: lazy(() => import('@/pages/admin/AdminProfessionalApplicationsPage')),
    lieux: lazy(() => import('@/pages/admin/AdminVenuesPage')),
  },
  activite: {
    evenements: lazy(() => import('@/pages/admin/AdminEventsPage')),
    billets: lazy(() => import('@/pages/admin/AdminTicketsPage')),
  },
  finance: {
    transactions: lazy(() => import('@/pages/admin/AdminTransactionsPage')),
    paiements: lazy(() => import('@/pages/admin/AdminPaymentsPage')),
    frais: lazy(() => import('@/pages/admin/AdminFinanceOverviewPage')),
    retraits: lazy(() => import('@/pages/admin/AdminPayoutsShellPage')),
    credits: lazy(() => import('@/pages/admin/AdminCreditsPage')),
  },
  partenaires: {
    parrainage: lazy(() => import('@/pages/admin/AdminReferralApplicationsPage')),
  },
  support: {
    tickets: lazy(() => import('@/pages/admin/AdminSupportPage')),
  },
  securite: {
    fraude: lazy(() => import('@/pages/admin/AdminFraudCenterPage')),
    direct: lazy(() => import('@/pages/admin/AdminLiveFeedPage')),
    controle: lazy(() => import('@/pages/admin/AdminAccessControlPage')),
    acces: lazy(() => import('@/pages/admin/AdminSecurityPage')),
    journal: lazy(() => import('@/pages/admin/AdminLogsPage')),
  },
  systeme: {
    parametres: lazy(() => import('@/pages/admin/AdminSettingsPage')),
    sms: lazy(() => import('@/pages/admin/AdminSmsPage')),
  },
};

/** Un espace de la console : titre, onglets avec compteurs, contenu de l'onglet. */
export default function AdminSpacePage({ spaceId }: { spaceId?: AdminSpaceId }) {
  const params = useParams<{ space?: string; tab?: string }>();
  const space = findSpace(spaceId ?? params.space);
  const counters = useAdminConsoleCounters();

  const firstTab = space?.tabs[0];
  if (!space || !firstTab) return <Navigate to={adminPath('pilotage')} replace />;

  const tabId = params.tab ?? firstTab.id;
  const tab = space.tabs.find((t) => t.id === tabId);
  const Page = tab ? PAGES[space.id][tab.id] : undefined;
  if (!tab || !Page) return <Navigate to={adminPath(space.id, firstTab.id)} replace />;

  return (
    <div>
      <header className="mb-5">
        <p className="admin-eyebrow">{space.group}</p>
        <h1 className="admin-title mt-1">{space.label}</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[var(--admin-muted)]">{space.hint}</p>
      </header>

      {space.tabs.length > 1 ? (
        <nav
          aria-label={`Onglets ${space.label}`}
          className="mb-6 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-[var(--admin-border)] bg-black/30 p-1"
        >
          {space.tabs.map((t) => {
            const b = counters.data ? t.badge?.(counters.data) : null;
            return (
              <NavLink
                key={t.id}
                to={adminPath(space.id, t.id)}
                end
                data-active={t.id === tab.id}
                className="admin-tab"
              >
                {t.label}
                {b ? <AdminCountBadge value={b.value} alert={b.alert} /> : null}
              </NavLink>
            );
          })}
        </nav>
      ) : (
        <div className="mb-6" />
      )}

      <AdminEmbeddedContext.Provider value>
        <Suspense fallback={<AdminLoading />}>
          <Page key={`${space.id}/${tab.id}`} />
        </Suspense>
      </AdminEmbeddedContext.Provider>
    </div>
  );
}
