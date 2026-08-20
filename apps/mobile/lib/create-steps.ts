/** Assistant création — intent → catégorie → gestion → essentiel → photo → accès → publish */
export const CREATE_STEP_ROUTES = {
  intent: '/(tabs)/evenements/create/intent',
  category: '/(tabs)/evenements/create/category',
  photo: '/(tabs)/evenements/create/photo',
  gestion: '/(tabs)/evenements/create/gestion',
  essentiel: '/(tabs)/evenements/create/essentiel',
  participants: '/(tabs)/evenements/create/participants',
  publish: '/(tabs)/evenements/create/publish',
  /** @deprecated redirects */
  universe: '/(tabs)/evenements/create/intent',
  card: '/(tabs)/evenements/create/photo',
  info: '/(tabs)/evenements/create/essentiel',
  location: '/(tabs)/evenements/create/essentiel',
  variant: '/(tabs)/evenements/create/photo',
  preview: '/(tabs)/evenements/create/publish',
} as const;

export type CreateStepKey = keyof typeof CREATE_STEP_ROUTES;
export type CreateStepRoute = (typeof CREATE_STEP_ROUTES)[CreateStepKey];

export type CreateFlowStepKey = 'intent' | 'gestion' | 'essentiel' | 'participants' | 'publish';

export const CREATE_FLOW_STEPS = [
  { step: 1, key: 'intent' as const, label: 'Univers' },
  { step: 2, key: 'gestion' as const, label: 'Gestion' },
  { step: 3, key: 'essentiel' as const, label: 'Événement' },
  { step: 4, key: 'participants' as const, label: 'Accès' },
  { step: 5, key: 'publish' as const, label: 'Aperçu' },
] as const;

const LEGACY_FLOW_MAP: Partial<Record<CreateStepKey, CreateFlowStepKey>> = {
  universe: 'intent',
  category: 'intent',
  info: 'essentiel',
  location: 'essentiel',
  photo: 'essentiel',
  card: 'essentiel',
  variant: 'essentiel',
  preview: 'publish',
};

/** @deprecated use CREATE_FLOW_STEPS */
export const CREATE_STEPS = CREATE_FLOW_STEPS;
/** @deprecated use CREATE_FLOW_STEPS */
export const EXPRESS_CREATE_STEPS = CREATE_FLOW_STEPS;

export function resolveCreateFlowStep(key: CreateStepKey): CreateFlowStepKey {
  const legacy = LEGACY_FLOW_MAP[key];
  if (legacy) return legacy;
  if (CREATE_FLOW_STEPS.some((s) => s.key === key)) return key as CreateFlowStepKey;
  return 'intent';
}

export function activeCreateSteps(_express?: boolean) {
  return CREATE_FLOW_STEPS;
}

export function createStepRoute(key: CreateStepKey): CreateStepRoute {
  return CREATE_STEP_ROUTES[key];
}

export function createFlowStepRoute(key: CreateFlowStepKey): CreateStepRoute {
  return CREATE_STEP_ROUTES[key];
}

export function createStepNumber(key: CreateStepKey, _express?: boolean): number {
  const flowKey = resolveCreateFlowStep(key);
  return CREATE_FLOW_STEPS.find((s) => s.key === flowKey)?.step ?? 1;
}

export function createStepTotal(_express?: boolean): number {
  return CREATE_FLOW_STEPS.length;
}

export function nextCreateStep(key: CreateStepKey, _express = false): CreateStepRoute | null {
  const flowKey = resolveCreateFlowStep(key);
  const idx = CREATE_FLOW_STEPS.findIndex((s) => s.key === flowKey);
  if (idx < 0 || idx >= CREATE_FLOW_STEPS.length - 1) return null;
  return CREATE_STEP_ROUTES[CREATE_FLOW_STEPS[idx + 1]!.key];
}

export function prevCreateStep(key: CreateStepKey): CreateStepRoute | null {
  const flowKey = resolveCreateFlowStep(key);
  const idx = CREATE_FLOW_STEPS.findIndex((s) => s.key === flowKey);
  if (idx <= 0) return null;
  return CREATE_STEP_ROUTES[CREATE_FLOW_STEPS[idx - 1]!.key];
}

export function canNavigateToFlowStep(
  target: CreateFlowStepKey,
  current: CreateFlowStepKey,
): boolean {
  const targetIdx = CREATE_FLOW_STEPS.findIndex((s) => s.key === target);
  const currentIdx = CREATE_FLOW_STEPS.findIndex((s) => s.key === current);
  return targetIdx >= 0 && targetIdx <= currentIdx;
}
