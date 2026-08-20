import type { ReactElement } from 'react';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { ArtDirection, SignatureComposerInput } from '@/lib/signature-canvas/types';
import { formatForKind } from '@/lib/support-formats';
import type { StyleKit } from '@/lib/style-kits/types';
import {
  INVORA_KIT_METAS,
  type InvoraKitMeta,
  type InvoraKitProps,
} from '@/lib/kits/meta';
import { renderKitLayout } from '@/lib/kits/render-kit-layout';
import { applyStudioTuneToPalette, STUDIO_TUNE_DEFAULT, type StudioTune } from '@/lib/studio/studio-tune';

/** Concert réutilise les metas spectacle (même pool scène live). */
const INVORA_KIT_META_ALIASES: Partial<Record<CreativeCategorySlug, CreativeCategorySlug>> = {
  concert: 'spectacle',
};

export function getInvoraKitMeta(
  categorySlug: CreativeCategorySlug,
  kitName: string,
): InvoraKitMeta | null {
  const direct = INVORA_KIT_METAS.find(
    (m) => m.categorySlug === categorySlug && m.name === kitName,
  );
  if (direct) return direct;
  const alias = INVORA_KIT_META_ALIASES[categorySlug];
  if (!alias) return null;
  return INVORA_KIT_METAS.find((m) => m.categorySlug === alias && m.name === kitName) ?? null;
}

export function hasInvoraKitTemplate(kit: StyleKit): boolean {
  return getInvoraKitMeta(kit.categorySlug, kit.name) !== null;
}

export function artDirectionFromInvoraKit(kit: StyleKit): ArtDirection | null {
  const meta = getInvoraKitMeta(kit.categorySlug, kit.name);
  if (!meta) return null;
  return {
    templateId: meta.templateId,
    kitIndex: kit.index,
    label: meta.label,
    tagline: meta.brief,
    tags: meta.tags,
    palette: meta.palette,
    primarySupportKind: meta.primarySupportKind,
  };
}

export function invoraKitPropsFromInput(
  input: SignatureComposerInput,
  palette: InvoraKitMeta['palette'],
): InvoraKitProps {
  return {
    title: input.title?.trim() || 'Votre événement',
    subtitle: input.subtitle?.trim() || '',
    dateLabel: input.dateLabel?.trim() || '',
    location: input.location?.trim() || '',
    locationAddress: input.locationAddress?.trim() || input.location?.trim() || '',
    coverUri: input.coverUri!.trim(),
    organizer: input.organizer?.trim() || '',
    palette,
  };
}

export function renderInvoraKitTemplate(
  kit: StyleKit,
  props: InvoraKitProps,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
  width?: number,
  height?: number,
): ReactElement | null {
  const meta = getInvoraKitMeta(kit.categorySlug, kit.name);
  if (!meta) return null;
  const kind = kit.primarySupportKind ?? meta.primarySupportKind;
  const fmt = formatForKind(kind);
  const palette = applyStudioTuneToPalette(meta.palette, tune);
  const tunedProps = { ...props, palette };

  return renderKitLayout(
    meta.templateId,
    tunedProps,
    width ?? fmt.width,
    height ?? fmt.height,
    tune,
  );
}

export function invoraKitMetasForCategory(categorySlug: CreativeCategorySlug): InvoraKitMeta[] {
  return INVORA_KIT_METAS.filter((m) => m.categorySlug === categorySlug);
}

export { INVORA_KIT_METAS };
