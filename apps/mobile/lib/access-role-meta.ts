export type AccessRoleMeta = {
  accent: string;
  soft: string;
  description: string;
  tier?: 'essential' | 'premium' | 'operational';
};

const META: Record<string, AccessRoleMeta> = {
  famille: { accent: '#EC4899', soft: '#EC489918', description: 'Proches & famille proche', tier: 'essential' },
  standard: { accent: '#94A3B8', soft: '#94A3B818', description: 'Invités principaux · accès général', tier: 'essential' },
  vip: { accent: '#D4AF37', soft: '#D4AF3718', description: 'Zones privilégiées · placement prioritaire', tier: 'premium' },
  vvip: { accent: '#F59E0B', soft: '#F59E0B18', description: 'Accès ultra-premium · loges & coulisses', tier: 'premium' },
  sponsor: { accent: '#10B981', soft: '#10B98118', description: 'Partenaires financiers · badge équipe', tier: 'operational' },
  partner: { accent: '#6366F1', soft: '#6366F118', description: 'Partenaires institutionnels · badge équipe', tier: 'operational' },
  artist: { accent: '#A855F7', soft: '#A855F718', description: 'Artistes & intervenants scène', tier: 'premium' },
  press: { accent: '#0EA5E9', soft: '#0EA5E918', description: 'Médias · photographes presse', tier: 'premium' },
  backstage: { accent: '#F97316', soft: '#F9731618', description: 'Coulisses · accès technique scène', tier: 'premium' },
  loge: { accent: '#EAB308', soft: '#EAB30818', description: 'Loges & espaces VIP fermés', tier: 'premium' },
  staff: { accent: '#8B5CF6', soft: '#8B5CF618', description: 'Équipe événement · coordination', tier: 'operational' },
  organization: { accent: '#64748B', soft: '#64748B18', description: 'Comité & organisation centrale', tier: 'operational' },
  security: { accent: '#EF4444', soft: '#EF444418', description: 'Sécurité · contrôle accès terrain', tier: 'operational' },
  scanner: { accent: '#14B8A6', soft: '#14B8A618', description: 'Agents scan QR · entrées', tier: 'operational' },
  reception: { accent: '#06B6D4', soft: '#06B6D418', description: 'Accueil · orientation invités', tier: 'operational' },
  photographer: { accent: '#F472B6', soft: '#F472B618', description: 'Photographe officiel', tier: 'operational' },
  videographer: { accent: '#FB7185', soft: '#FB718518', description: 'Vidéaste · captation', tier: 'operational' },
  technician: { accent: '#78716C', soft: '#78716C18', description: 'Technique son & lumière', tier: 'operational' },
  volunteer: { accent: '#22C55E', soft: '#22C55E18', description: 'Bénévoles · support terrain', tier: 'operational' },
};

const FALLBACK: AccessRoleMeta = {
  accent: '#D4AF37',
  soft: '#D4AF3718',
  description: 'Accès configuré pour votre événement',
  tier: 'essential',
};

export function accessRoleMeta(code: string): AccessRoleMeta {
  return META[code] ?? FALLBACK;
}

/** @deprecated use accessRoleMeta */
export function accessVisualForCode(code: string) {
  const m = accessRoleMeta(code);
  return { accent: m.accent, soft: m.soft, label: code };
}
