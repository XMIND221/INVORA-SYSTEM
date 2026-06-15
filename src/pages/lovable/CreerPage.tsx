import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, Calendar, MapPin, Tag, AlignLeft } from 'lucide-react';
import { LOVABLE_ROUTES, STUDIO_STEPS } from '@/lib/constants';
import { applyStudioDefaults, defaultVisibilityForUniverse } from '@/lib/studio-defaults';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { StudioStepper } from '@/components/lovable/StudioStepper';
import { StudioPhotoPicker } from '@/components/lovable/studio/StudioPhotoPicker';
import { StudioTypeSelector } from '@/components/lovable/studio/StudioTypeSelector';
import { StudioPublicationSummary } from '@/components/lovable/studio/StudioPublicationSummary';
import {
  PUBLICATION_BLOCKER_LABELS,
  STUDIO_STEP_COPY,
  STUDIO_TYPE_AUTO_VISIBILITY,
} from '@/integration/lovable/product-copy';
import { VOCAB } from '@/integration/lovable/product-vocabulary';
import { validatePublication } from '@/features/engines/publication.engine';
import {
  normalizeStartsAtForDb,
  publishStudioExperience,
} from '@/features/studio/publish-studio-experience';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useEventStore } from '@/store/event.store';
import {
  LoadingButton,
  NetworkErrorState,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';
import type { EventUniverse } from '@/types/event';

function publishToastMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const msg = String((error as { message: string }).message);
    if (msg) return msg;
  }
  if (error instanceof Error && error.message) return error.message;
  return 'Publication impossible';
}

export default function CreerPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { draft, studioStep, patchDraft, setStudioStep, resetStudio, setActiveEvent } =
    useEventStore();
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | undefined>(
    draft.coverUrl?.startsWith('blob:') || draft.coverUrl?.startsWith('http')
      ? draft.coverUrl
      : undefined,
  );

  const stepMeta = STUDIO_STEP_COPY[studioStep - 1] ?? STUDIO_STEP_COPY[0];
  const title = draft.title ?? '';
  const dateLabel = draft.dateLabel ?? '';
  const location = draft.location ?? '';

  useEffect(() => {
    const u = searchParams.get('univers');
    if (u === 'inviter' || u === 'vendre') {
      patchDraft({
        universe: u,
        visibility: defaultVisibilityForUniverse(u),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- préremplissage URL une fois
  }, []);

  useEffect(() => {
    if (studioStep < 1 || studioStep > STUDIO_STEPS) {
      setStudioStep(1);
    }
    setPublishing(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init écran Créer
  }, []);

  const draftForPublish = applyStudioDefaults(draft);
  const startsAtForDb = normalizeStartsAtForDb(draftForPublish.startsAt, draftForPublish.dateLabel);

  const publishCheck = validatePublication({
    title: draftForPublish.title,
    universe: draftForPublish.universe,
    visibility: draftForPublish.visibility,
    startsAt: startsAtForDb,
  });

  const goNext = () => {
    if (studioStep < STUDIO_STEPS) setStudioStep(studioStep + 1);
  };
  const goBack = () => {
    if (studioStep > 1) setStudioStep(studioStep - 1);
  };

  const handleTypeChange = (universe: EventUniverse) => {
    patchDraft({
      universe,
      visibility: defaultVisibilityForUniverse(universe),
    });
  };

  const handlePhotoPick = (file: File, previewUrl: string) => {
    if (coverPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setCoverFile(file);
    setCoverPreviewUrl(previewUrl);
    patchDraft({ coverUrl: previewUrl });
  };

  const handlePhotoClear = () => {
    if (coverPreviewUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewUrl);
    }
    setCoverFile(null);
    setCoverPreviewUrl(undefined);
    patchDraft({ coverUrl: undefined });
  };

  const handlePublishClick = async () => {
    console.log('[PUBLISH] CLICK');

    if (!user?.id) {
      toast.error('Connectez-vous pour publier une expérience.');
      navigate(`${LOVABLE_ROUTES.auth}?redirect=${encodeURIComponent(LOVABLE_ROUTES.creer)}`);
      return;
    }

    if (publishing) {
      toast.error('Publication déjà en cours');
      return;
    }

    if (!publishCheck.canPublish) {
      const labels = publishCheck.blockers.map((b) => PUBLICATION_BLOCKER_LABELS[b] ?? b);
      const msg = labels.join(' · ') || 'Complétez les champs requis.';
      toast.error(msg);
      setPublishError(msg);
      return;
    }

    setPublishing(true);
    setPublishError(null);

    try {
      const { event, destination } = await publishStudioExperience({
        organizerId: user.id,
        draft: draftForPublish,
        coverFile,
      });

      await queryClient.invalidateQueries({ queryKey: ['organizer-events', user.id] });
      await queryClient.refetchQueries({ queryKey: ['organizer-events', user.id] });

      if (coverPreviewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreviewUrl);
      }
      setCoverFile(null);
      setCoverPreviewUrl(undefined);

      setActiveEvent(event);
      toast.success('Expérience publiée');
      navigate(destination, { replace: true });
      resetStudio();
    } catch (error: unknown) {
      console.error('[PUBLISH ERROR]', error);
      const message = publishToastMessage(error);
      setPublishError(message);
      toast.error(message);
    } finally {
      setPublishing(false);
    }
  };

  const step2Valid = !!draft.universe;

  if (authLoading) {
    return (
      <div className="pb-4">
        <RoleContextBar location={`Créer · ${VOCAB.experience}`} />
        <LoadingButton>Chargement…</LoadingButton>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="pb-4">
        <RoleContextBar location={`Créer · ${VOCAB.experience}`} />
        <PermissionDeniedState
          description="Connectez-vous pour créer une expérience."
          actionLabel="Se connecter"
          actionTo={`${LOVABLE_ROUTES.auth}?redirect=${encodeURIComponent(LOVABLE_ROUTES.creer)}`}
        />
      </div>
    );
  }

  return (
    <div className="pb-28">
      <RoleContextBar location={`Créer · ${VOCAB.experience}`} />
      <div className="px-6 max-w-lg mx-auto">
        <PageHeader
          eyebrow={`Studio · ${stepMeta.eyebrow}`}
          title={
            <>
              {stepMeta.title.split(' ')[0]}
              <br />
              <span className="font-serif italic">
                {stepMeta.title.includes(' ')
                  ? stepMeta.title.split(' ').slice(1).join(' ')
                  : ''}
              </span>
            </>
          }
          description={stepMeta.hint}
        />

        <StudioStepper current={studioStep} />

        {publishError ? (
          <div className="mb-4">
            <NetworkErrorState message={publishError} onRetry={() => void handlePublishClick()} />
          </div>
        ) : null}

        {studioStep === 1 && (
          <>
            <StudioPhotoPicker
              previewUrl={coverPreviewUrl}
              onPick={handlePhotoPick}
              onClear={handlePhotoClear}
            />
            <div className="space-y-2 mb-4">
              <StudioField icon={<Tag className="size-4" />} label="Nom de l’expérience">
                <input
                  value={title}
                  onChange={(e) => patchDraft({ title: e.target.value })}
                  className="w-full bg-transparent text-base font-medium outline-none min-h-[44px]"
                  placeholder="ex. Gala Obsidian"
                  autoComplete="off"
                />
              </StudioField>
              <StudioField icon={<Calendar className="size-4" />} label="Date">
                <input
                  value={dateLabel}
                  onChange={(e) => patchDraft({ dateLabel: e.target.value })}
                  className="w-full bg-transparent text-base font-medium outline-none min-h-[44px]"
                  placeholder="ex. 24 déc. 2026"
                />
              </StudioField>
              <StudioField icon={<MapPin className="size-4" />} label="Lieu">
                <input
                  value={location}
                  onChange={(e) => patchDraft({ location: e.target.value })}
                  className="w-full bg-transparent text-base font-medium outline-none min-h-[44px]"
                  placeholder="Ville, pays"
                />
              </StudioField>
              <StudioField icon={<AlignLeft className="size-4" />} label="Description">
                <textarea
                  value={draft.description ?? ''}
                  onChange={(e) => patchDraft({ description: e.target.value })}
                  rows={3}
                  className="w-full bg-transparent text-sm outline-none resize-none"
                  placeholder="En quelques lignes (optionnel)…"
                />
              </StudioField>
            </div>
          </>
        )}

        {studioStep === 2 && (
          <div className="space-y-4 mb-6">
            <StudioTypeSelector value={draft.universe} onChange={handleTypeChange} />
            {draft.universe ? (
              <p className="text-xs text-muted-foreground px-1">
                {STUDIO_TYPE_AUTO_VISIBILITY[draft.universe]}
              </p>
            ) : null}
          </div>
        )}

        {studioStep === 3 && (
          <div className="mb-6">
            <StudioPublicationSummary draft={draftForPublish} coverPreviewUrl={coverPreviewUrl} />
            {!publishCheck.canPublish && (
              <ul className="mt-4 space-y-1 text-xs text-destructive">
                {publishCheck.blockers.map((b) => (
                  <li key={b}>{PUBLICATION_BLOCKER_LABELS[b] ?? b}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-0 right-0 z-40 px-6 pointer-events-none">
          <div className="max-w-lg mx-auto flex gap-2 pointer-events-auto bg-background/95 backdrop-blur-sm py-2 rounded-2xl border border-border/60 shadow-lg">
            {studioStep > 1 ? (
              <button
                type="button"
                onClick={goBack}
                disabled={publishing}
                className="flex-1 min-h-[48px] py-4 border border-border rounded-2xl text-sm text-muted-foreground touch-manipulation"
              >
                Retour
              </button>
            ) : (
              <Link
                to={LOVABLE_ROUTES.accueil}
                className="flex-1 min-h-[48px] py-4 border border-border rounded-2xl text-sm text-center text-muted-foreground flex items-center justify-center touch-manipulation"
              >
                Annuler
              </Link>
            )}
            {studioStep < STUDIO_STEPS ? (
              <button
                type="button"
                onClick={goNext}
                disabled={
                  publishing || (studioStep === 1 && !title.trim()) || (studioStep === 2 && !step2Valid)
                }
                className="flex-[2] min-h-[48px] py-4 bg-primary text-primary-foreground rounded-2xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-40 touch-manipulation"
              >
                Continuer
                <ArrowRight className="size-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={publishing || !publishCheck.canPublish}
                onClick={handlePublishClick}
                className="flex-[2] min-h-[48px] py-4 bg-primary text-primary-foreground rounded-2xl text-sm font-medium disabled:opacity-40 touch-manipulation"
              >
                {publishing ? 'Publication…' : 'Publier l’expérience'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudioField({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex items-start gap-4 p-4 bg-surface border border-border rounded-xl touch-manipulation">
      <span className="text-muted-foreground mt-2">{icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">
          {label}
        </div>
        {children}
      </div>
    </label>
  );
}
