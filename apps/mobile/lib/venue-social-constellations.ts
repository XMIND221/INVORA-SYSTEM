import { formatFcfa } from './format-fcfa';
import { buildVisitorDiscoveryUrl } from './visitor-share-messages';

/** SSOT africa-canvas (Lovable) — ids app inchangés pour le partage natif. */

export type VenueSocialKind = 'single' | 'carousel' | 'story' | 'sequence';
export type VenueSocialPageRole = 'hero' | 'offer' | 'seal';
export type VenueSocialFrame = 'polaroid' | 'screen' | 'billboard';
export type VenueSocialLayout = 'portrait' | 'landscape';

export type VenueSocialNetworkId =
  | 'instagram-post'
  | 'instagram-story'
  | 'facebook-og'
  | 'whatsapp-status'
  | 'tiktok-sequence'
  | 'snapchat-story'
  | 'threads-post'
  | 'x-landscape'
  | 'linkedin-og'
  | 'discord-embed';

export type VenueSocialNetwork = {
  id: VenueSocialNetworkId;
  label: string;
  width: number;
  height: number;
  formatLabel: string;
  chroma: [string, string];
  kind: VenueSocialKind;
  pageRoles: VenueSocialPageRole[];
  frame: VenueSocialFrame;
  ritual: string;
  safeTop: number;
  safeBottom: number;
};

const DEUX: VenueSocialPageRole[] = ['hero', 'offer'];

export const VENUE_SOCIAL_ROLE_LABEL: Record<VenueSocialPageRole, string> = {
  hero: 'Invitation',
  offer: 'Offre',
  seal: 'Sceau',
};

export const VENUE_SOCIAL_NETWORKS: VenueSocialNetwork[] = [
  {
    id: 'instagram-post',
    label: 'Instagram Feed',
    width: 1080,
    height: 1350,
    formatLabel: '4:5',
    chroma: ['#E1306C', '#F77737'],
    kind: 'carousel',
    pageRoles: DEUX,
    frame: 'polaroid',
    ritual: 'Table de montage — invitation et offre',
    safeTop: 0,
    safeBottom: 0,
  },
  {
    id: 'instagram-story',
    label: 'Instagram Story',
    width: 1080,
    height: 1920,
    formatLabel: '9:16',
    chroma: ['#E1306C', '#F77737'],
    kind: 'story',
    pageRoles: DEUX,
    frame: 'screen',
    ritual: 'Vitre de nuit — zones sûres respectées',
    safeTop: 0.14,
    safeBottom: 0.2,
  },
  {
    id: 'facebook-og',
    label: 'Facebook Post',
    width: 1080,
    height: 1350,
    formatLabel: '4:5',
    chroma: ['#1877F2', '#1877F2'],
    kind: 'single',
    pageRoles: ['hero'],
    frame: 'polaroid',
    ritual: 'Affiche unique, encre froide en bordure',
    safeTop: 0,
    safeBottom: 0,
  },
  {
    id: 'whatsapp-status',
    label: 'WhatsApp Statut',
    width: 1080,
    height: 1920,
    formatLabel: '9:16',
    chroma: ['#25D366', '#25D366'],
    kind: 'sequence',
    pageRoles: DEUX,
    frame: 'screen',
    ritual: 'Passage de main en main',
    safeTop: 0.12,
    safeBottom: 0.16,
  },
  {
    id: 'tiktok-sequence',
    label: 'TikTok',
    width: 1080,
    height: 1920,
    formatLabel: '9:16',
    chroma: ['#FE2C55', '#25F4EE'],
    kind: 'sequence',
    pageRoles: DEUX,
    frame: 'screen',
    ritual: 'Cadence rapide, halo double',
    safeTop: 0,
    safeBottom: 0,
  },
  {
    id: 'snapchat-story',
    label: 'Snapchat',
    width: 1080,
    height: 1920,
    formatLabel: '9:16',
    chroma: ['#FFFC00', '#FFFC00'],
    kind: 'sequence',
    pageRoles: DEUX,
    frame: 'screen',
    ritual: 'Éclair jaune, note éphémère',
    safeTop: 0.12,
    safeBottom: 0.18,
  },
  {
    id: 'threads-post',
    label: 'Threads',
    width: 1080,
    height: 1350,
    formatLabel: '4:5',
    chroma: ['#FFF8EE', '#0B0E13'],
    kind: 'single',
    pageRoles: ['hero'],
    frame: 'polaroid',
    ritual: 'Ivoire et noir, papier de presse',
    safeTop: 0,
    safeBottom: 0,
  },
  {
    id: 'x-landscape',
    label: 'X',
    width: 1600,
    height: 900,
    formatLabel: '16:9',
    chroma: ['#E7E9EA', '#E7E9EA'],
    kind: 'single',
    pageRoles: ['hero'],
    frame: 'billboard',
    ritual: 'Bandeau paysage : photo à gauche, copie à droite',
    safeTop: 0,
    safeBottom: 0,
  },
  {
    id: 'linkedin-og',
    label: 'LinkedIn',
    width: 1080,
    height: 1080,
    formatLabel: '1:1',
    chroma: ['#0A66C2', '#0A66C2'],
    kind: 'single',
    pageRoles: ['hero'],
    frame: 'polaroid',
    ritual: 'Carré protocolaire, marge large',
    safeTop: 0,
    safeBottom: 0,
  },
  {
    id: 'discord-embed',
    label: 'Discord',
    width: 1280,
    height: 720,
    formatLabel: '16:9',
    chroma: ['#5865F2', '#5865F2'],
    kind: 'single',
    pageRoles: ['hero'],
    frame: 'billboard',
    ritual: 'Écran de salon, paysage sombre',
    safeTop: 0,
    safeBottom: 0,
  },
];

/** Réseaux du studio établissement — publication uniquement. */
export const VENUE_SOCIAL_STUDIO_NETWORK_IDS = [
  'instagram-post',
  'facebook-og',
  'tiktok-sequence',
  'linkedin-og',
] as const satisfies readonly VenueSocialNetworkId[];

export const VENUE_SOCIAL_STUDIO_LABEL: Record<(typeof VENUE_SOCIAL_STUDIO_NETWORK_IDS)[number], string> = {
  'instagram-post': 'Instagram',
  'facebook-og': 'Facebook',
  'tiktok-sequence': 'TikTok',
  'linkedin-og': 'LinkedIn',
};

export function venueSocialNetworkById(id: string): VenueSocialNetwork {
  return VENUE_SOCIAL_NETWORKS.find((n) => n.id === id) ?? VENUE_SOCIAL_NETWORKS[0]!;
}

export function venueSocialStudioNetworks(): VenueSocialNetwork[] {
  return VENUE_SOCIAL_STUDIO_NETWORK_IDS.map((id) => venueSocialNetworkById(id));
}

export function venueSocialStudioLabel(id: VenueSocialNetworkId): string {
  const overlay: Partial<Record<VenueSocialNetworkId, string>> = VENUE_SOCIAL_STUDIO_LABEL;
  return overlay[id] ?? venueSocialNetworkById(id).label;
}

export function venueSocialAspect(network: VenueSocialNetwork): number {
  return network.width / network.height;
}

export function venueSocialLayout(network: VenueSocialNetwork): VenueSocialLayout {
  return venueSocialAspect(network) > 1.2 ? 'landscape' : 'portrait';
}

export function isVenueSocialMultiPlan(network: VenueSocialNetwork): boolean {
  return network.pageRoles.length > 1;
}

export type VenueSocialAccessLine = {
  name: string;
  priceLabel: string;
};

export type VenueSocialLive = {
  eventId: string;
  title: string;
  place: string | null;
  offerLabel: string | null;
  /** Accès actifs de l'établissement — carte Offre. */
  accessOffers: VenueSocialAccessLine[];
  coverUri: string | null;
  galleryUris: string[];
  /** Modules Metro alignés sur `venueSocialPhotoUris` (couvertures studio). */
  galleryModules?: unknown[];
  discoveryUrl: string;
  discoveryCode: string | null;
  venueLogoUri: string | null;
  contactLine: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  contactWebsite: string | null;
  typeLabel?: string | null;
  startsAt?: string | null;
  timeLabel?: string | null;
  organizer?: string | null;
  kicker?: string | null;
  familyId?: string | null;
};

/** Copie sur la carte — mêmes clés que africa-canvas. */
export type VenueSocialCopy = {
  invitation: string;
  nom: string;
  lieu: string;
  offre: string;
  cta: string;
};

export const VENUE_SOCIAL_FIELD_COLOR: Record<keyof VenueSocialCopy | 'caption', string> = {
  invitation: '#F4C6A8',
  nom: '#FFF8EE',
  lieu: '#7EB8FF',
  offre: '#E6C35C',
  cta: '#E4703A',
  caption: '#C4C4CF',
};

export const DEFAULT_VENUE_SOCIAL_INVITE = 'vous invite à participer';
export const DEFAULT_VENUE_SOCIAL_CTA = 'PARTICIPER';

export function venueGalleryFromProfile(profile: unknown): string[] {
  if (!profile || typeof profile !== 'object') return [];
  const rec = profile as Record<string, unknown>;
  const raw = rec.galleryUrls ?? rec.gallery_urls;
  if (!Array.isArray(raw)) return [];
  return raw.filter((u): u is string => typeof u === 'string' && u.trim().length > 0).map((u) => u.trim());
}

export function formatVenueSocialAccessOffers(
  offers: { name: string; priceFcfa: number; isActive?: boolean }[],
): VenueSocialAccessLine[] {
  return offers
    .filter((o) => o.isActive !== false && o.name.trim())
    .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
    .map((o) => ({
      name: o.name.trim(),
      priceLabel: formatFcfa(o.priceFcfa),
    }));
}

export function venueSocialOffreText(accessOffers: VenueSocialAccessLine[]): string {
  if (accessOffers.length === 0) return '';
  return accessOffers.map((line) => `${line.name} · ${line.priceLabel}`).join('\n');
}

export function buildVenueSocialLive(input: {
  eventId: string;
  slug?: string | null;
  discoveryCode?: string | null;
  title: string;
  city?: string | null;
  address?: string | null;
  coverUri?: string | null;
  galleryUris?: string[];
  galleryModules?: unknown[];
  offerName?: string | null;
  offerPriceFcfa?: number | null;
  accessOffers?: { name: string; priceFcfa: number; isActive?: boolean }[];
  venueLogoUri?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  typeLabel?: string | null;
  startsAt?: string | null;
  timeLabel?: string | null;
  organizer?: string | null;
  kicker?: string | null;
  familyId?: string | null;
  publicUrl?: string | null;
}): VenueSocialLive {
  const title = input.title.trim() || 'Établissement';
  const place =
    [input.address?.trim(), input.city?.trim()].filter(Boolean).join(' · ') || input.city?.trim() || null;
  const accessOffers = formatVenueSocialAccessOffers(input.accessOffers ?? []);
  const offerLabel =
    accessOffers.length > 0
      ? venueSocialOffreText(accessOffers).replace(/\n/g, ' · ')
      : input.offerName?.trim() && typeof input.offerPriceFcfa === 'number' && input.offerPriceFcfa >= 0
        ? `${input.offerName.trim()} · ${formatFcfa(input.offerPriceFcfa)}`
        : input.offerName?.trim() || null;
  const gallery = (input.galleryUris ?? []).filter(Boolean);
  const contactPhone = input.phone?.trim() || null;
  const contactEmail = input.email?.trim() || null;
  const contactWebsite = input.website?.trim() || null;
  const contactParts = [contactPhone, contactEmail, contactWebsite].filter(
    (part): part is string => Boolean(part),
  );
  return {
    eventId: input.eventId,
    title,
    place,
    offerLabel,
    accessOffers,
    coverUri: input.coverUri?.trim() || gallery[0] || null,
    galleryUris: gallery,
    galleryModules: input.galleryModules,
    discoveryUrl:
      input.publicUrl?.trim() ||
      buildVisitorDiscoveryUrl(input.eventId, {
        slug: input.slug,
        discoveryCode: input.discoveryCode,
      }),
    discoveryCode: input.discoveryCode?.trim()
      ? input.discoveryCode.trim().toUpperCase()
      : null,
    venueLogoUri: input.venueLogoUri?.trim() || null,
    contactLine: contactParts.length ? contactParts.join(' · ') : null,
    contactPhone,
    contactEmail,
    contactWebsite,
    typeLabel: input.typeLabel?.trim() || null,
    startsAt: input.startsAt?.trim() || null,
    timeLabel: input.timeLabel?.trim() || null,
    organizer: input.organizer?.trim() || null,
    kicker: input.kicker?.trim() || null,
    familyId: input.familyId?.trim() || null,
  };
}

export function defaultVenueSocialCopy(live: VenueSocialLive): VenueSocialCopy {
  return {
    invitation: live.kicker?.trim() || DEFAULT_VENUE_SOCIAL_INVITE,
    nom: live.title,
    lieu: live.place ?? '',
    offre: venueSocialOffreText(live.accessOffers) || live.offerLabel || '',
    cta: publicUrlLabel(live.discoveryUrl),
  };
}

export function venueSocialPhotoUris(live: VenueSocialLive): string[] {
  const out: string[] = [];
  if (live.coverUri) out.push(live.coverUri);
  for (const uri of live.galleryUris) {
    if (!out.includes(uri)) out.push(uri);
  }
  return out;
}

export type VenueSocialPage = {
  index: number;
  role: VenueSocialPageRole;
  photoUri: string | null;
  photoModule?: unknown;
};

function wrapPhotoIndex(length: number, index: number): number {
  if (length <= 0) return 0;
  return ((index % length) + length) % length;
}

function pickPhoto(photos: string[], index: number): string | null {
  if (photos.length === 0) return null;
  return photos[wrapPhotoIndex(photos.length, index)] ?? null;
}

export function venueSocialPages(
  network: VenueSocialNetwork,
  live: VenueSocialLive,
  coverShift = 0,
): VenueSocialPage[] {
  const photos = venueSocialPhotoUris(live);
  const modules = live.galleryModules ?? [];
  return network.pageRoles.map((role, index) => {
    const photoIndex = photos.length === 0 ? 0 : wrapPhotoIndex(photos.length, index + coverShift);
    return {
      index,
      role,
      photoUri: pickPhoto(photos, index + coverShift),
      photoModule: modules[photoIndex],
    };
  });
}

/** Une image par rôle (Invitation + Offre = 2). Évite les captures dupliquées. */
export function uniqueVenueSocialExportPages(pages: VenueSocialPage[]): VenueSocialPage[] {
  const seen = new Set<VenueSocialPageRole>();
  const out: VenueSocialPage[] = [];
  for (const page of pages) {
    if (seen.has(page.role)) continue;
    seen.add(page.role);
    out.push({ ...page, index: out.length });
  }
  return out;
}

export function venueSocialCaption(live: VenueSocialLive, copy?: VenueSocialCopy): string {
  const c = copy ?? defaultVenueSocialCopy(live);
  const lines = [
    `${c.nom.trim() || live.title}${c.lieu.trim() ? ` — ${c.lieu.trim()}` : ''}`,
    `INVORA ${c.invitation.trim() || DEFAULT_VENUE_SOCIAL_INVITE}.`,
  ];
  if (c.lieu.trim()) lines.push(`📍 ${c.lieu.trim()}`);
  if (c.offre.trim()) {
    for (const line of c.offre.split('\n').map((row) => row.trim()).filter(Boolean)) {
      lines.push(`🎟️ ${line}`);
    }
  }
  if (live.discoveryCode) lines.push(`🆔 ${live.discoveryCode}`);
  lines.push(live.discoveryUrl);
  return lines.join('\n');
}

export function isVenueSocialCaptionSafe(caption: string): boolean {
  return !/claim|secret|token|wallet|invora:\/\/pass|\/ticket\/|\/invite\//i.test(caption);
}

export function venueSocialStageSize(
  network: VenueSocialNetwork,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number; scale: number } {
  const nw = Math.max(1, network.width);
  const nh = Math.max(1, network.height);
  const raw = Math.min(Math.max(0, maxWidth) / nw, Math.max(0, maxHeight) / nh);
  const scale = Number.isFinite(raw) && raw > 0 ? raw : 0.2;
  return {
    scale,
    width: Math.max(1, Math.round(nw * scale)),
    height: Math.max(1, Math.round(nh * scale)),
  };
}

export function venueSocialPageHint(page: VenueSocialPage, total: number): string {
  const role = VENUE_SOCIAL_ROLE_LABEL[page.role];
  return total > 1 ? `${page.index + 1}/${total} · ${role}` : role;
}

export function publicUrlLabel(url: string): string {
  return url.replace(/^https?:\/\//, '');
}
