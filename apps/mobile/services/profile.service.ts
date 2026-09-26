import type { Profile } from '@invora-types/database';
import { supabase } from '@/lib/supabase';

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

/** Enregistre nom / téléphone saisis au checkout — pas l’e-mail d’auth. */
export async function saveCheckoutBuyerProfile(
  userId: string,
  input: { fullName: string; phone: string },
): Promise<void> {
  const name = input.fullName.trim();
  const phone = input.phone.trim();
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (name.length > 1) patch.full_name = name;
  if (phone.length > 5) patch.phone = phone;
  if (Object.keys(patch).length <= 1) return;
  const { error } = await supabase.from('profiles').update(patch).eq('id', userId);
  if (error) throw error;
}
