import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { getInvoraKitMeta } from '@/lib/kits/registry';
import { buildStyleKit } from '@/lib/style-kits/factory';
import { slotToDefinition, surfacePalette } from '@/lib/style-kits/catalog/archetypes';
import type { StyleKit, StyleMood } from '@/lib/style-kits/types';
import type { SupportKind } from '@/lib/support-formats';

export type InvoraKitSpec = {
  name: string;
  label: string;
  primarySupportKind: SupportKind;
  slot: number;
  palette: [string, string, string];
  mood: StyleMood[];
  brief: string;
  tags?: string[];
};

export function buildInvoraCatalog(
  categorySlug: CreativeCategorySlug,
  specs: InvoraKitSpec[],
): StyleKit[] {
  return specs.map((spec, i) => {
    const def = slotToDefinition(categorySlug, spec.slot, {
      name: spec.name,
      label: spec.label,
      mood: spec.mood,
      brief: spec.brief,
      palette: surfacePalette(...spec.palette),
      tags: spec.tags ?? [spec.primarySupportKind, spec.name],
    });
    def.index = i + 1;
    def.id = `${categorySlug}_${spec.name}`;
    const kit = buildStyleKit(categorySlug, def);
    const lovableMeta = getInvoraKitMeta(categorySlug, spec.name);
    return {
      ...kit,
      index: i + 1,
      id: `${categorySlug}_${spec.name}`,
      invoraKitId: `${categorySlug}_${spec.name}`,
      primarySupportKind: spec.primarySupportKind,
      signatureTemplateId: lovableMeta?.templateId,
      palette: lovableMeta
        ? {
            primary: lovableMeta.palette.primary,
            accent: lovableMeta.palette.accent,
            text: lovableMeta.palette.text,
            surface: lovableMeta.palette.surface,
            ink: lovableMeta.palette.ink,
          }
        : kit.palette,
    };
  });
}

export function cloneInvoraCatalog(
  categorySlug: CreativeCategorySlug,
  templates: StyleKit[],
): StyleKit[] {
  return templates.map((t, i) => ({
    ...t,
    categorySlug,
    index: i + 1,
    id: `${categorySlug}_${t.name}`,
    invoraKitId: `${categorySlug}_${t.name}`,
    label: t.label,
  }));
}
