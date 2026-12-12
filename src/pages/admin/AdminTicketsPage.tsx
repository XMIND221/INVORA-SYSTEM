import { useQuery } from '@tanstack/react-query';
import {
  AdminCountRows,
  AdminError,
  AdminKpiCard,
  AdminLoading,
  AdminPageHeader,
  AdminPanel,
} from '@/components/admin/AdminUi';
import { toCountRows } from '@/components/admin/adminAccessLabels';
import { adminErrorMessage, fetchAdminAccessOverview } from '@/services/platform-admin.service';

const fmt = (n: number) => n.toLocaleString('fr-FR');
const sum = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
/** Billets réglés : tout sauf en attente de paiement, remboursés, annulés. */
const soldTickets = (m: Record<string, number>) =>
  sum(m) - (m.pending ?? 0) - (m.refunded ?? 0) - (m.cancelled ?? 0);

/** Activité › Billets & invitations : volumes réels par statut. */
export default function AdminTicketsPage() {
  const q = useQuery({ queryKey: ['platform-admin', 'access-overview'], queryFn: fetchAdminAccessOverview });

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Billets & invitations"
        subtitle="Tous les accès émis sur la plateforme : billets vendus (VENDRE) et invitations (INVITER)."
      />
      {q.isLoading ? (
        <AdminLoading label="Chargement des accès…" />
      ) : q.error ? (
        <AdminError message={adminErrorMessage(q.error)} onRetry={() => void q.refetch()} />
      ) : q.data ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AdminKpiCard label="Invitations créées" value={fmt(sum(q.data.invitationsByStatus))} accent="gold" />
            <AdminKpiCard label="Billets réglés" value={fmt(soldTickets(q.data.ticketsByStatus))} accent="emerald" />
            <AdminKpiCard
              label="Pass d’accès émis"
              value={fmt(sum(q.data.passesByStatus))}
            />
            <AdminKpiCard label="Scans enregistrés" value={fmt(sum(q.data.scansByResult))} />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminPanel>
              <h3 className="admin-eyebrow mb-4">Invitations par statut</h3>
              <AdminCountRows rows={toCountRows(q.data.invitationsByStatus)} empty="Aucune invitation." />
            </AdminPanel>
            <AdminPanel>
              <h3 className="admin-eyebrow mb-4">Billets par statut</h3>
              <AdminCountRows rows={toCountRows(q.data.ticketsByStatus)} empty="Aucun billet." />
            </AdminPanel>
            <AdminPanel>
              <h3 className="admin-eyebrow mb-4">Pass d’accès par statut</h3>
              <AdminCountRows rows={toCountRows(q.data.passesByStatus)} empty="Aucun pass." />
            </AdminPanel>
            <AdminPanel>
              <h3 className="admin-eyebrow mb-4">Pass d’accès par type</h3>
              <AdminCountRows rows={toCountRows(q.data.passesByType)} empty="Aucun pass." />
            </AdminPanel>
          </div>
        </>
      ) : null}
    </div>
  );
}
