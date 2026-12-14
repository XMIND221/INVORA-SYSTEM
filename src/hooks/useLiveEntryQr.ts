import { useEffect, useState } from 'react';
import { supabase } from '@/supabase/client';

type LiveRpc = (
  fn: string,
  args: { p_token: string },
) => Promise<{ data: unknown; error: { message: string } | null }>;

export type LiveEntryQrView = {
  /** QR horodaté prêt à présenter. Vide tant qu’il n’est pas revenu. */
  payload: string | null;
  /** Vrai seulement si la fonction n’est pas encore en base : l’ancien QR reste alors utilisable. */
  allowStatic: boolean;
  phase: 'waiting' | 'ready' | 'legacy' | 'closed';
};

const WAITING: LiveEntryQrView = { payload: null, allowStatic: false, phase: 'waiting' };

function isMissingFunction(message: string): boolean {
  return /PGRST202|does not exist|Could not find the function/i.test(message);
}

function isClosedAccess(message: string): boolean {
  return /access_closed|access_not_found|forbidden/i.test(message);
}

/** QR de porte renouvelé. N’autorise l’ancien QR que si la fonction live n’existe pas. */
export function useLiveEntryQr(token: string | undefined): LiveEntryQrView {
  const [view, setView] = useState<LiveEntryQrView>(WAITING);

  useEffect(() => {
    const value = token?.trim() ?? '';
    if (value.length < 8) {
      setView(WAITING);
      return;
    }

    let stop = false;
    setView(WAITING);

    const load = async () => {
      const { data, error } = await (supabase.rpc as unknown as LiveRpc)('live_entry_qr_public', {
        p_token: value,
      });
      if (stop) return;
      if (error) {
        if (isMissingFunction(error.message)) {
          setView({ payload: null, allowStatic: true, phase: 'legacy' });
          return;
        }
        if (isClosedAccess(error.message)) {
          setView({ payload: null, allowStatic: false, phase: 'closed' });
          return;
        }
        setView((current) => (current.payload ? current : WAITING));
        return;
      }
      if (typeof data === 'string' && data.startsWith('invora://')) {
        setView({ payload: data, allowStatic: false, phase: 'ready' });
        return;
      }
      setView(WAITING);
    };

    void load();
    const id = window.setInterval(() => void load(), 60_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [token]);

  return view;
}
