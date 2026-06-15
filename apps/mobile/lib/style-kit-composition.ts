import type { StyleKit, StyleKitLayout } from '@/lib/style-kits/types';
import type { SupportComposition } from '@/lib/support-compositions';
import { compositionFor } from '@/lib/support-compositions';
import type { SupportKind } from '@/lib/support-formats';

const HIERARCHY_STRUCTURE: Record<
  StyleKitLayout['hierarchy'],
  SupportComposition['structure']
> = {
  'monument-center': 'vertical-monument',
  'editorial-asymmetric': 'affiche-editorial',
  'swiss-grid': 'affiche-poster',
  'noir-luxe': 'vertical-monument',
  'glass-prism': 'vertical-monument',
  'neo-terminal': 'affiche-editorial',
};

const PHOTO_ZONE: Record<StyleKitLayout['photoZone'], SupportComposition['photoZone']> = {
  full: 'full-bleed',
  'top-half': 'top-half',
  'bottom-half': 'background-only',
  circle: 'circle-portrait',
};

const CONTENT_FLOW: Record<StyleKitLayout['contentFlow'], SupportComposition['contentFlow']> = {
  stack: 'column',
  split: 'split',
  overlay: 'overlay',
};

const QR_ZONE: Record<StyleKitLayout['qrZone'], SupportComposition['qrZone']> = {
  'bottom-right': 'bottom-right',
  'bottom-center': 'bottom-center',
  side: 'split-panel',
};

function titleZoneFromLayout(layout: StyleKitLayout): SupportComposition['titleZone'] {
  if (layout.contentFlow === 'overlay' && layout.titleZone === 'bottom') return 'overlay-bottom';
  if (layout.hierarchy === 'editorial-asymmetric' && layout.contentFlow === 'split') return 'right-panel';
  if (layout.hierarchy === 'editorial-asymmetric' && layout.titleZone === 'top') return 'left-third';
  if (layout.hierarchy === 'swiss-grid') return 'top';
  return layout.titleZone;
}

function structureForKind(
  kind: SupportKind,
  layout: StyleKitLayout,
  base: SupportComposition['structure'],
): SupportComposition['structure'] {
  if (kind === 'invitation') {
    if (layout.contentFlow === 'split' || layout.contentFlow === 'overlay') return 'invite-card';
    return layout.hierarchy === 'editorial-asymmetric' ? 'invite-card' : 'invite-letter';
  }
  if (kind === 'billet') {
    if (layout.hierarchy === 'neo-terminal') return 'ticket-future';
    if (layout.contentFlow === 'split') return 'ticket-modern';
    return 'ticket-classic';
  }
  if (kind === 'digital') return 'wallet-fold';
  if (kind === 'story' || kind === 'whatsapp') {
    return layout.contentFlow === 'split' ? 'social-split' : 'social-story';
  }
  return HIERARCHY_STRUCTURE[layout.hierarchy] ?? base;
}

/** Composition pilotée par le StyleKit — pas seulement systemId */
export function compositionFromStyleKit(kit: StyleKit, kind: SupportKind): SupportComposition {
  const base = compositionFor(kind, kit.systemId);
  const layout = kit.layout;

  return {
    ...base,
    structure: structureForKind(kind, layout, base.structure),
    titleZone: titleZoneFromLayout(layout),
    photoZone: PHOTO_ZONE[layout.photoZone],
    contentFlow: CONTENT_FLOW[layout.contentFlow],
    qrZone: QR_ZONE[layout.qrZone],
    density: layout.density,
    cardShape:
      layout.hierarchy === 'neo-terminal'
        ? 'terminal'
        : layout.hierarchy === 'glass-prism'
          ? 'soft'
          : base.cardShape,
  };
}

export function layoutLabelForKit(kit: StyleKit): string {
  const map: Record<StyleKitLayout['hierarchy'], string> = {
    'monument-center': 'Monument',
    'editorial-asymmetric': 'Éditorial',
    'swiss-grid': 'Grille suisse',
    'noir-luxe': 'Noir luxe',
    'glass-prism': 'Prisme',
    'neo-terminal': 'Néon live',
  };
  const flow =
    kit.layout.contentFlow === 'overlay'
      ? ' · overlay'
      : kit.layout.contentFlow === 'split'
        ? ' · split'
        : '';
  return `${map[kit.layout.hierarchy] ?? kit.layout.hierarchy}${flow}`;
}
