import type { StyleKit } from '@/lib/style-kits/types';
import type { InvoraDesignIdentity } from '@/lib/design-identity-engine';
import type { GraphicSystem } from '@/lib/design-graphic-systems';
import { GRAPHIC_SYSTEMS } from '@/lib/design-graphic-systems';
import type { SubStyle } from '@/lib/design-substyles';
import { defaultSubStyle, findSubStyle } from '@/lib/design-substyles';
import { compositionFromStyleKit } from '@/lib/style-kit-composition';
import type { SupportKind } from '@/lib/support-formats';

function typographyFromKit(kit: StyleKit): GraphicSystem['typography'] {
  const d = kit.typography.display;
  const b = kit.typography.body;
  const a = kit.typography.accent;
  const toToken = (t: typeof d, size?: number) => ({
    family: t.family === 'serif' || t.family === 'script' ? ('serif' as const) : ('sans' as const),
    size: size ?? t.size,
    weight: t.weight,
    letterSpacing: t.letterSpacing,
    lineHeight: t.lineHeight,
    transform: t.transform,
  });
  return {
    eyebrow: toToken(a, 8),
    title: toToken(d),
    subtitle: toToken(b, 14),
    meta: toToken(b, 11),
    accent: toToken(a, 9),
  };
}

/** Résout StyleKit → identité rendu (compat LiveSupportRender) */
export function resolveStyleKitIdentity(
  kit: StyleKit,
  kind: SupportKind,
  subStyleId?: string | null,
): InvoraDesignIdentity & { styleKit: StyleKit } {
  const base = GRAPHIC_SYSTEMS[kit.systemId];
  const system: GraphicSystem = {
    ...base,
    id: kit.systemId,
    hierarchy: kit.layout.hierarchy,
    typography: typographyFromKit(kit),
    photo: kit.photo,
    frame: {
      borderWidth: base.frame.borderWidth,
      borderRadius: kit.frame.borderRadius,
      innerPadding: kit.frame.innerPadding,
      style: kit.frame.style,
    },
    ornament: kit.ornament,
    background: kit.background,
    animation: kit.motion,
  };
  const subStyle: SubStyle = findSubStyle(kit.systemId, subStyleId) ?? defaultSubStyle(kit.systemId);
  const composition = compositionFromStyleKit(kit, kind);

  return {
    system,
    subStyle,
    composition,
    palette: {
      primary: kit.palette.primary,
      accent: kit.palette.accent,
      text: kit.palette.text,
    },
    variantName: kit.name,
    variantLabel: kit.label,
    styleKit: kit,
  };
}
