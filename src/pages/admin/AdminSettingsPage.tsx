import { Link } from 'react-router-dom';
import { ExternalLink, Lock, Shield } from 'lucide-react';
import { AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi';
import { ADMIN_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { useSuperAdminAccess } from '@/hooks/usePlatformAdmin';
import {
  OFFICIAL_CREDIT_TIERS,
  OFFICIAL_SCANNER_SEATS,
  OFFICIAL_VENDRE_PACK,
} from '@/lib/invora-official-tariff';

function formatFcfa(n: number): string {
  return `${n.toLocaleString('fr-FR')} FCFA`;
}

export default function AdminSettingsPage() {
  const { profile } = useAuth();
  const { permissions } = useSuperAdminAccess();

  return (
    <div>
      <AdminPageHeader
        title="Paramètres"
        subtitle="Grille tarifaire officielle et accès opérationnels, en lecture seule."
      />

      <AdminPanel className="mb-6">
        <h2 className="font-medium text-white">Grille tarifaire officielle</h2>
        <p className="mt-1 text-sm text-zinc-500">Lecture seule. Les montants checkout restent calculés côté serveur.</p>

        <p className="admin-eyebrow mt-6 mb-2">Crédits INVITER</p>
        <div className="overflow-hidden rounded-xl border border-white/10">
          {OFFICIAL_CREDIT_TIERS.map((tier) => (
            <div
              key={`${tier.min}-${tier.max ?? 'plus'}`}
              className="flex justify-between border-b border-white/5 px-3 py-2 text-sm last:border-b-0"
            >
              <span className="text-zinc-400">
                {tier.max == null ? `${tier.min}+` : `${tier.min}–${tier.max}`} crédits
              </span>
              <span className="text-zinc-200">{formatFcfa(tier.unitFcfa)} / crédit</span>
            </div>
          ))}
        </div>

        <p className="admin-eyebrow mt-6 mb-2">Sièges scanner</p>
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 px-3 py-3">
            <p className="text-xs text-zinc-500">{OFFICIAL_SCANNER_SEATS.security.label}</p>
            <p className="mt-1 text-white">
              {formatFcfa(OFFICIAL_SCANNER_SEATS.security.fcfa)} · {OFFICIAL_SCANNER_SEATS.security.credits}{' '}
              crédit
            </p>
          </div>
          <div className="rounded-xl border border-white/10 px-3 py-3">
            <p className="text-xs text-zinc-500">{OFFICIAL_SCANNER_SEATS.falcon.label}</p>
            <p className="mt-1 text-white">
              {formatFcfa(OFFICIAL_SCANNER_SEATS.falcon.fcfa)} · {OFFICIAL_SCANNER_SEATS.falcon.credits}{' '}
              crédit
            </p>
          </div>
        </div>

        <p className="admin-eyebrow mt-6 mb-2">Établissement / VENDRE</p>
        <p className="text-sm text-zinc-300">
          Présence {formatFcfa(OFFICIAL_VENDRE_PACK.monthlyFcfa)} · frais visiteur +
          {OFFICIAL_VENDRE_PACK.visitorFeeRate * 100} % · commission établissement{' '}
          {OFFICIAL_VENDRE_PACK.venueCommissionRate * 100} % · le lieu conserve 100 % du billet
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          Pas de commission partenaire sur le billet ({formatFcfa(OFFICIAL_VENDRE_PACK.partnerTicketFcfa)}).
          Parrainage = crédits. Frais Bictorys à la charge d’INVORA, pas du lieu.
        </p>
      </AdminPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <AdminPanel>
          <div className="flex items-start gap-3">
            <Shield className="mt-0.5 size-5 text-violet-400" />
            <div>
              <h2 className="font-medium text-white">Session Super Admin</h2>
              <p className="mt-1 text-sm text-zinc-500">{profile?.email}</p>
              <p className="mt-2 text-xs text-zinc-600">
                Rôle unique V1 — accès total via permission{' '}
                <code className="text-violet-400">admin.global</code>
              </p>
              <p className="mt-2 text-xs text-zinc-600">
                {permissions.length} permission(s) actives
              </p>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel>
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 size-5 text-amber-400" />
            <div>
              <h2 className="font-medium text-white">Sécurité</h2>
              <ul className="mt-2 space-y-1 text-sm text-zinc-500">
                <li>• Espace /admin isolé de l&apos;app organisateur</li>
                <li>• Garde RPC côté serveur (assert_super_admin)</li>
                <li>• Journal d&apos;audit obligatoire</li>
                <li>• OTP — prévu prochainement</li>
              </ul>
            </div>
          </div>
        </AdminPanel>

        <AdminPanel>
          <h2 className="font-medium text-white">Modules liés</h2>
          <ul className="mt-3 space-y-2">
            <li>
              <Link
                to={ADMIN_ROUTES.users}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200"
              >
                Utilisateurs
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
            <li>
              <Link
                to={ADMIN_ROUTES.credits}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200"
              >
                Crédits
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
            <li>
              <Link
                to={ADMIN_ROUTES.payouts}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200"
              >
                Retraits partenaires / organisateurs
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
            <li>
              <Link
                to={ADMIN_ROUTES.payments}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200"
              >
                Paiements Bictorys crédits
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
          </ul>
        </AdminPanel>

        <AdminPanel>
          <h2 className="font-medium text-white">Opérations</h2>
          <p className="mt-2 text-sm text-zinc-500">
            Bictorys reste en mode test jusqu’à sa validation. Aucun réglage de montant ici.
          </p>
          <ul className="mt-3 space-y-2">
            <li>
              <Link
                to={ADMIN_ROUTES.sms}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200"
              >
                Journal SMS
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
            <li>
              <Link
                to={ADMIN_ROUTES.support}
                className="inline-flex items-center gap-2 text-sm text-violet-300 hover:text-violet-200"
              >
                Support
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
          </ul>
        </AdminPanel>
      </div>
    </div>
  );
}
