import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { PageHeader } from '@/components/lovable/PageHeader';
import { ProfessionalPlanSummaryCard } from '@/components/lovable/ProfessionalPlanSummaryCard';
import { LoadingPage } from '@/components/lovable/ui-states';
import { LOVABLE_ROUTES, lovableEventHub, lovableProfessionalVenue } from '@/lib/constants';
import { financeService, type OrganizerSalesSummary } from '@/services/finance.service';
import { professionalService } from '@/services/professional.service';
import { getOrganizerEventView } from '@/services/events.service';
import { uploadStudioCover } from '@/components/lovable/studio/studio-cover-upload';
import { useAuth } from '@/hooks/useAuth';
import type { OrganizerEventRecord } from '@/types/organizer-event';
import type { ProfessionalApplication } from '@/types/professional';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional';

const STATUS_LABEL: Record<string, string> = {
  pending: 'Demande en cours de validation',
  approved: 'Compte professionnel validé',
  rejected: 'Demande refusée',
  suspended: 'Compte professionnel suspendu',
};

export default function ProfessionalSpacePage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const location = useLocation();
  const [app, setApp] = useState<ProfessionalApplication | null | undefined>(undefined);
  const [venue, setVenue] = useState<OrganizerEventRecord | null>(null);
  const [salesSummary, setSalesSummary] = useState<OrganizerSalesSummary | null>(null);
  const [creating, setCreating] = useState(false);
  const [venueTitle, setVenueTitle] = useState('');
  const [venueDescription, setVenueDescription] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    void professionalService.myApplication().then(setApp);
  }, [isAuthenticated]);

  useEffect(() => {
    if (!app?.venueEventId) return;
    void getOrganizerEventView(app.venueEventId).then(setVenue);
    void financeService.salesSummary().then(setSalesSummary).catch(() => setSalesSummary(null));
  }, [app?.venueEventId]);

  const handleCreateVenue = async () => {
    if (!app || !user) return;
    setError(null);
    setCreating(true);
    try {
      let coverUrl: string | undefined;
      if (coverFile) {
        coverUrl = (await uploadStudioCover(user.id, coverFile)) ?? undefined;
      }
      const eventId = await professionalService.createVenue({
        title: venueTitle || app.establishmentPublicName || app.establishmentName,
        description: venueDescription || app.description || undefined,
        locationAddress: `${app.address}, ${app.city}, ${app.country}`,
        coverUrl,
      });
      const refreshed = await professionalService.myApplication();
      setApp(refreshed);
      void getOrganizerEventView(eventId).then(setVenue);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="pb-4">
      <RoleContextBar location="Espace professionnel" />
      <div className="px-6">
        <PageHeader
          eyebrow="Établissement · 0 F"
          title={
            <>
              Espace
              <br />
              <span className="font-serif italic">professionnel.</span>
            </>
          }
        />

        {authLoading && <LoadingPage label="Chargement…" />}

        {!authLoading && !isAuthenticated && (
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <p className="text-sm">
              Musée, galerie, parc, site touristique… Rejoignez INVORA en tant qu'établissement
              professionnel pour publier votre lieu et vendre vos billets ou pass d'accès.
            </p>
            <p className="text-xs text-muted-foreground">
              Inscription 0 F · profil 0 F · présence gratuite. INVORA se rémunère sur les
              transactions. Connectez-vous pour commencer.
            </p>
            <Link
              to={`${LOVABLE_ROUTES.auth}?redirect=${encodeURIComponent(location.pathname)}`}
              className="block w-full py-3 text-center rounded-xl bg-primary text-primary-foreground text-sm"
            >
              Connexion / inscription
            </Link>
          </div>
        )}

        {isAuthenticated && app === undefined && <p className="text-sm text-muted-foreground">Chargement…</p>}

        {isAuthenticated && app === null && (
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <p className="text-sm">
              Musée, galerie, parc, site touristique… Rejoignez INVORA en tant qu'établissement
              professionnel pour publier votre lieu et vendre vos billets ou pass d'accès.
            </p>
            <p className="text-xs text-muted-foreground">
              Inscription 0 F · profil 0 F · présence gratuite. INVORA se rémunère sur les
              transactions.
            </p>
            <Link
              to={LOVABLE_ROUTES.professionnelDemande}
              className="block w-full py-3 text-center rounded-xl bg-primary text-primary-foreground text-sm"
            >
              Devenir partenaire professionnel
            </Link>
          </div>
        )}

        {app && app.status === 'pending' && (
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-2">
            <p className="eyebrow">{STATUS_LABEL.pending}</p>
            <p className="text-sm text-muted-foreground">
              Votre demande pour <span className="text-foreground font-medium">{app.establishmentName}</span> est
              en cours d'examen par l'équipe INVORA. Vous serez notifié dès qu'une décision sera prise.
            </p>
            <div className="text-xs text-muted-foreground mt-3 space-y-1">
              <p>{ESTABLISHMENT_TYPE_LABEL[app.establishmentType]}</p>
              <p>{app.address}, {app.city}, {app.country}</p>
              <p>{app.phone} · {app.email}</p>
            </div>
          </div>
        )}

        {app && app.status === 'rejected' && (
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <p className="eyebrow">{STATUS_LABEL.rejected}</p>
            {app.rejectionReason && (
              <p className="text-sm text-muted-foreground">Motif : {app.rejectionReason}</p>
            )}
            <Link
              to={LOVABLE_ROUTES.professionnelDemande}
              className="block w-full py-3 text-center rounded-xl bg-primary text-primary-foreground text-sm"
            >
              Modifier et renvoyer ma demande
            </Link>
          </div>
        )}

        {app && app.status === 'suspended' && (
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-2">
            <p className="eyebrow">{STATUS_LABEL.suspended}</p>
            <p className="text-sm text-muted-foreground">
              Votre compte professionnel a été suspendu par l'équipe INVORA. Votre lieu n'est plus
              visible des visiteurs. Contactez le support pour plus d'informations.
            </p>
          </div>
        )}

        {app && app.status === 'approved' && !app.venueEventId && (
          <div className="p-5 rounded-2xl bg-surface border border-border space-y-3">
            <p className="eyebrow">Dossier validé</p>
            <p className="text-sm text-muted-foreground">
              Créez le profil de votre établissement — il restera en brouillon tant que vous ne
              l'aurez pas publié.
            </p>
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1 block">
                Nom affiché aux visiteurs
              </label>
              <input
                value={venueTitle}
                onChange={(e) => setVenueTitle(e.target.value)}
                placeholder={app.establishmentPublicName || app.establishmentName}
                className="w-full p-3 bg-background border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1 block">
                Description
              </label>
              <textarea
                value={venueDescription}
                onChange={(e) => setVenueDescription(e.target.value)}
                placeholder={app.description ?? ''}
                rows={3}
                className="w-full p-3 bg-background border border-border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1 block">
                Photo de couverture
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs"
              />
            </div>
            {error && <p className="text-xs text-destructive">{error}</p>}
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleCreateVenue()}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm disabled:opacity-40"
            >
              {creating ? 'Création…' : 'Créer mon profil établissement'}
            </button>
          </div>
        )}

        {app && app.status === 'approved' && app.venueEventId && venue && (
          <>
            <div className="p-5 rounded-2xl bg-surface border border-border mb-4">
              <p className="text-2xl font-serif italic">Bonjour, {app.respFirstName}.</p>
              <p className="text-sm text-muted-foreground mt-1">{venue.title}</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-2">
                {venue.visibility === 'public' && venue.status === 'published' ? 'Publié' : 'Brouillon'}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <Link
                to={lovableProfessionalVenue(venue.id)}
                className="p-4 rounded-xl border border-border text-sm text-center"
              >
                Gérer l'établissement
              </Link>
              <Link
                to={`${lovableEventHub(venue.id)}/vendre/billets`}
                className="p-4 rounded-xl border border-border text-sm text-center"
              >
                Billets & pass
              </Link>
              <Link
                to={`${lovableEventHub(venue.id)}/scanner`}
                className="p-4 rounded-xl border border-border text-sm text-center"
              >
                Scanner
              </Link>
              <Link
                to={LOVABLE_ROUTES.finance}
                className="p-4 rounded-xl border border-border text-sm text-center"
              >
                Finance & retraits
              </Link>
            </div>

            {salesSummary && (
              <div className="mb-6">
                <p className="eyebrow mb-3">Ventes (30 derniers jours)</p>
                <ProfessionalPlanSummaryCard summary={salesSummary} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
