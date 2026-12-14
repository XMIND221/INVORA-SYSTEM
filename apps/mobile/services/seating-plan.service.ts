import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';
import {
  defaultSeatingOption,
  parseSeatingOption,
  type SeatingPlanOption,
} from '@/lib/seating-plan-option';
import { defaultConfig, normalizeConfig, VENUES, type PlannerConfig } from '@/modules/seating-plan';

const cacheKey = (eventId: string) => `@invora/seating-config/${eventId}`;
const optionMemory = new Map<string, SeatingPlanOption>();
const guestSeatMemory = new Map<string, GuestSeatRow[]>();

export type GuestSeatRow = {
  id: string;
  tableLabel: string;
  number: number;
  accessCode: string;
  accessLabel: string;
};

export type SeatingPersist = {
  config: PlannerConfig;
  reservedAccess: Record<string, number>;
  option: SeatingPlanOption;
  guestSeats?: GuestSeatRow[];
};

/** Les modèles de lieux (GTN, Sorano…) ne doivent plus piloter l’app. */
export function revivePlannerConfig(raw?: Partial<PlannerConfig> | null): PlannerConfig {
  const cfg = normalizeConfig(raw ?? undefined);
  const fromVenue = Boolean(cfg.venue && cfg.venue !== 'free');
  const matchesPreset = VENUES.some(
    (v) => v.id !== 'free' && v.set && v.set.layout === cfg.layout && v.set.guests === cfg.guests,
  );
  const tooHeavy = cfg.guests >= 400 && (cfg.layout === 'italian' || cfg.layout === 'amphi');
  if (fromVenue || matchesPreset || tooHeavy) return defaultConfig();
  return { ...cfg, venue: 'free' };
}

function parsePersist(raw: unknown): SeatingPersist | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const reserved =
    row.reservedAccess && typeof row.reservedAccess === 'object' && !Array.isArray(row.reservedAccess)
      ? (row.reservedAccess as Record<string, number>)
      : {};
  const option = parseSeatingOption(row.option);
  const guestSeats = Array.isArray(row.guestSeats)
    ? (row.guestSeats as GuestSeatRow[]).filter((s) => s && typeof s.id === 'string')
    : undefined;
  return {
    config: revivePlannerConfig(row as Partial<PlannerConfig>),
    reservedAccess: reserved,
    option,
    guestSeats,
  };
}

export async function fetchEventSeatingConfig(eventId: string): Promise<SeatingPersist | null> {
  let local: SeatingPersist | null = null;
  try {
    const cached = await AsyncStorage.getItem(cacheKey(eventId));
    local = cached ? parsePersist(JSON.parse(cached) as unknown) : null;
  } catch {
    local = null;
  }

  const { data, error } = await supabase
    .from('events')
    .select('seating_config')
    .eq('id', eventId)
    .maybeSingle();

  let remoteRaw: unknown = (data as { seating_config?: unknown } | null)?.seating_config;
  if (error) {
    /* seating_config n'est pas lisible en direct (codes d'accès invités) : lecture organisateur. */
    const rpc = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_my_event_seating_config', { p_event_id: eventId });
    if (rpc.error) return local;
    remoteRaw = rpc.data;
  }
  const remote = parsePersist(remoteRaw);
  const row = remote ?? local;
  if (row) {
    optionMemory.set(eventId, row.option);
    if (row.guestSeats) guestSeatMemory.set(eventId, row.guestSeats);
  }
  return row;
}

async function currentOption(eventId: string): Promise<SeatingPlanOption> {
  const cached = optionMemory.get(eventId);
  if (cached) return cached;
  const row = await fetchEventSeatingConfig(eventId);
  return row?.option ?? defaultSeatingOption();
}

export async function saveEventSeatingConfig(
  eventId: string,
  config: PlannerConfig,
  reservedAccess: Record<string, number> = {},
  patch?: { option?: SeatingPlanOption; markConfigured?: boolean; guestSeats?: GuestSeatRow[] },
): Promise<void> {
  const kept = patch?.option ?? (await currentOption(eventId));
  const next =
    patch?.markConfigured && kept.choice === 'selected' ? { ...kept, configured: true } : kept;
  optionMemory.set(eventId, next);
  if (patch?.guestSeats) guestSeatMemory.set(eventId, patch.guestSeats);
  const guestSeats = patch?.guestSeats ?? guestSeatMemory.get(eventId) ?? [];
  const payload = {
    ...config,
    venue: 'free' as const,
    reservedAccess,
    option: next,
    guestSeats,
  };
  await AsyncStorage.setItem(cacheKey(eventId), JSON.stringify(payload));
  const { error } = await supabase
    .from('events')
    .update({ seating_config: payload, updated_at: new Date().toISOString() } as never)
    .eq('id', eventId);
  if (error) {
    /* Colonne absente tant que la migration n'est pas appliquée : le cache local reste la source. */
  }
}

export async function saveSeatingPlanOption(eventId: string, option: SeatingPlanOption): Promise<void> {
  const row = await fetchEventSeatingConfig(eventId);
  const config = row?.config ?? defaultConfig();
  await saveEventSeatingConfig(eventId, config, row?.reservedAccess ?? {}, { option });
}
