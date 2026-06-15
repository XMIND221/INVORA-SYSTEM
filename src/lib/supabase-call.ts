import { supabase } from '@/supabase/client';
import { withFetchTimeout } from '@/lib/fetch-timeout';

const DEFAULT_RPC_MS = 15_000;

/** Exécute un RPC Supabase avec timeout garanti (la requête part immédiatement). */
export async function rpcCall<T = unknown>(
  fn: string,
  args: Record<string, unknown>,
  timeoutMs = DEFAULT_RPC_MS,
): Promise<T> {
  console.log('[SUPABASE] RPC', fn);
  const response = await withFetchTimeout(
    supabase.rpc(fn, args).then((res) => {
      if (res.error) {
        console.error('[PUBLISH ERROR] RPC', fn, res.error);
        throw res.error;
      }
      return res.data as T;
    }),
    timeoutMs,
  );
  console.log('[SUPABASE] RPC OK', fn, response);
  return response;
}

export async function ensureAuthUserId(timeoutMs = 5_000): Promise<string> {
  const { data, error } = await withFetchTimeout(supabase.auth.getSession(), timeoutMs);
  if (error) throw error;
  const uid = data.session?.user?.id;
  if (!uid) throw new Error('auth_required');
  return uid;
}
