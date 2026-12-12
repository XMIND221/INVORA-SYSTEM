import { useQuery } from '@tanstack/react-query';
import {
  AdminBadge,
  AdminCountRows,
  AdminEmpty,
  AdminError,
  AdminKpiCard,
  AdminLoading,
  AdminPageHeader,
  AdminPanel,
  formatAdminDate,
} from '@/components/admin/AdminUi';
import { accessLabel, toCountRows } from '@/components/admin/adminAccessLabels';
import { adminErrorMessage, fetchAdminAccessOverview } from '@/services/platform-admin.service';

const fmt = (n: number) => n.toLocaleString('fr-FR');

/** Activité › Contrôle d'accès : scans à l'entrée, postes scanner et alertes de sécurité. */
export default function AdminAccessControlPage() {
  const q = useQuery({ queryKey: ['platform-admin', 'access-overview'], queryFn: fetchAdminAccessOverview });
  const d = q.data;
  const scansTotal = d ? Object.values(d.scansByResult).reduce((a, b) => a + b, 0) : 0;
  const refused = d ? (d.scansByResult.invalid ?? 0) + (d.scansByResult.duplicate ?? 0) : 0;
  const alerts30d = d ? Object.values(d.alertsBySeverity30d).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Contrôle d’accès"
        subtitle="Scans réalisés aux entrées, postes scanner actifs et alertes de sécurité remontées."
      />
      {q.isLoading ? (
        <AdminLoading label="Chargement du contrôle d’accès…" />
      ) : q.error ? (
        <AdminError message={adminErrorMessage(q.error)} onRetry={() => void q.refetch()} />
      ) : d ? (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <AdminKpiCard label="Scans au total" value={fmt(scansTotal)} />
            <AdminKpiCard label="Scans sur 24 h" value={fmt(d.scansLast24h)} accent="gold" />
            <AdminKpiCard label="Entrées refusées" value={fmt(refused)} accent={refused ? 'rose' : 'neutral'} />
            <AdminKpiCard label="Postes scanner actifs" value={fmt(d.activeScannerSeats)} accent="emerald" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <AdminPanel>
              <h3 className="admin-eyebrow mb-4">Résultat des scans</h3>
              <AdminCountRows
                rows={toCountRows(d.scansByResult, { valid: 'Acceptés' })}
                empty="Aucun scan enregistré."
              />
            </AdminPanel>
            <AdminPanel>
              <h3 className="admin-eyebrow mb-4">Alertes sur 30 jours ({fmt(alerts30d)})</h3>
              <AdminCountRows
                rows={toCountRows(d.alertsBySeverity30d)}
                empty="Aucune alerte de sécurité ces 30 derniers jours."
              />
            </AdminPanel>
          </div>
          <AdminPanel>
            <h3 className="admin-eyebrow mb-4">Dernières alertes</h3>
            {d.recentAlerts.length === 0 ? (
              <AdminEmpty title="Aucune alerte" hint="Les tentatives de fraude détectées par les scanners apparaîtront ici." />
            ) : (
              <ul className="divide-y divide-[var(--admin-border)]">
                {d.recentAlerts.map((a) => {
                  const sev = accessLabel(a.severity ?? '');
                  return (
                    <li key={a.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm text-[var(--admin-fg)]">{a.message || a.alertKind || 'Alerte'}</p>
                        <p className="text-xs text-[var(--admin-muted)]">
                          {a.eventTitle || 'Événement inconnu'} · {formatAdminDate(a.createdAt)}
                        </p>
                      </div>
                      <AdminBadge tone={sev.tone}>{sev.label}</AdminBadge>
                    </li>
                  );
                })}
              </ul>
            )}
          </AdminPanel>
        </>
      ) : null}
    </div>
  );
}
