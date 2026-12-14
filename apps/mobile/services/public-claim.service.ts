import { supabase } from '@/lib/supabase';
import { readEnvValue } from '@/lib/env';

export type PublicClaimPreview = {
  id: string;
  slug: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  location: string;
  coverUrl: string | null;
  status: string;
  /** Description création, tags inclus (noms, phrase, notes). */
  description: string;
};

export type PublicClaimPreviewResult =
  | { ok: true; preview: PublicClaimPreview }
  | { ok: false; reason: 'not_found' | 'service_unavailable' | 'network' };

function mapPreviewRow(row: Record<string, unknown>): PublicClaimPreview {
  return {
    id: String(row.id ?? ''),
    slug: String(row.slug ?? ''),
    title: String(row.title ?? 'Votre événement'),
    startsAt: row.startsAt != null ? String(row.startsAt) : row.starts_at != null ? String(row.starts_at) : null,
    endsAt: row.endsAt != null ? String(row.endsAt) : row.ends_at != null ? String(row.ends_at) : null,
    location: String(row.location ?? ''),
    coverUrl:
      row.coverUrl != null
        ? String(row.coverUrl)
        : row.cover_url != null
          ? String(row.cover_url)
          : null,
    status: String(row.status ?? ''),
    description: row.description != null ? String(row.description) : '',
  };
}

function mapRpcPreview(data: unknown): PublicClaimPreview | null {
  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, unknown>;
  if (!row.found) return null;
  return mapPreviewRow(row);
}

/** Repli si RPC absente — organisateur connecté ou événement public. */
async function fetchPublicClaimPreviewFallback(key: string): Promise<PublicClaimPreview | null> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key);

  let query = supabase
    .from('events')
    .select('id, slug, title, starts_at, ends_at, location, cover_url, status, universe, description');

  query = isUuid ? query.eq('id', key) : query.eq('slug', key);

  const { data, error } = await query.maybeSingle();
  if (error || !data) return null;
  if (data.universe !== 'inviter') return null;
  if (data.status === 'archived') return null;

  return mapPreviewRow(data as unknown as Record<string, unknown>);
}

export async function fetchPublicClaimPreview(ref: string): Promise<PublicClaimPreviewResult> {
  const key = ref.trim();
  if (!key) return { ok: false, reason: 'not_found' };

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_public_claim_preview', { p_key: key });

  if (!error) {
    const preview = mapRpcPreview(data);
    if (preview) return { ok: true, preview };
    return { ok: false, reason: 'not_found' };
  }

  const rpcMissing = error.message.includes('Could not find the function');
  const isProd =
    readEnvValue('EXPO_PUBLIC_APP_ENV') === 'production' ||
    readEnvValue('EXPO_PUBLIC_APP_ENV') === 'staging';

  if (rpcMissing) {
    if (isProd) return { ok: false, reason: 'service_unavailable' };
    const fallback = await fetchPublicClaimPreviewFallback(key);
    if (fallback) return { ok: true, preview: fallback };
    return { ok: false, reason: 'service_unavailable' };
  }

  if (isProd) {
    return { ok: false, reason: 'network' };
  }

  const fallback = await fetchPublicClaimPreviewFallback(key);
  if (fallback) return { ok: true, preview: fallback };

  return { ok: false, reason: 'network' };
}

export function formatClaimEventDateTime(startsAt: string | null): { date: string; time: string } {
  if (!startsAt) return { date: '—', time: '—' };
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '—' };
  return {
    date: d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    time: d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
  };
}
