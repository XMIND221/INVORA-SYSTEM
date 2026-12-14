import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AuthIdentifierKind } from '@/services/passwordless-auth.service';

/** signup = le code confirme une inscription : on enchaîne sur « Créez votre mot de passe ». */
export type PendingAuthPurpose = 'login' | 'signup';

/**
 * Email en attente de code. Gardé aussi sur le téléphone pour qu'une personne qui ferme
 * l'application sur l'écran du code puisse le reprendre (le code reste valable 10 minutes).
 */
const STORAGE_KEY = 'invora:pending-auth-code';
const PENDING_MAX_AGE_MS = 10 * 60 * 1000;

let pendingIdentifier = '';
let pendingKind: AuthIdentifierKind = 'email';
let pendingPurpose: PendingAuthPurpose = 'login';

export function setPendingAuthIdentifier(
  kind: AuthIdentifierKind,
  identifier: string,
  purpose: PendingAuthPurpose = 'login',
): void {
  pendingKind = kind;
  pendingPurpose = purpose;
  pendingIdentifier = identifier.trim();
  if (pendingIdentifier) {
    void AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ kind, identifier: pendingIdentifier, purpose, at: Date.now() }),
    ).catch(() => undefined);
  }
}

export function peekPendingAuthIdentifier(): {
  kind: AuthIdentifierKind;
  identifier: string;
  purpose: PendingAuthPurpose;
} {
  return { kind: pendingKind, identifier: pendingIdentifier, purpose: pendingPurpose };
}

/** Recharge l'email en attente gardé sur le téléphone (null s'il n'y en a pas ou s'il a expiré). */
export async function restorePendingAuthIdentifier(): Promise<{
  kind: AuthIdentifierKind;
  identifier: string;
  purpose: PendingAuthPurpose;
} | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw) as {
      kind?: AuthIdentifierKind;
      identifier?: string;
      purpose?: PendingAuthPurpose;
      at?: number;
    };
    if (!saved.identifier || !saved.at || Date.now() - saved.at > PENDING_MAX_AGE_MS) {
      await AsyncStorage.removeItem(STORAGE_KEY);
      return null;
    }
    pendingKind = saved.kind ?? 'email';
    pendingIdentifier = saved.identifier;
    pendingPurpose = saved.purpose === 'signup' ? 'signup' : 'login';
    return { kind: pendingKind, identifier: pendingIdentifier, purpose: pendingPurpose };
  } catch {
    return null;
  }
}

export function consumePendingAuthIdentifier(): { kind: AuthIdentifierKind; identifier: string } {
  const snapshot = { kind: pendingKind, identifier: pendingIdentifier };
  pendingIdentifier = '';
  pendingKind = 'email';
  pendingPurpose = 'login';
  void AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
  return snapshot;
}

/** Abandon volontaire (« Utiliser un autre email ») : on oublie l'email en attente. */
export function clearPendingAuthIdentifier(): void {
  consumePendingAuthIdentifier();
}
