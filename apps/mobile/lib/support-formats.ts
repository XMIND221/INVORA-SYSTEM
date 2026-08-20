import {
  COMMUNICATION_EXPORT_FORMATS,
  type CommunicationExportFormat,
  type CommunicationExportKind,
} from '@/lib/communication-card';

/**
 * @deprecated Alias legacy — une seule Carte Officielle INVORA visible en UI.
 * Les exports dérivés restent internes au moteur de rendu.
 */
export type SupportKind = CommunicationExportKind | LegacySupportKind;

/** Anciens kinds — mappés vers la carte officielle */
export type LegacySupportKind =
  | 'invitation'
  | 'billet'
  | 'badge'
  | 'digital'
  | 'qr'
  | 'post'
  | 'story'
  | 'whatsapp'
  | 'banniere'
  | 'linkedin'
  | 'mediakit';

export type SupportFormat = CommunicationExportFormat & {
  kind: SupportKind;
};

const LEGACY_KIND_MAP: Record<LegacySupportKind, CommunicationExportKind> = {
  invitation: 'official',
  billet: 'official',
  badge: 'official',
  digital: 'official',
  qr: 'official',
  post: 'official',
  story: 'official',
  whatsapp: 'official',
  banniere: 'official',
  linkedin: 'official',
  mediakit: 'official',
};

function toSupportFormat(f: CommunicationExportFormat): SupportFormat {
  return f;
}

export const SUPPORT_FORMATS: SupportFormat[] = COMMUNICATION_EXPORT_FORMATS.map(toSupportFormat);

/** Preview création — carte officielle uniquement */
export const LIVE_PREVIEW_SUPPORTS: SupportKind[] = ['official'];

export function normalizeSupportKind(kind: SupportKind): CommunicationExportKind {
  if (LEGACY_KIND_MAP[kind as LegacySupportKind]) {
    return LEGACY_KIND_MAP[kind as LegacySupportKind];
  }
  if (kind === 'affiche') return 'official';
  return kind as CommunicationExportKind;
}

export function formatForKind(kind: SupportKind): SupportFormat {
  const normalized = normalizeSupportKind(kind);
  const base = COMMUNICATION_EXPORT_FORMATS.find((f) => f.kind === normalized);
  if (base) return toSupportFormat(base);
  return toSupportFormat(COMMUNICATION_EXPORT_FORMATS[0]);
}
