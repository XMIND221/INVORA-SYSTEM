import { supabase } from '@/lib/supabase';
import type {
  PublicProfile,
  UniversalProfile,
  UpdatePublicProfileInput,
} from '@/types/ecosystem-identity';

function readPassport(raw: unknown): UniversalProfile['passport'] {
  const p = (raw ?? {}) as Record<string, unknown>;
  return {
    eventsParticipated: Number(p.eventsParticipated ?? 0),
    eventsCreated: Number(p.eventsCreated ?? 0),
    eventsStaff: Number(p.eventsStaff ?? 0),
    eventsPartner: Number(p.eventsPartner ?? 0),
  };
}

function mapUniversalProfile(row: Record<string, unknown>): UniversalProfile {
  const roles = Array.isArray(row.roles)
    ? (row.roles as Record<string, unknown>[]).map((r) => ({
        role: String(r.role ?? ''),
        source: String(r.source ?? ''),
      }))
    : [];

  return {
    userId: String(row.userId ?? ''),
    invoraId: String(row.invoraId ?? ''),
    slug: String(row.slug ?? ''),
    qrPayload: String(row.qrPayload ?? ''),
    profileUrl: String(row.profileUrl ?? ''),
    publicName: row.publicName != null ? String(row.publicName) : null,
    publicBio: row.publicBio != null ? String(row.publicBio) : null,
    publicAvatar: row.publicAvatar != null ? String(row.publicAvatar) : null,
    publicCity: row.publicCity != null ? String(row.publicCity) : null,
    isPublic: Boolean(row.isPublic),
    fullName: row.fullName != null ? String(row.fullName) : null,
    avatarUrl: row.avatarUrl != null ? String(row.avatarUrl) : null,
    primaryRole: String(row.primaryRole ?? 'participant'),
    activeRole: row.activeRole != null ? String(row.activeRole) : null,
    roles,
    passport: readPassport(row.passport),
  };
}

function mapPublicProfile(row: Record<string, unknown>): PublicProfile {
  return {
    invoraId: String(row.invoraId ?? ''),
    slug: String(row.slug ?? ''),
    publicName: row.publicName != null ? String(row.publicName) : null,
    publicBio: row.publicBio != null ? String(row.publicBio) : null,
    publicAvatar: row.publicAvatar != null ? String(row.publicAvatar) : null,
    publicCity: row.publicCity != null ? String(row.publicCity) : null,
    qrPayload: String(row.qrPayload ?? ''),
    profileUrl: String(row.profileUrl ?? ''),
    stats: readPassport(row.stats),
  };
}

export async function ensureInvoraId(userId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('ensure_invora_id', { p_user_id: userId });
  if (error) throw error;
}

export async function fetchUniversalProfile(userId: string): Promise<UniversalProfile> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_universal_profile', { p_user_id: userId });
  if (error) throw error;
  return mapUniversalProfile((data ?? {}) as Record<string, unknown>);
}

export async function fetchPublicProfileBySlug(slug: string): Promise<PublicProfile | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_public_profile_by_slug', { p_slug: slug });
  if (error) throw error;
  if (!data) return null;
  return mapPublicProfile(data as Record<string, unknown>);
}

export async function updatePublicProfile(input: UpdatePublicProfileInput): Promise<UniversalProfile> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('update_public_profile', {
    p_public_name: input.publicName ?? null,
    p_public_bio: input.publicBio ?? null,
    p_public_avatar: input.publicAvatar ?? null,
    p_public_city: input.publicCity ?? null,
    p_is_public: input.isPublic ?? null,
  });
  if (error) throw error;
  return mapUniversalProfile((data ?? {}) as Record<string, unknown>);
}
