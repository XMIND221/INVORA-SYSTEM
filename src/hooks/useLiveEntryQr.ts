import { useEffect, useState } from 'react';
import { supabase } from '@/supabase/client';

type LiveRpc = (
  fn: string,
  args: { p_token: string },
) => Promise<{ data: unknown; error: { message: string } | null }>;

/** QR de porte renouvelé. Tant que la fonction n’est pas en base, reste vide et l’écran garde l’ancien QR. */
export function useLiveEntryQr(token: string | undefined): string | null {
  const [payload, setPayload] = useState<string | null>(null);

  useEffect(() => {
    const value = token?.trim() ?? '';
    if (value.length < 8) return;
    let stop = false;
    const load = async () => {
      const { data, error } = await (supabase.rpc as unknown as LiveRpc)('live_entry_qr_public', {
        p_token: value,
      });
      if (stop || error) return;
      if (typeof data === 'string' && data.startsWith('invora://')) setPayload(data);
    };
    void load();
    const id = window.setInterval(() => void load(), 60_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [token]);

  return payload;
}
