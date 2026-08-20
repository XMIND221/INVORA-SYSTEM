import { supabase } from '@/lib/supabase';

export async function deleteOwnAccount(): Promise<void> {
  const { data, error } = await supabase.functions.invoke('account-delete', {
    body: {},
  });

  if (error) {
    throw new Error(error.message || 'Suppression impossible pour le moment.');
  }
  if (data && typeof data === 'object' && 'error' in data && data.error) {
    throw new Error(String(data.error));
  }
}
