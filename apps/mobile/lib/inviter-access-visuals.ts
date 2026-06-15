export type InviterAccessVisual = {
  accent: string;
  soft: string;
  label: string;
};

const ACCESS_VISUALS: Record<string, InviterAccessVisual> = {
  famille: { accent: '#EC4899', soft: '#EC489922', label: 'Famille' },
  standard: { accent: '#64748B', soft: '#64748B22', label: 'Standard' },
  vip: { accent: '#D4AF37', soft: '#D4AF3722', label: 'VIP' },
  press: { accent: '#0EA5E9', soft: '#0EA5E922', label: 'Presse' },
  staff: { accent: '#8B5CF6', soft: '#8B5CF622', label: 'Staff' },
  security: { accent: '#EF4444', soft: '#EF444422', label: 'Sécurité' },
};

export function accessVisualForCode(code: string): InviterAccessVisual {
  return ACCESS_VISUALS[code] ?? { accent: '#D4AF37', soft: '#D4AF3722', label: code };
}

const STATUS_LABELS: Record<string, string> = {
  created: 'Créé',
  pending: 'En attente',
  distributed: 'Envoyé',
  sent: 'Envoyé',
  opened: 'Ouvert',
  claimed: 'Confirmé',
  scanned: 'Présent',
};

export function guestStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? 'En attente';
}
