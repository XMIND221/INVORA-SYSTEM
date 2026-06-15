import type { CreativeVariant } from '@/types/creative';
import type { VariantPreset } from '@/lib/creative-variants';
import type { SupportKind } from '@/lib/support-formats';

/** Map creative_assets.asset_kind → preview SupportKind */
export function supportKindFromAssetKind(kind: string): SupportKind {
  const map: Record<string, SupportKind> = {
    poster_a4: 'affiche',
    poster_a3: 'affiche',
    story_instagram: 'story',
    post_instagram: 'post',
    banner_facebook: 'facebook',
    banner_whatsapp: 'whatsapp',
    event_cover: 'banniere',
    mobile_share_card: 'digital',
    invitation: 'invitation',
    ticket: 'billet',
    badge: 'badge',
    pass_digital: 'digital',
    qr_public: 'qr',
    linkedin_banner: 'linkedin',
    media_kit: 'mediakit',
  };
  return map[kind] ?? 'affiche';
}

export function variantPresetFromCreative(variant: CreativeVariant): VariantPreset {
  const identity =
    variant.identity && typeof variant.identity === 'object' && !Array.isArray(variant.identity)
      ? variant.identity
      : {};
  const palette = identity.palette as Record<string, string> | undefined;
  return {
    index: variant.index,
    name: variant.name,
    label: variant.label,
    palette: {
      primary: palette?.primary ?? '#0C0A09',
      accent: palette?.accent ?? '#D4AF37',
      text: palette?.text ?? '#FAFAF9',
    },
  };
}

export function supportShareMessage(title: string, kind: SupportKind, publicUrl: string): string {
  return `${title} — support ${kind} · ${publicUrl}`;
}
