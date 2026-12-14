import { INVORA_V1 } from '@/lib/invora-v1';

/** Parcours complet — Univers + Accès + Aperçu des cartes choisies */
export const FULL_CREATE_STEPS = [
  'Univers',
  'Catégorie',
  'Événement',
  'Affiche',
  'Accès',
  'Aperçu',
] as const;

/** Parcours V1 INVITER (étape « Gestion » retirée en déc. 2026) — 5e étape = aperçu des accès choisis */
export const V1_CREATE_STEPS = [
  'Catégorie',
  'Événement',
  'Affiche',
  'Accès',
  'Aperçu',
] as const;

export type CreateFlowStepLabel = (typeof FULL_CREATE_STEPS)[number];

export function activeCreateFlowSteps(): readonly string[] {
  return INVORA_V1.inviterOnly ? V1_CREATE_STEPS : FULL_CREATE_STEPS;
}

export function createFlowStepCount(): number {
  return activeCreateFlowSteps().length;
}

/** Numéro d'étape affiché (1-based) pour un écran du parcours V1 ou complet. */
export function createFlowStepNumber(
  screen: 'intent' | 'category' | 'photo' | 'gestion' | 'essentiel' | 'participants' | 'publish',
): number {
  const steps = activeCreateFlowSteps();
  const labelMap: Record<typeof screen, CreateFlowStepLabel> = {
    intent: 'Univers',
    category: 'Catégorie',
    photo: 'Affiche',
    gestion: 'Événement',
    essentiel: 'Événement',
    participants: 'Accès',
    publish: 'Aperçu',
  };
  const label = labelMap[screen];
  const idx = steps.indexOf(label);
  if (idx >= 0) return idx + 1;
  return 1;
}
