import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { styleKitForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';
import {
  LiveSupportRender,
  type LiveSupportRenderProps,
} from '@/components/create/LiveSupportRender';

export type StyleKitRendererProps = Omit<LiveSupportRenderProps, 'variant' | 'styleKit' | 'categorySlug'> & {
  styleKit: StyleKit;
  variant?: VariantPreset;
};

/** Rendu support visuel piloté par StyleKit (identité complète) */
export function StyleKitRenderer({ styleKit, variant, ...rest }: StyleKitRendererProps) {
  const preset =
    variant ??
    ({
      index: styleKit.index,
      name: styleKit.name,
      label: styleKit.label,
      palette: {
        primary: styleKit.palette.primary,
        accent: styleKit.palette.accent,
        text: styleKit.palette.text,
      },
    } satisfies VariantPreset);

  return (
    <LiveSupportRender
      {...rest}
      variant={preset}
      styleKit={styleKit}
      categorySlug={styleKit.categorySlug}
    />
  );
}

export type StyleKitPreviewProps = StyleKitRendererProps & {
  categorySlug?: CreativeCategorySlug;
  variantIndex?: number;
};

/** Preview avec résolution StyleKit depuis catégorie + index */
export function StyleKitPreview({
  categorySlug,
  variantIndex = 1,
  styleKit: styleKitProp,
  ...rest
}: StyleKitPreviewProps) {
  const kit =
    styleKitProp ??
    (categorySlug ? styleKitForCategory(categorySlug, variantIndex) : undefined);
  if (!kit) return null;
  return <StyleKitRenderer {...rest} styleKit={kit} />;
}

export type { SupportKind };
