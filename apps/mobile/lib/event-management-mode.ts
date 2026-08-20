/** Mode de gestion événement — Solo vs Collaboratif (1 admin unique = créateur). */

import {
  collaboratorRoleDefsForProduct,
  collaboratorRoleLabel,
  collaboratorRoleShortLabel,
  hubModulesForCollaboratorRole,
  type CollaboratorRoleId,
} from '@/lib/invora-role-taxonomy';

export type { CollaboratorRoleId } from '@/lib/invora-role-taxonomy';
export type EventManagementMode = 'solo' | 'collaborative';

export type CollaboratorInviteStatus = 'pending' | 'accepted' | 'declined' | 'suspended';

export type EventCollaboratorDraft = {
  id: string;
  displayName: string;
  phone: string;
  whatsapp: string;
  email: string;
  roleId: CollaboratorRoleId;
};

export type EventCollaborator = EventCollaboratorDraft & {
  status: CollaboratorInviteStatus;
  inviteToken: string;
  inviteLink: string;
  invitedAt: string;
  respondedAt?: string;
  userId?: string | null;
};

export type EventActivityEntry = {
  id: string;
  userName: string;
  action: string;
  actionKey?: string;
  at: string;
};

export type EventOperationsConfig = {
  eventId: string;
  organizerId: string;
  managementMode: EventManagementMode;
  collaborators: EventCollaborator[];
  activity: EventActivityEntry[];
  updatedAt: string;
};

export const COLLABORATOR_ROLE_OPTIONS = collaboratorRoleDefsForProduct().map((r) => ({
  id: r.id,
  label: r.label,
  shortLabel: r.shortLabel,
  description: r.description,
  permissions: [...r.hubModules],
}));

export const COLLABORATOR_STATUS_LABELS: Record<CollaboratorInviteStatus, string> = {
  pending: 'En attente',
  accepted: 'Accepté',
  declined: 'Refusé',
  suspended: 'Suspendu',
};

export { collaboratorRoleLabel, collaboratorRoleShortLabel };

export function permissionsForCollaboratorRole(roleId: CollaboratorRoleId): string[] {
  return [...hubModulesForCollaboratorRole(roleId)];
}

export function newCollaboratorDraftId(): string {
  return `collab_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function isCollaboratorRoleId(value: string): value is CollaboratorRoleId {
  return collaboratorRoleDefsForProduct().some((r) => r.id === value);
}
