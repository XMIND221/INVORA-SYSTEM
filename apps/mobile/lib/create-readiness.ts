import { isVendreUniverse } from '@/lib/business-universe';
import type { CreateFlowStepKey } from '@/lib/create-steps';
import {
  validateCategoryStep,
  validateEssentielStep,
  validateGestionStep,
  validateParticipantsStep,
} from '@/lib/experience-validation';
import type { ExperienceCreateDraft } from '@/types/experience-create';

export type CreateChecklistItem = {
  id: string;
  label: string;
  done: boolean;
  step: CreateFlowStepKey;
};

export type CreateReadiness = {
  score: number;
  label: string;
  checklist: CreateChecklistItem[];
  nextItem: CreateChecklistItem | null;
  suggestedCta: string;
};

function pct(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((done / total) * 100);
}

export function computeCreateReadiness(
  draft: ExperienceCreateDraft,
  express = false,
): CreateReadiness {
  const isVendre = isVendreUniverse(draft.universe);
  const categoryDone = validateCategoryStep(draft).length === 0;
  const gestionDone = validateGestionStep(draft).length === 0;
  const essentielErrors = validateEssentielStep(draft, express);
  const infoDone = !essentielErrors.some((e) => e.includes('nom') || e.includes('date') || e.includes('heure'));
  const locationDone =
    draft.locationPending ||
    express ||
    !essentielErrors.some((e) => e.includes('lieu') || e.includes('carte') || e.includes('adresse'));
  const photoDone = !!draft.coverUri || draft.photoSkipped;
  const accessDone = validateParticipantsStep(draft).length === 0;
  const readyPublish = categoryDone && gestionDone && infoDone && locationDone && photoDone && accessDone;
  const isCollaborative = draft.managementMode === 'collaborative';
  const collaboratorsInvited =
    !isCollaborative || draft.pendingCollaborators.some((c) => c.displayName.trim().length > 0);

  const checklist: CreateChecklistItem[] = [
    {
      id: 'category',
      label: isVendre ? 'Type de billetterie' : 'Modèle & catégorie',
      done: categoryDone,
      step: 'intent',
    },
    {
      id: 'gestion',
      label: 'Mode solo ou équipe',
      done: gestionDone,
      step: 'gestion',
    },
    { id: 'info', label: 'Titre & date', done: infoDone, step: 'essentiel' },
    { id: 'location', label: 'Lieu ou « plus tard »', done: locationDone, step: 'essentiel' },
    {
      id: 'photo',
      label: isVendre ? 'Visuel billetterie' : 'Photo ou visuel catégorie',
      done: photoDone,
      step: 'essentiel',
    },
    {
      id: 'access',
      label: isVendre ? 'Billetterie configurée' : 'Accès configurés',
      done: accessDone,
      step: 'participants',
    },
    ...(isCollaborative
      ? [
          {
            id: 'collaborators',
            label: 'Collaborateurs invités (optionnel)',
            done: collaboratorsInvited,
            step: 'gestion' as CreateFlowStepKey,
          },
        ]
      : []),
    { id: 'publish', label: 'Prêt à publier', done: readyPublish, step: 'publish' },
  ];

  const doneCount = checklist.filter((item) => item.done).length;
  const score = pct(doneCount, checklist.length);
  const nextItem = checklist.find((item) => !item.done) ?? null;

  let label = 'Brouillon';
  if (score >= 100) label = 'Prêt à publier';
  else if (score >= 70) label = 'Presque prêt';
  else if (score >= 40) label = 'En cours';

  const suggestedCta = (() => {
    if (!nextItem) return 'Continuer';
    switch (nextItem.id) {
      case 'category':
        return isVendre ? 'Choisir le type' : 'Choisir un modèle';
      case 'gestion':
        return 'Choisir le mode de gestion';
      case 'access':
        return isVendre ? 'Configurer la billetterie' : 'Configurer les accès';
      case 'publish':
        return isVendre ? 'Publier & activer la vente' : 'Publier les invitations';
      default:
        return `Compléter : ${nextItem.label}`;
    }
  })();

  return { score, label, checklist, nextItem, suggestedCta };
}

export function suggestedCtaForStep(
  step: CreateFlowStepKey,
  draft: ExperienceCreateDraft,
  express = false,
): string {
  const readiness = computeCreateReadiness(draft, express);
  if (!readiness.nextItem) return 'Continuer';
  if (readiness.nextItem.step === step) return readiness.suggestedCta;
  return 'Continuer';
}
