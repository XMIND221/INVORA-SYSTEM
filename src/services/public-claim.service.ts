import { rpcCall } from '@/lib/supabase-call';
import { supabase } from '@/supabase/client';

export type PublicClaimPreview = {
  id: string;
  slug: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  location: string;
  coverUrl: string | null;
  status: string;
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

  const isProd = import.meta.env.VITE_APP_ENV === 'production' || import.meta.env.VITE_APP_ENV === 'staging';

  try {
    const data = await rpcCall<Record<string, unknown>>('get_public_claim_preview', { p_key: key });
    if (data?.found) return { ok: true, preview: mapPreviewRow(data) };

    // Fallback: if the link carried an invitation/pass reference (e.g. from qr_payload = invora://pass/INV-...)
    try {
      const passData = await rpcCall<Record<string, unknown>>('get_digital_pass_by_reference', {
        p_reference: key,
        p_device_id: null,
      });
      const resolvedEventId = passData?.eventId != null ? String(passData.eventId).trim() : '';
      if (resolvedEventId) {
        const retry = await rpcCall<Record<string, unknown>>('get_public_claim_preview', {
          p_key: resolvedEventId,
        });
        if (retry?.found) return { ok: true, preview: mapPreviewRow(retry) };
      }
    } catch {
      // ignore fallback errors
    }

    return { ok: false, reason: 'not_found' };
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (isProd) {
      if (msg.includes('Could not find the function')) {
        return { ok: false, reason: 'service_unavailable' };
      }
      return { ok: false, reason: 'network' };
    }
    const fallback = await fetchPublicClaimPreviewFallback(key);
    if (fallback) return { ok: true, preview: fallback };
    if (msg.includes('Could not find the function')) {
      return { ok: false, reason: 'service_unavailable' };
    }
    return { ok: false, reason: 'network' };
  }
}

export function formatClaimEventDateTime(startsAt: string | null): { date: string; time: string } {
  if (!startsAt) return { date: '—', time: '—' };
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '—' };
  return {
    date: d.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC', // heure de Dakar (UTC+0)
    }),
    time: d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }),
  };
}

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

export function formatClaimParts(startsAt: string | null) {
  if (!startsAt) return null;
  const d = new Date(startsAt);
  if (Number.isNaN(d.getTime())) return null;
  // Heure de Dakar (UTC+0) : méthodes UTC pour avoir la même date sur tous les appareils.
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
  return {
    chip: `${dd}.${mm}.${d.getUTCFullYear()}`,
    day: String(d.getUTCDate()),
    month: MOIS[d.getUTCMonth()]!.replace('.', '').toUpperCase(),
    dateLong: `${JOURS[d.getUTCDay()]} ${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}`,
    time,
    when: `${dd} ${MOIS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)} · ${time}`,
  };
}
