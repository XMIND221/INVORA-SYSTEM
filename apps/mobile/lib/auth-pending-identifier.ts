import type { AuthIdentifierKind } from '@/services/passwordless-auth.service';

let pendingIdentifier = '';
let pendingKind: AuthIdentifierKind = 'email';

export function setPendingAuthIdentifier(kind: AuthIdentifierKind, identifier: string): void {
  pendingKind = kind;
  pendingIdentifier = identifier.trim();
}

export function peekPendingAuthIdentifier(): { kind: AuthIdentifierKind; identifier: string } {
  return { kind: pendingKind, identifier: pendingIdentifier };
}

export function consumePendingAuthIdentifier(): { kind: AuthIdentifierKind; identifier: string } {
  const snapshot = { kind: pendingKind, identifier: pendingIdentifier };
  pendingIdentifier = '';
  pendingKind = 'email';
  return snapshot;
}
