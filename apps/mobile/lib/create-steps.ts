/** Assistant création — Mother Card (étape finale) */
export const CREATE_STEP_ROUTES = {
  universe: '/(tabs)/evenements/create/universe',
  category: '/(tabs)/evenements/create/category',
  photo: '/(tabs)/evenements/create/photo',
  info: '/(tabs)/evenements/create/info',
  location: '/(tabs)/evenements/create/location',
  participants: '/(tabs)/evenements/create/participants',
  variant: '/(tabs)/evenements/create/variant',
  preview: '/(tabs)/evenements/create/preview',
  publish: '/(tabs)/evenements/create/publish',
} as const;

export type CreateStepKey = keyof typeof CREATE_STEP_ROUTES;
export type CreateStepRoute = (typeof CREATE_STEP_ROUTES)[CreateStepKey];

export const CREATE_STEPS = [
  { step: 1, key: 'universe' as const, label: 'Modèle' },
  { step: 2, key: 'category' as const, label: 'Catégorie' },
  { step: 3, key: 'photo' as const, label: 'Photo' },
  { step: 4, key: 'info' as const, label: 'Infos' },
  { step: 5, key: 'location' as const, label: 'Lieu' },
  { step: 6, key: 'participants' as const, label: 'Participants' },
  { step: 7, key: 'variant' as const, label: 'Style' },
  { step: 8, key: 'preview' as const, label: 'Aperçu' },
  { step: 9, key: 'publish' as const, label: 'Mother Card' },
] as const;

/** Mode Express — 6 étapes · cible < 3 min (inclut choix du style) */
export const EXPRESS_CREATE_STEPS = [
  { step: 1, key: 'universe' as const, label: 'Modèle' },
  { step: 2, key: 'category' as const, label: 'Catégorie' },
  { step: 3, key: 'photo' as const, label: 'Photo' },
  { step: 4, key: 'info' as const, label: 'Infos' },
  { step: 5, key: 'variant' as const, label: 'Style' },
  { step: 6, key: 'publish' as const, label: 'Mother Card' },
] as const;

export function activeCreateSteps(express: boolean) {
  return express ? EXPRESS_CREATE_STEPS : CREATE_STEPS;
}

export function createStepRoute(key: CreateStepKey): CreateStepRoute {
  return CREATE_STEP_ROUTES[key];
}

export function createStepNumber(key: CreateStepKey, express: boolean): number {
  const steps = activeCreateSteps(express);
  return steps.find((s) => s.key === key)?.step ?? 1;
}

export function createStepTotal(express: boolean): number {
  return activeCreateSteps(express).length;
}

export function nextCreateStep(key: CreateStepKey, express = false): CreateStepRoute | null {
  const steps = activeCreateSteps(express);
  const idx = steps.findIndex((s) => s.key === key);
  if (idx < 0 || idx >= steps.length - 1) return null;
  return CREATE_STEP_ROUTES[steps[idx + 1].key];
}
