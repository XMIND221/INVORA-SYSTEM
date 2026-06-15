import { supabase } from '@/lib/supabase';
import type { CreativeStudio } from '@/types/creative';

function mapStudio(raw: Record<string, unknown>): CreativeStudio {
  const variants = Array.isArray(raw.variants) ? raw.variants : [];
  const assets = Array.isArray(raw.assets) ? raw.assets : [];

  return {
    eventId: String(raw.eventId ?? raw.event_id ?? ''),
    category: raw.category != null ? String(raw.category) : null,
    status: String(raw.status ?? 'pending'),
    kitReady: Boolean(raw.kitReady ?? raw.kit_ready),
    selectedVariantId:
      raw.selectedVariantId != null
        ? String(raw.selectedVariantId)
        : raw.selected_variant_id != null
          ? String(raw.selected_variant_id)
          : null,
    variants: variants.map((v: Record<string, unknown>) => ({
      id: String(v.id),
      index: Number(v.index ?? 0),
      name: String(v.name ?? ''),
      label: String(v.label ?? ''),
      isSelected: Boolean(v.isSelected ?? v.is_selected),
      identity: (v.identity ?? {}) as Record<string, unknown>,
    })),
    assets: assets.map((a: Record<string, unknown>) => ({
      id: String(a.id),
      kind: String(a.kind ?? ''),
      label: String(a.label ?? ''),
      format: String(a.format ?? 'png'),
      widthPx: a.widthPx != null ? Number(a.widthPx) : undefined,
      heightPx: a.heightPx != null ? Number(a.heightPx) : undefined,
      storagePath: a.storagePath != null ? String(a.storagePath) : null,
      spec: (a.spec ?? {}) as Record<string, unknown>,
    })),
    invitationStyles: (raw.invitationStyles as string[]) ?? [],
    ticketTiers: (raw.ticketTiers as string[]) ?? [],
    badgeRoles: (raw.badgeRoles as string[]) ?? [],
  };
}

export async function fetchCreativeStudio(eventId: string): Promise<CreativeStudio | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_creative_studio', { p_event_id: eventId });

  if (error) throw error;
  if (!data || typeof data !== 'object') return null;
  return mapStudio(data as Record<string, unknown>);
}

export async function selectCreativeVariant(
  eventId: string,
  variantId: string,
): Promise<CreativeStudio | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('select_creative_variant', { p_event_id: eventId, p_variant_id: variantId });

  if (error) throw error;
  return fetchCreativeStudio(eventId);
}

export async function logCreativeDownload(assetId: string, format: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('log_creative_download', { p_asset_id: assetId, p_format: format });

  if (error) throw error;
}

/** Queue export PNG HD (RPC export_creative_asset) puis audit download */
export async function exportCreativeAsset(assetId: string): Promise<{
  assetId: string;
  storagePath: string;
  status: string;
}> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('export_creative_asset', { p_asset_id: assetId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    assetId: String(row.assetId ?? assetId),
    storagePath: String(row.storagePath ?? ''),
    status: String(row.status ?? 'queued'),
  };
}

/** Reconstruit le kit avec la variante / DNA / Mother Card actuels (RPC existante) */
export async function regenerateCreativeKit(
  eventId: string,
  variantId: string,
): Promise<CreativeStudio | null> {
  return selectCreativeVariant(eventId, variantId);
}

/** Regénère les 10 variantes depuis creative_templates (événements créés avant migration 10 styles) */
export async function refreshCreativeVariants(eventId: string): Promise<{ variantsGenerated?: number }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('refresh_creative_variants', { p_event_id: eventId });

  if (error) throw error;
  return (data ?? {}) as { variantsGenerated?: number };
}
