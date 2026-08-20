import AsyncStorage from '@react-native-async-storage/async-storage';
import type { InvoraExperienceId } from '@/lib/preferred-invora-space';

const SEEN_PREFIX = 'invora.tutorial.signup.seen:';
const PENDING_KEY = 'invora.tutorial.signup.pending';

/** Fenêtre « nouveau compte » — couvre confirmation email puis première connexion. */
export const SIGNUP_TUTORIAL_NEW_ACCOUNT_MS = 14 * 24 * 60 * 60 * 1000;

export type GuidedTourTargetId =
  | 'tab-accueil'
  | 'tab-explorer'
  | 'tab-wallet'
  | 'tab-evenements'
  | 'tab-invitations'
  | 'tab-compte'
  | 'space-switch'
  | 'accueil-create'
  | 'header-create';

export type GuidedTourStep = {
  id: string;
  title: string;
  body: string;
  space: InvoraExperienceId;
  route: string;
  target: GuidedTourTargetId;
  nextLabel?: string;
  finishAction?: 'create' | 'done';
};

export type TutorialIntroStep = {
  id: string;
  title: string;
  body: string;
  nextLabel?: string;
};

/** Cartes bloquantes — pas de Passer. Ensuite le halo est optionnel. */
export const TUTORIAL_INTRO_STEPS: TutorialIntroStep[] = [
  {
    id: 'intro-roles',
    title: 'Un compte, deux usages',
    body: 'Visiteur et Organisateur. Tu bascules quand tu veux, sans te déconnecter.',
  },
  {
    id: 'intro-visitor',
    title: 'Côté visiteur',
    body: 'Accueil, c’est ta carte. Explorer, les lieux publics — tes invitations privées n’y sont pas. Le QR se montre à l’entrée.',
  },
  {
    id: 'intro-organizer',
    title: 'Côté organisateur',
    body: 'Le bouton + Créer est en haut de tes écrans. Mother Card, invités, code — tu peux passer le guide ensuite.',
    nextLabel: 'Voir l’app',
  },
];

/** Halo sur l’UI réelle — skippable. */
export const GUIDED_TOUR_STEPS: GuidedTourStep[] = [
  {
    id: 'welcome',
    title: 'On commence ici',
    body: 'Accueil, c’est ton point de départ.',
    space: 'organisateur',
    route: '/(tabs)/accueil',
    target: 'tab-accueil',
  },
  {
    id: 'roles',
    title: 'Tes deux rôles',
    body: 'Ce bandeau bascule Organisateur ou Visiteur. Même compte, deux usages.',
    space: 'organisateur',
    route: '/(tabs)/accueil',
    target: 'space-switch',
  },
  {
    id: 'explorer',
    title: 'Explorer les lieux',
    body: 'Les établissements publics sont ici. Tes invitations privées n’apparaissent pas dans Explorer.',
    space: 'visiteur',
    route: '/(tabs)/explorer',
    target: 'tab-explorer',
  },
  {
    id: 'wallet',
    title: 'Tes Pass',
    body: 'Invitations et billets vivent ici. Présente le QR à l’entrée — il reste dans l’app.',
    space: 'visiteur',
    route: '/(tabs)/wallet',
    target: 'tab-wallet',
  },
  {
    id: 'events',
    title: 'Tes Mother Cards',
    body: 'Chaque événement a sa carte. Tu ouvres le hub pour tout piloter.',
    space: 'organisateur',
    route: '/(tabs)/evenements',
    target: 'tab-evenements',
  },
  {
    id: 'invites',
    title: 'Tes invitations',
    body: 'Ici tu envoies les accès WhatsApp. Tes Mother Cards restent dans Événements.',
    space: 'organisateur',
    route: '/(tabs)/invitations',
    target: 'tab-invitations',
  },
  {
    id: 'first-step',
    title: 'Ton premier pas',
    body: 'Le bouton + Créer est toujours en haut. Relance ce guide depuis Profil si besoin.',
    space: 'organisateur',
    route: '/(tabs)/accueil',
    target: 'header-create',
    nextLabel: 'J’ai compris',
    finishAction: 'done',
  },
];

/** @deprecated Utiliser GUIDED_TOUR_STEPS */
export const SIGNUP_TUTORIAL_STEPS = GUIDED_TOUR_STEPS;

export function isNewSignupAccount(createdAt: string | undefined, now = Date.now()): boolean {
  if (!createdAt?.trim()) return false;
  const t = Date.parse(createdAt);
  if (Number.isNaN(t)) return false;
  return now - t >= 0 && now - t <= SIGNUP_TUTORIAL_NEW_ACCOUNT_MS;
}

export function shouldOfferSignupTutorial(input: {
  seen: boolean;
  pending: boolean;
  createdAt?: string;
  now?: number;
}): boolean {
  if (input.seen) return false;
  if (input.pending) return true;
  return isNewSignupAccount(input.createdAt, input.now);
}

export async function markSignupTutorialPending(): Promise<void> {
  await AsyncStorage.setItem(PENDING_KEY, '1');
}

export async function clearSignupTutorialPending(): Promise<void> {
  await AsyncStorage.removeItem(PENDING_KEY);
}

export async function hasSeenSignupTutorial(userId: string): Promise<boolean> {
  const raw = await AsyncStorage.getItem(`${SEEN_PREFIX}${userId}`);
  return raw === '1';
}

export async function markSignupTutorialSeen(userId: string): Promise<void> {
  await AsyncStorage.setItem(`${SEEN_PREFIX}${userId}`, '1');
  await clearSignupTutorialPending();
}

export async function resetSignupTutorial(userId: string): Promise<void> {
  await AsyncStorage.removeItem(`${SEEN_PREFIX}${userId}`);
  await markSignupTutorialPending();
}

export async function shouldShowSignupTutorial(
  userId: string,
  createdAt?: string,
): Promise<boolean> {
  const [seen, pendingRaw] = await Promise.all([
    hasSeenSignupTutorial(userId),
    AsyncStorage.getItem(PENDING_KEY),
  ]);
  return shouldOfferSignupTutorial({
    seen,
    pending: pendingRaw === '1',
    createdAt,
  });
}

type ReplayListener = () => void;
let replayListener: ReplayListener | null = null;

export function subscribeSignupTutorialReplay(listener: ReplayListener): () => void {
  replayListener = listener;
  return () => {
    if (replayListener === listener) replayListener = null;
  };
}

export function requestSignupTutorialReplay(): void {
  replayListener?.();
}
