import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Fingerprint, KeyRound, ShieldCheck, Smartphone, UserPlus } from 'lucide-react';
import { AdminBarChart } from '@/components/admin/AdminCharts';
import { AdminBadge, AdminCountRows, AdminEmpty, AdminError, AdminLoading, formatAdminDate } from '@/components/admin/AdminUi';
import { SectionHeader, Segmented, StatCard } from '@/components/admin/AdminWidgets';
import { timeAgo } from '@/components/admin/adminAccessLabels';
import { useSecurityOverview } from '@/hooks/usePlatformAdmin';
import { ADMIN_ROUTES } from '@/lib/constants';
import { adminErrorMessage } from '@/services/platform-admin.service';

const fmt = (n: number) => n.toLocaleString('fr-FR');

const ROLE_FR: Record<string, string> = {
  admin: 'Administrateurs',
  organisateur: 'Organisateurs',
  participant: 'Participants',
  partenaire: 'Partenaires',
  scanner: 'Agents de contrôle',
};

const CHANNEL_FR: Record<string, string> = {
  email: 'E-mail',
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  apple: 'Apple',
  google: 'Google',
  password: 'Mot de passe',
};

const ACTION_FR: Record<string, string> = {
  professional_application_approved: 'Dossier établissement validé',
  professional_application_rejected: 'Dossier établissement refusé',
  professional_venue_unpublished: 'Lieu dépublié',
};

function actionLabel(a: string | undefined): string {
  if (!a) return 'Action';
  return ACTION_FR[a] ?? a.replace(/[._]/g, ' ');
}

/** Sécurité › Accès & administrateurs. */
export default function AdminSecurityPage() {
  const [days, setDays] = useState(7);
  const q = useSecurityOverview(days);

  if (q.isLoading) return <AdminLoading label="Chargement de la sécurité…" />;
  if (q.error) return <AdminError message={adminErrorMessage(q.error)} onRetry={() => void q.refetch()} />;
  const d = q.data;
  if (!d) return null;

  const otpRate = d.otpTotal ? Math.round((d.otpFailed / d.otpTotal) * 100) : 0;
  const activeAdmins = d.admins.filter((a) => a.isActive).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Segmented
          options={[
            { value: 1, label: '24 h' },
            { value: 7, label: '7 j' },
            { value: 30, label: '30 j' },
          ]}
          value={days}
          onChange={setDays}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Administrateurs actifs" value={fmt(activeAdmins)} icon={ShieldCheck} tone="gold" />
        <StatCard
          label="Accès refusés"
          value={fmt(d.deniedTotal)}
          icon={Ban}
          tone={d.deniedTotal ? 'danger' : 'neutral'}
          hint="pages réservées"
        />
        <StatCard label="Nouveaux comptes" value={fmt(d.newUsers)} icon={UserPlus} tone="info" />
        <StatCard
          label="Connexions"
          value={fmt(Object.values(d.authByChannel).reduce((a, b) => a + b, 0))}
          icon={KeyRound}
        />
        <StatCard
          label="Codes OTP échoués"
          value={`${String(otpRate)} %`}
          icon={Fingerprint}
          tone={otpRate > 30 ? 'danger' : 'neutral'}
          hint={`${fmt(d.otpFailed)} sur ${fmt(d.otpTotal)}`}
        />
        <StatCard label="Appareils actifs (24 h)" value={fmt(d.devicesActive24h)} icon={Smartphone} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className="admin-card p-5 xl:col-span-2">
          <SectionHeader
            title="Accès refusés par jour"
            hint="Tentatives d’ouvrir une page sans les droits nécessaires."
          />
          <AdminBarChart data={d.deniedSeries} color="#f87171" empty="Aucun accès refusé sur la période." />
        </section>
        <section className="admin-card p-5">
          <SectionHeader title="Rôles attribués" hint="Rôles actifs sur la plateforme." />
          <AdminCountRows
            rows={Object.entries(d.rolesActive)
              .sort((a, b) => b[1] - a[1])
              .map(([k, v]) => ({ label: ROLE_FR[k] ?? k, value: v, tone: k === 'admin' ? 'warning' : 'neutral' }))}
          />
          <div className="mt-5">
            <p className="admin-eyebrow mb-3">Connexions par méthode</p>
            <AdminCountRows
              rows={Object.entries(d.authByChannel)
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => ({ label: CHANNEL_FR[k] ?? k, value: v, tone: 'info' }))}
              empty="Aucune connexion sur la période."
            />
          </div>
        </section>
      </div>

      <section className="admin-card p-5">
        <SectionHeader
          title="Comptes administrateurs"
          hint="Ont la permission totale (admin.global). Chaque compte doit être connu et nécessaire."
        />
        {d.admins.length === 0 ? (
          <AdminEmpty title="Aucun administrateur" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr>
                  <th className="px-3 py-2.5">Compte</th>
                  <th className="px-3 py-2.5">Rôle</th>
                  <th className="px-3 py-2.5">Dernière connexion admin</th>
                  <th className="px-3 py-2.5">État</th>
                  <th className="px-3 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--admin-border)]">
                {d.admins.map((a) => (
                  <tr key={`${a.userId}-${a.role}`}>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-[var(--admin-fg)]">{a.fullName || a.email || 'Sans nom'}</p>
                      <p className="text-xs text-[var(--admin-muted)]">{a.email ?? '—'}</p>
                    </td>
                    <td className="px-3 py-2.5 text-[var(--admin-muted)]">{ROLE_FR[a.role] ?? a.role}</td>
                    <td className="px-3 py-2.5 text-[var(--admin-muted)]">
                      {a.lastLoginAt ? `${formatAdminDate(a.lastLoginAt)} · ${timeAgo(a.lastLoginAt)}` : 'Jamais'}
                    </td>
                    <td className="px-3 py-2.5">
                      <AdminBadge tone={a.isActive && a.accountStatus !== 'suspended' ? 'success' : 'danger'}>
                        {a.isActive && a.accountStatus !== 'suspended' ? 'Actif' : 'Désactivé'}
                      </AdminBadge>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <Link
                        className="admin-btn-ghost"
                        to={`${ADMIN_ROUTES.users}?user=${encodeURIComponent(a.userId)}`}
                      >
                        Ouvrir
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="admin-card p-5">
          <SectionHeader title="Connexions à l’administration" hint="20 dernières ouvertures de session admin." />
          {d.adminLogins.length === 0 ? (
            <AdminEmpty title="Aucune connexion enregistrée" />
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {d.adminLogins.map((l, i) => (
                <li key={`${l.at}-${String(i)}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="truncate text-[var(--admin-fg)]">{l.email ?? l.fullName ?? 'Inconnu'}</span>
                  <span className="shrink-0 text-xs text-[var(--admin-muted)]">{formatAdminDate(l.at)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="admin-card p-5">
          <SectionHeader title="Actions sensibles" hint="Validations, suspensions, ajustements, remboursements…" />
          {d.sensitiveActions.length === 0 ? (
            <AdminEmpty title="Aucune action sensible sur la période" />
          ) : (
            <ul className="divide-y divide-[var(--admin-border)]">
              {d.sensitiveActions.map((l, i) => (
                <li key={`${l.at}-${String(i)}`} className="py-2.5">
                  <p className="text-sm font-medium text-[var(--admin-fg)]">{actionLabel(l.action)}</p>
                  <p className="text-xs text-[var(--admin-muted)]">
                    {l.email ?? l.fullName ?? 'Système'} · {formatAdminDate(l.at)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
