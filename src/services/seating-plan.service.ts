import { supabase } from '@/supabase/client';
import { normalizeConfig, type PlannerConfig } from '@/modules/seating-plan';

export async function fetchEventSeatingConfig(eventId: string): Promise<PlannerConfig | null> {
  const { data, error } = await supabase
    .from('events')
    .select('seating_config')
    .eq('id', eventId)
    .maybeSingle();

  if (error) throw error;
  const raw = data?.seating_config;
  if (!raw || typeof raw !== 'object') return null;
  return normalizeConfig(raw as Partial<PlannerConfig>);
}

export async function saveEventSeatingConfig(eventId: string, config: PlannerConfig): Promise<void> {
  const { error } = await supabase
    .from('events')
    .update({
      seating_config: JSON.parse(JSON.stringify(config)) as never,
      updated_at: new Date().toISOString(),
    })
    .eq('id', eventId);
  if (error) throw error;
}
