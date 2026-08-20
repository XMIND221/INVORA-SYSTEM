import { Link } from 'react-router-dom';
import { ExternalLink, Lock, Shield } from 'lucide-react';
import { AdminPageHeader, AdminPanel } from '@/components/admin/AdminUi';
import { ADMIN_ROUTES } from '@/lib/constants';
import { useAuth } from '@/hooks/useAuth';
import { useSuperAdminAccess } from '@/hooks/usePlatformAdmin';

export default function AdminSettingsPage() {
  const { profile } = useAuth();
  const { permissions } = useSuperAdminAccess();

  return (
    <div>
      <AdminPageHeader
        title="Paramètres"
        subtitle="Configuration plateforme et sécurité Super Admin"
      />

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
                Paiements PayTech crédits
                <ExternalLink className="size-3.5" />
              </Link>
            </li>
          </ul>
        </AdminPanel>

        <AdminPanel>
          <h2 className="font-medium text-white">Périmètre V1 INVITER</h2>
          <p className="mt-2 text-sm text-zinc-500">
            Marketplace, billetterie VENDRE avancée et multi-super-admin ne sont pas inclus dans
            cette version. Un seul rôle Super Admin pilote la plateforme.
          </p>
        </AdminPanel>
      </div>
    </div>
  );
}
