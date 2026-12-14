export const SUPPORT_STATUS = {
  open: { label: 'Ouvert', tone: 'warning' as const },
  in_progress: { label: 'En cours', tone: 'info' as const },
  resolved: { label: 'Résolu', tone: 'success' as const },
  closed: { label: 'Fermé', tone: 'neutral' as const },
};

export const SUPPORT_PRIORITY = {
  low: { label: 'Basse', tone: 'neutral' as const },
  normal: { label: 'Normale', tone: 'info' as const },
  high: { label: 'Haute', tone: 'warning' as const },
  urgent: { label: 'Urgente', tone: 'danger' as const },
};

export const SUPPORT_CATEGORIES = [
  { value: 'reclamation', label: 'Réclamation' },
  { value: 'paiement', label: 'Paiement / Bictorys' },
  { value: 'credits', label: 'Crédits' },
  { value: 'compte', label: 'Compte' },
  { value: 'technique', label: 'Technique' },
  { value: 'invitation', label: 'Invitations' },
  { value: 'autre', label: 'Autre' },
] as const;

export type SupportStatusKey = keyof typeof SUPPORT_STATUS;
export type SupportPriorityKey = keyof typeof SUPPORT_PRIORITY;

export function supportStatusLabel(status: string): string {
  return SUPPORT_STATUS[status as SupportStatusKey]?.label ?? status;
}

export function supportPriorityLabel(priority: string): string {
  return SUPPORT_PRIORITY[priority as SupportPriorityKey]?.label ?? priority;
}

export function supportCategoryLabel(category: string): string {
  return SUPPORT_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}

export function relativeTimeFr(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `Il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `Il y a ${days} j`;
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(new Date(iso));
}
