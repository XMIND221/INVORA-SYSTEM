import type { GraphicSystemId } from '@/lib/design-graphic-systems';
import type { SupportKind } from '@/lib/support-formats';

/**
 * Composition unique par support × système graphique.
 * Jamais de recolorisation : chaque entrée définit structure, zones, formes.
 */
export type QrZone =
  | 'none'
  | 'bottom-center'
  | 'bottom-right'
  | 'right-stub'
  | 'top-right'
  | 'floating-card'
  | 'split-panel'
  | 'header-badge';

export type SupportComposition = {
  kind: SupportKind;
  systemId: GraphicSystemId;
  structure:
    | 'vertical-monument'
    | 'horizontal-ticket'
    | 'wallet-fold'
    | 'badge-pill'
    | 'badge-hex'
    | 'qr-focus'
    | 'social-story'
    | 'social-split'
    | 'banner-wide'
    | 'invite-letter'
    | 'invite-card'
    | 'ticket-classic'
    | 'ticket-modern'
    | 'ticket-future'
    | 'post-grid'
    | 'affiche-editorial'
    | 'affiche-poster';
  titleZone: 'top' | 'center' | 'bottom' | 'left-third' | 'overlay-bottom' | 'right-panel';
  qrZone: QrZone;
  photoZone: 'full-bleed' | 'top-half' | 'circle-portrait' | 'left-column' | 'background-only' | 'polaroid' | 'none';
  contentFlow: 'column' | 'row' | 'overlay' | 'split' | 'card-in-card';
  cardShape: 'sharp' | 'soft' | 'ticket-notch' | 'arch' | 'hexagon' | 'circle' | 'terminal';
  showMapActions: boolean;
  showRoleChip: boolean;
  density: 'airy' | 'balanced' | 'compact';
};

type MatrixKey = `${SupportKind}:${GraphicSystemId}`;

const MATRIX: Partial<Record<MatrixKey, Omit<SupportComposition, 'kind' | 'systemId'>>> = {
  // ── AFFICHE ──
  'affiche:prestige': { structure: 'vertical-monument', titleZone: 'center', qrZone: 'none', photoZone: 'full-bleed', contentFlow: 'column', cardShape: 'sharp', showMapActions: true, showRoleChip: false, density: 'airy' },
  'affiche:royal': { structure: 'affiche-editorial', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: true, showRoleChip: false, density: 'balanced' },
  'affiche:minimal': { structure: 'affiche-poster', titleZone: 'top', qrZone: 'none', photoZone: 'top-half', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'airy' },
  'affiche:luxury': { structure: 'vertical-monument', titleZone: 'overlay-bottom', qrZone: 'none', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'affiche:crystal': { structure: 'vertical-monument', titleZone: 'bottom', qrZone: 'floating-card', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'balanced' },
  'affiche:future': { structure: 'affiche-editorial', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'full-bleed', contentFlow: 'split', cardShape: 'terminal', showMapActions: true, showRoleChip: false, density: 'compact' },

  // ── INVITATION ──
  'invitation:prestige': { structure: 'invite-letter', titleZone: 'center', qrZone: 'bottom-center', photoZone: 'full-bleed', contentFlow: 'column', cardShape: 'sharp', showMapActions: false, showRoleChip: true, density: 'airy' },
  'invitation:royal': { structure: 'invite-card', titleZone: 'left-third', qrZone: 'bottom-right', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: true, showRoleChip: true, density: 'balanced' },
  'invitation:minimal': { structure: 'invite-letter', titleZone: 'top', qrZone: 'none', photoZone: 'none', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: true, density: 'airy' },
  'invitation:luxury': { structure: 'invite-card', titleZone: 'center', qrZone: 'floating-card', photoZone: 'background-only', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: true, density: 'compact' },
  'invitation:crystal': { structure: 'invite-letter', titleZone: 'bottom', qrZone: 'bottom-center', photoZone: 'polaroid', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: true, showRoleChip: true, density: 'balanced' },
  'invitation:future': { structure: 'invite-card', titleZone: 'right-panel', qrZone: 'split-panel', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: true, showRoleChip: true, density: 'compact' },

  // ── BILLET ──
  'billet:prestige': { structure: 'ticket-classic', titleZone: 'left-third', qrZone: 'right-stub', photoZone: 'none', contentFlow: 'row', cardShape: 'ticket-notch', showMapActions: false, showRoleChip: true, density: 'balanced' },
  'billet:royal': { structure: 'ticket-modern', titleZone: 'top', qrZone: 'bottom-right', photoZone: 'left-column', contentFlow: 'split', cardShape: 'ticket-notch', showMapActions: false, showRoleChip: true, density: 'compact' },
  'billet:minimal': { structure: 'ticket-modern', titleZone: 'left-third', qrZone: 'right-stub', photoZone: 'none', contentFlow: 'row', cardShape: 'soft', showMapActions: false, showRoleChip: true, density: 'airy' },
  'billet:luxury': { structure: 'ticket-classic', titleZone: 'center', qrZone: 'floating-card', photoZone: 'background-only', contentFlow: 'overlay', cardShape: 'ticket-notch', showMapActions: false, showRoleChip: true, density: 'compact' },
  'billet:crystal': { structure: 'ticket-modern', titleZone: 'left-third', qrZone: 'split-panel', photoZone: 'none', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: true, density: 'balanced' },
  'billet:future': { structure: 'ticket-future', titleZone: 'right-panel', qrZone: 'header-badge', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: true, density: 'compact' },

  // ── BADGE ──
  'badge:prestige': { structure: 'badge-pill', titleZone: 'center', qrZone: 'bottom-center', photoZone: 'circle-portrait', contentFlow: 'column', cardShape: 'circle', showMapActions: false, showRoleChip: true, density: 'balanced' },
  'badge:royal': { structure: 'badge-hex', titleZone: 'center', qrZone: 'none', photoZone: 'circle-portrait', contentFlow: 'column', cardShape: 'hexagon', showMapActions: false, showRoleChip: true, density: 'compact' },
  'badge:minimal': { structure: 'badge-pill', titleZone: 'top', qrZone: 'none', photoZone: 'circle-portrait', contentFlow: 'column', cardShape: 'soft', showMapActions: false, showRoleChip: true, density: 'airy' },
  'badge:luxury': { structure: 'badge-pill', titleZone: 'center', qrZone: 'bottom-right', photoZone: 'circle-portrait', contentFlow: 'overlay', cardShape: 'arch', showMapActions: false, showRoleChip: true, density: 'compact' },
  'badge:crystal': { structure: 'badge-pill', titleZone: 'center', qrZone: 'floating-card', photoZone: 'circle-portrait', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: true, density: 'balanced' },
  'badge:future': { structure: 'badge-hex', titleZone: 'center', qrZone: 'top-right', photoZone: 'circle-portrait', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: true, density: 'compact' },

  // ── PASS DIGITAL ──
  'digital:prestige': { structure: 'wallet-fold', titleZone: 'top', qrZone: 'bottom-center', photoZone: 'top-half', contentFlow: 'column', cardShape: 'soft', showMapActions: false, showRoleChip: true, density: 'balanced' },
  'digital:royal': { structure: 'wallet-fold', titleZone: 'left-third', qrZone: 'split-panel', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: false, showRoleChip: true, density: 'compact' },
  'digital:minimal': { structure: 'wallet-fold', titleZone: 'top', qrZone: 'bottom-right', photoZone: 'none', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: true, density: 'airy' },
  'digital:luxury': { structure: 'wallet-fold', titleZone: 'overlay-bottom', qrZone: 'floating-card', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: true, density: 'compact' },
  'digital:crystal': { structure: 'wallet-fold', titleZone: 'center', qrZone: 'bottom-center', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: true, density: 'balanced' },
  'digital:future': { structure: 'wallet-fold', titleZone: 'right-panel', qrZone: 'header-badge', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: true, density: 'compact' },

  // ── QR ──
  'qr:prestige': { structure: 'qr-focus', titleZone: 'bottom', qrZone: 'bottom-center', photoZone: 'none', contentFlow: 'column', cardShape: 'sharp', showMapActions: true, showRoleChip: true, density: 'balanced' },
  'qr:royal': { structure: 'qr-focus', titleZone: 'left-third', qrZone: 'split-panel', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: true, showRoleChip: true, density: 'compact' },
  'qr:minimal': { structure: 'qr-focus', titleZone: 'top', qrZone: 'bottom-center', photoZone: 'none', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'airy' },
  'qr:luxury': { structure: 'qr-focus', titleZone: 'overlay-bottom', qrZone: 'floating-card', photoZone: 'background-only', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: true, density: 'compact' },
  'qr:crystal': { structure: 'qr-focus', titleZone: 'center', qrZone: 'bottom-center', photoZone: 'none', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: true, showRoleChip: true, density: 'balanced' },
  'qr:future': { structure: 'qr-focus', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: true, showRoleChip: true, density: 'compact' },

  // ── POST / STORY / WHATSAPP / BANNIÈRE ──
  'post:prestige': { structure: 'post-grid', titleZone: 'center', qrZone: 'none', photoZone: 'full-bleed', contentFlow: 'column', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'post:royal': { structure: 'post-grid', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'post:minimal': { structure: 'post-grid', titleZone: 'top', qrZone: 'none', photoZone: 'top-half', contentFlow: 'column', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'airy' },
  'post:luxury': { structure: 'post-grid', titleZone: 'overlay-bottom', qrZone: 'none', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'post:crystal': { structure: 'post-grid', titleZone: 'bottom', qrZone: 'floating-card', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'post:future': { structure: 'post-grid', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'full-bleed', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: false, density: 'compact' },

  'story:prestige': { structure: 'social-story', titleZone: 'bottom', qrZone: 'bottom-center', photoZone: 'full-bleed', contentFlow: 'column', cardShape: 'sharp', showMapActions: true, showRoleChip: false, density: 'airy' },
  'story:royal': { structure: 'social-split', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: true, showRoleChip: false, density: 'balanced' },
  'story:minimal': { structure: 'social-story', titleZone: 'top', qrZone: 'none', photoZone: 'top-half', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'airy' },
  'story:luxury': { structure: 'social-story', titleZone: 'overlay-bottom', qrZone: 'floating-card', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'story:crystal': { structure: 'social-story', titleZone: 'center', qrZone: 'bottom-right', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'balanced' },
  'story:future': { structure: 'social-split', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'full-bleed', contentFlow: 'split', cardShape: 'terminal', showMapActions: true, showRoleChip: false, density: 'compact' },

  'whatsapp:prestige': { structure: 'social-story', titleZone: 'bottom', qrZone: 'bottom-center', photoZone: 'full-bleed', contentFlow: 'column', cardShape: 'sharp', showMapActions: true, showRoleChip: false, density: 'airy' },
  'whatsapp:royal': { structure: 'social-split', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: true, showRoleChip: false, density: 'balanced' },
  'whatsapp:minimal': { structure: 'social-story', titleZone: 'top', qrZone: 'none', photoZone: 'top-half', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'airy' },
  'whatsapp:luxury': { structure: 'social-story', titleZone: 'overlay-bottom', qrZone: 'floating-card', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'whatsapp:crystal': { structure: 'social-story', titleZone: 'center', qrZone: 'bottom-right', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: true, showRoleChip: false, density: 'balanced' },
  'whatsapp:future': { structure: 'social-split', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'full-bleed', contentFlow: 'split', cardShape: 'terminal', showMapActions: true, showRoleChip: false, density: 'compact' },

  'banniere:prestige': { structure: 'banner-wide', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'banniere:royal': { structure: 'banner-wide', titleZone: 'center', qrZone: 'none', photoZone: 'background-only', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'banniere:minimal': { structure: 'banner-wide', titleZone: 'left-third', qrZone: 'none', photoZone: 'none', contentFlow: 'row', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'airy' },
  'banniere:luxury': { structure: 'banner-wide', titleZone: 'overlay-bottom', qrZone: 'floating-card', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'banniere:crystal': { structure: 'banner-wide', titleZone: 'center', qrZone: 'none', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'banniere:future': { structure: 'banner-wide', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: false, density: 'compact' },

  // ── FACEBOOK / LINKEDIN / MEDIA KIT ──
  'facebook:prestige': { structure: 'banner-wide', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'facebook:royal': { structure: 'banner-wide', titleZone: 'center', qrZone: 'none', photoZone: 'background-only', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'facebook:minimal': { structure: 'banner-wide', titleZone: 'left-third', qrZone: 'none', photoZone: 'none', contentFlow: 'row', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'airy' },
  'facebook:luxury': { structure: 'banner-wide', titleZone: 'overlay-bottom', qrZone: 'none', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'facebook:crystal': { structure: 'banner-wide', titleZone: 'center', qrZone: 'floating-card', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'facebook:future': { structure: 'banner-wide', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: false, density: 'compact' },

  'linkedin:prestige': { structure: 'banner-wide', titleZone: 'left-third', qrZone: 'none', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'linkedin:royal': { structure: 'banner-wide', titleZone: 'center', qrZone: 'none', photoZone: 'background-only', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'linkedin:minimal': { structure: 'banner-wide', titleZone: 'left-third', qrZone: 'none', photoZone: 'none', contentFlow: 'row', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'airy' },
  'linkedin:luxury': { structure: 'banner-wide', titleZone: 'overlay-bottom', qrZone: 'none', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: false, density: 'compact' },
  'linkedin:crystal': { structure: 'banner-wide', titleZone: 'center', qrZone: 'none', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: false, showRoleChip: false, density: 'balanced' },
  'linkedin:future': { structure: 'banner-wide', titleZone: 'right-panel', qrZone: 'none', photoZone: 'top-half', contentFlow: 'split', cardShape: 'terminal', showMapActions: false, showRoleChip: false, density: 'compact' },

  'mediakit:prestige': { structure: 'vertical-monument', titleZone: 'top', qrZone: 'bottom-right', photoZone: 'top-half', contentFlow: 'column', cardShape: 'sharp', showMapActions: true, showRoleChip: true, density: 'balanced' },
  'mediakit:royal': { structure: 'affiche-editorial', titleZone: 'left-third', qrZone: 'bottom-right', photoZone: 'left-column', contentFlow: 'row', cardShape: 'sharp', showMapActions: true, showRoleChip: true, density: 'compact' },
  'mediakit:minimal': { structure: 'vertical-monument', titleZone: 'top', qrZone: 'none', photoZone: 'top-half', contentFlow: 'column', cardShape: 'soft', showMapActions: true, showRoleChip: true, density: 'airy' },
  'mediakit:luxury': { structure: 'vertical-monument', titleZone: 'overlay-bottom', qrZone: 'floating-card', photoZone: 'full-bleed', contentFlow: 'overlay', cardShape: 'sharp', showMapActions: false, showRoleChip: true, density: 'compact' },
  'mediakit:crystal': { structure: 'vertical-monument', titleZone: 'center', qrZone: 'bottom-center', photoZone: 'background-only', contentFlow: 'card-in-card', cardShape: 'soft', showMapActions: true, showRoleChip: true, density: 'balanced' },
  'mediakit:future': { structure: 'affiche-editorial', titleZone: 'right-panel', qrZone: 'top-right', photoZone: 'full-bleed', contentFlow: 'split', cardShape: 'terminal', showMapActions: true, showRoleChip: true, density: 'compact' },
};

const FALLBACK: Omit<SupportComposition, 'kind' | 'systemId'> = {
  structure: 'vertical-monument',
  titleZone: 'center',
  qrZone: 'none',
  photoZone: 'full-bleed',
  contentFlow: 'column',
  cardShape: 'sharp',
  showMapActions: true,
  showRoleChip: false,
  density: 'balanced',
};

export function compositionFor(kind: SupportKind, systemId: GraphicSystemId): SupportComposition {
  const key = `${kind}:${systemId}` as MatrixKey;
  const base = MATRIX[key] ?? FALLBACK;
  return { kind, systemId, ...base };
}
