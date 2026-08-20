/** @deprecated import from @/lib/access-role-meta */
export { accessRoleMeta, accessVisualForCode } from '@/lib/access-role-meta';
export type { AccessRoleMeta } from '@/lib/access-role-meta';

const STATUS_LABELS: Record<string, string> = {
  created: 'À distribuer',
  pending: 'À distribuer',
  distributed: 'Invitation envoyée',
  sent: 'Invitation envoyée',
  opened: 'Lien ouvert',
  claimed: 'Carte récupérée',
  downloaded: 'Carte téléchargée',
  scanned: 'Présent Jour J',
};

export function guestStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? 'En attente';
}
