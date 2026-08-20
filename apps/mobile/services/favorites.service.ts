import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';

export type FavoriteKind = 'venue' | 'event';

export type FavoriteItem = {
  id: string;
  eventId: string;
  createdAt: string;
  kind: FavoriteKind;
  title: string;
  coverUrl: string | null;
  locationAddress: string | null;
  city: string | null;
  startsAt: string | null;
  locationLat: number | null;
  locationLng: number | null;
  status: string | null;
  visibility: string | null;
};

function readCoord(row: Record<string, unknown>, ...keys: string[]): number | null {
  for (const key of keys) {
    const v = row[key];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && Number.isFinite(Number(v))) return Number(v);
  }
  return null;
}

function mapFavorite(row: Record<string, unknown>): FavoriteItem {
  const isVenue = Boolean(row.is_professional_venue ?? row.isProfessionalVenue);
  return {
    id: String(row.id),
    eventId: String(row.event_id ?? row.eventId),
    createdAt: String(row.created_at ?? row.createdAt ?? ''),
    kind: isVenue ? 'venue' : 'event',
    title: String(row.title ?? 'Sans titre'),
    coverUrl: (row.cover_url as string | null) ?? (row.coverUrl as string | null) ?? null,
    locationAddress:
      (row.location_address as string | null) ?? (row.locationAddress as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    startsAt: (row.starts_at as string | null) ?? (row.startsAt as string | null) ?? null,
    locationLat: readCoord(row, 'location_lat', 'locationLat'),
    locationLng: readCoord(row, 'location_lng', 'locationLng'),
    status: (row.status as string | null) ?? null,
    visibility: (row.visibility as string | null) ?? null,
  };
}

export async function listMyFavorites(): Promise<FavoriteItem[]> {
  const { data, error } = await supabase.rpc('list_my_favorites');
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de charger les favoris.');
  return ((data ?? []) as Record<string, unknown>[]).map(mapFavorite);
}

/** IDs favoris de l’utilisateur — léger pour l’état ♡/♥. */
export async function listMyFavoriteEventIds(): Promise<string[]> {
  const { data: auth } = await supabase.auth.getUser();
  const userId = auth.user?.id;
  if (!userId) return [];

  const { data, error } = await supabase
    .from('user_favorites')
    .select('event_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de charger les favoris.');
  return ((data ?? []) as { event_id: string }[]).map((r) => String(r.event_id));
}

export async function addFavorite(eventId: string, userId: string): Promise<void> {
  const { error } = await supabase.from('user_favorites').insert({
    user_id: userId,
    event_id: eventId,
  });
  if (error) {
    // Doublon unique → déjà favori (idempotent)
    if (error.code === '23505') return;
    throw new Error(getSupabaseMessage(error) || 'Impossible d’ajouter aux favoris.');
  }
}

export async function removeFavorite(eventId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('user_favorites')
    .delete()
    .eq('user_id', userId)
    .eq('event_id', eventId);
  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de retirer des favoris.');
}

export async function toggleFavorite(
  eventId: string,
  userId: string,
  currentlyFavorite: boolean,
): Promise<boolean> {
  if (currentlyFavorite) {
    await removeFavorite(eventId, userId);
    return false;
  }
  await addFavorite(eventId, userId);
  return true;
}
