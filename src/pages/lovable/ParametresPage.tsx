import { Link } from 'react-router-dom';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { PageHeader } from '@/components/lovable/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { useAccountExperiences } from '@/hooks/useAccountExperiences';

export default function ParametresPage() {
  const { profile, isAuthenticated } = useAuth();
  const { organizerEvents, partnerCampaigns, rolesByEvent } = useAccountExperiences();

  return (
    <div className="pb-4">
      <RoleContextBar location="Paramètres" />
      <div className="px-6">
        <PageHeader
          eyebrow="Compte INVORA"
          title={
            <>
              Votre
              <br />
              <span className="font-serif italic">profil.</span>
            </>
          }
        />

        <section className="p-4 mb-4 bg-surface border border-border rounded-2xl">
          <p className="eyebrow mb-2">Permissions</p>
          <p className="text-lg font-medium">{profile?.full_name ?? '—'}</p>
          <p className="text-xs text-muted-foreground mt-2">{profile?.email}</p>
          <ul className="mt-3 text-xs text-muted-foreground space-y-1">
            <li>· {organizerEvents.length} expérience(s) organisée(s)</li>
            <li>· {partnerCampaigns.length} collaboration(s) partenaire</li>
            <li>· {rolesByEvent.size} contexte(s) événement enregistré(s)</li>
          </ul>
        </section>

        <section className="p-4 mb-4 bg-surface border border-border rounded-2xl space-y-2">
          <p className="eyebrow">Compte</p>
          <Link
            to={LOVABLE_ROUTES.credits}
            className="block w-full py-3 text-center rounded-xl border border-border text-sm font-medium"
          >
            Crédits INVORA
          </Link>
          <Link
            to={LOVABLE_ROUTES.professionnel}
            className="block w-full py-3 text-center rounded-xl border border-border text-sm font-medium"
          >
            Espace professionnel
          </Link>
          <Link
            to={LOVABLE_ROUTES.auth}
            className="block w-full py-3 text-center rounded-xl bg-primary text-primary-foreground text-sm"
          >
            {isAuthenticated ? 'Gérer la connexion' : 'Connexion / inscription'}
          </Link>
        </section>

        <p className="text-[10px] text-muted-foreground text-center mt-6 uppercase tracking-[0.2em]">
          INVORA · Phase 12B
        </p>
      </div>
    </div>
  );
}
