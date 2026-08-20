import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { PageHeader } from '@/components/lovable/PageHeader';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { professionalService } from '@/services/professional.service';
import { uploadStudioCover } from '@/components/lovable/studio/studio-cover-upload';
import { useAuth } from '@/hooks/useAuth';
import type { OrganizerEventRecord } from '@/hooks/useOrganizerEvent';
import type { VenueChecklist } from '@/types/professional';

const CHECKLIST_LABEL: Record<keyof VenueChecklist, string> = {
  title: 'Nom de l\'établissement',
  description: 'Description',
  address: 'Adresse',
  coverImage: 'Photo de couverture',
  contactPhone: 'Téléphone de contact public',
  contactEmail: 'Email de contact public',
  applicationApproved: 'Dossier professionnel validé',
  isPublishable: 'Prêt à publier',
};

export default function ProfessionalVenuePage() {
  return (
    <OrganizerEventShell location="Établissement">
      {({ eventId, event }) => <VenueContent eventId={eventId} event={event} />}
    </OrganizerEventShell>
  );
}

function VenueContent({ eventId, event }: { eventId: string; event: OrganizerEventRecord }) {
  const { user } = useAuth();
  const [checklist, setChecklist] = useState<VenueChecklist | null>(null);
  const [title, setTitle] = useState(event.title);
  const [description, setDescription] = useState(event.description ?? '');
  const [address, setAddress] = useState(event.location ?? '');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isPublished = event.visibility === 'public' && event.status === 'published';

  const refresh = () => void professionalService.venueChecklist(eventId).then(setChecklist);

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const handleSaveBasics = async () => {
    if (!user) return;
    setError(null);
    setBusy(true);
    try {
      let coverUrl: string | undefined;
      if (coverFile) {
        coverUrl = (await uploadStudioCover(user.id, coverFile)) ?? undefined;
      }
      await professionalService.updateVenueBasics(eventId, {
        title: title !== event.title ? title : undefined,
        description: description !== (event.description ?? '') ? description : undefined,
        locationAddress: address !== (event.location ?? '') ? address : undefined,
        coverUrl,
      });
      refresh();
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveContact = async () => {
    setError(null);
    setBusy(true);
    try {
      await professionalService.updateVenueProfile(eventId, {
        contactPhone: contactPhone || undefined,
        contactEmail: contactEmail || undefined,
      });
      refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishToggle = async () => {
    setError(null);
    setBusy(true);
    try {
      if (isPublished) {
        await professionalService.unpublishVenue(eventId);
      } else {
        await professionalService.publishVenue(eventId);
      }
      refresh();
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pb-4">
      <RoleContextBar location="Établissement" />
      <div className="px-6">
        <Link
          to={LOVABLE_ROUTES.professionnel}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          Espace professionnel
        </Link>

        <PageHeader
          eyebrow={isPublished ? 'Publié' : 'Brouillon'}
          title={
            <>
              Gérer mon
              <br />
              <span className="font-serif italic">établissement.</span>
            </>
          }
          description={event.title}
        />

        <div className="p-4 mb-4 rounded-xl bg-surface border border-border">
          <p className="eyebrow mb-3">Profil incomplet — checklist</p>
          <ul className="space-y-2">
            {checklist &&
              (Object.keys(CHECKLIST_LABEL) as (keyof VenueChecklist)[])
                .filter((k) => k !== 'isPublishable')
                .map((k) => (
                  <li key={k} className="flex items-center gap-2 text-sm">
                    {checklist[k] ? (
                      <Check className="size-4 text-green-600" />
                    ) : (
                      <X className="size-4 text-muted-foreground" />
                    )}
                    <span className={checklist[k] ? '' : 'text-muted-foreground'}>{CHECKLIST_LABEL[k]}</span>
                  </li>
                ))}
          </ul>
        </div>

        <div className="p-4 mb-4 rounded-xl bg-surface border border-border space-y-3">
          <p className="eyebrow">Informations principales</p>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Nom affiché aux visiteurs"
            className="w-full p-3 bg-background border border-border rounded-lg text-sm"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
            className="w-full p-3 bg-background border border-border rounded-lg text-sm"
          />
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Adresse"
            className="w-full p-3 bg-background border border-border rounded-lg text-sm"
          />
          <div>
            <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1 block">
              Nouvelle photo de couverture (optionnel)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              className="w-full text-xs"
            />
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSaveBasics()}
            className="w-full py-2.5 rounded-xl border border-border text-sm"
          >
            Enregistrer
          </button>
        </div>

        <div className="p-4 mb-4 rounded-xl bg-surface border border-border space-y-3">
          <p className="eyebrow">Contact public</p>
          <input
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="Téléphone visible des visiteurs"
            className="w-full p-3 bg-background border border-border rounded-lg text-sm"
          />
          <input
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Email visible des visiteurs"
            className="w-full p-3 bg-background border border-border rounded-lg text-sm"
          />
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSaveContact()}
            className="w-full py-2.5 rounded-xl border border-border text-sm"
          >
            Enregistrer
          </button>
        </div>

        {error && <p className="text-xs text-destructive mb-3">{error}</p>}

        <div className="flex gap-2 mb-6">
          <a
            href={`/billetterie/${eventId}`}
            target="_blank"
            rel="noreferrer"
            className="flex-1 py-3 text-center rounded-xl border border-border text-sm"
          >
            Prévisualiser
          </a>
          <button
            type="button"
            disabled={busy || (!isPublished && !checklist?.isPublishable)}
            onClick={() => void handlePublishToggle()}
            className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-sm disabled:opacity-40"
          >
            {isPublished ? 'Dépublier' : 'Publier'}
          </button>
        </div>
      </div>
    </div>
  );
}
