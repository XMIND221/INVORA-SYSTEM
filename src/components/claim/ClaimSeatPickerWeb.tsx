import { useCallback, useEffect, useMemo, useState } from 'react';
import { rpcCall } from '@/lib/supabase-call';
import { getWebDeviceId } from '@/services/guest-claim.service';

type Seat = { id: string; tableLabel: string; number: number; accessCode: string; accessLabel?: string };
type Occupied = {
  seatId: string;
  tableLabel: string | null;
  seatNumber: number | null;
  guestName: string;
  mine?: boolean;
};
type Mine = { seatId: string; tableLabel: string | null; seatNumber: number | null } | null;

type Props = {
  eventKey: string;
  /** Numéro WhatsApp saisi à la récupération (E.164). */
  whatsapp?: string | null;
};

const ERRORS: Record<string, string> = {
  seat_taken: 'Cette place vient d’être prise. Choisissez-en une autre.',
  wrong_zone: 'Cette place n’est pas dans votre zone d’accès.',
  invitation_not_found: 'Ouvrez d’abord votre carte avec ce téléphone.',
  seating_inactive: 'Le plan de salle n’est plus ouvert.',
};

/** Choix de la place par l’invité, sous sa carte d’accès (zone de son accès uniquement). */
export function ClaimSeatPickerWeb({ eventKey, whatsapp }: Props) {
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(false);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [occupied, setOccupied] = useState<Occupied[]>([]);
  const [mine, setMine] = useState<Mine>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await rpcCall<Record<string, unknown>>('get_public_event_seating', {
        p_event_key: eventKey,
        p_access_code: null,
        p_device_id: getWebDeviceId(),
        p_whatsapp: whatsapp ?? null,
      });
      const row = (data ?? {}) as Record<string, unknown>;
      const on = row.ok !== false && row.active === true;
      setActive(on);
      setSeats(on && Array.isArray(row.seats) ? (row.seats as Seat[]) : []);
      setOccupied(on && Array.isArray(row.occupied) ? (row.occupied as Occupied[]) : []);
      setMine(on && row.mine && typeof row.mine === 'object' ? (row.mine as Mine) : null);
    } catch {
      setActive(false);
    } finally {
      setLoading(false);
    }
  }, [eventKey, whatsapp]);

  useEffect(() => {
    void load();
  }, [load]);

  const occupiedById = useMemo(() => {
    const map = new Map<string, Occupied>();
    for (const row of occupied) map.set(row.seatId, row);
    return map;
  }, [occupied]);

  const tables = useMemo(() => {
    const map = new Map<string, Seat[]>();
    for (const seat of seats) {
      const key = seat.tableLabel || 'Table';
      map.set(key, [...(map.get(key) ?? []), seat]);
    }
    return [...map.entries()];
  }, [seats]);

  async function pick(seatId: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const data = await rpcCall<{ ok?: boolean; reason?: string }>('claim_event_seat', {
        p_event_key: eventKey,
        p_secret_code: '',
        p_device_id: getWebDeviceId(),
        p_seat_id: seatId,
        p_whatsapp: whatsapp ?? null,
      });
      if (data?.ok !== true) {
        setError(ERRORS[String(data?.reason ?? '')] ?? 'La place n’a pas pu être retenue.');
      }
      await load();
    } catch {
      setError('La place n’a pas pu être retenue. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  if (loading || !active || seats.length === 0) return null;

  return (
    <section className="rounded-[22px] border border-[#D4AF37]/40 bg-[#10141B] p-4 space-y-4">
      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">Votre place</p>
        <h2 className="mt-1 text-lg font-semibold text-[#F5EFE3]">Plan de salle</h2>
        <p className="mt-1 text-sm leading-relaxed text-[#E9EBEF]/60">
          Touchez une place libre : elle est réservée pour vous aussitôt. Vous pouvez en changer tant qu’une autre est libre.
        </p>
      </div>

      {mine ? (
        <div className="flex items-center gap-2 rounded-2xl border border-[#4CC38A]/40 bg-[#4CC38A]/10 px-3 py-2.5">
          <span className="h-2 w-2 rounded-full bg-[#4CC38A]" />
          <p className="text-sm font-medium text-[#4CC38A]">
            Place retenue : {mine.tableLabel ?? 'Table'} · n° {mine.seatNumber ?? '—'}
          </p>
        </div>
      ) : null}

      {error ? <p className="text-sm text-[#F08A7E]">{error}</p> : null}

      {tables.map(([table, rows]) => (
        <div key={table} className="space-y-2">
          <p className="font-mono text-xs tracking-[0.14em] text-[#E9EBEF]/70">{table}</p>
          <div className="grid grid-cols-4 gap-2">
            {rows.map((seat) => {
              const taken = occupiedById.get(seat.id);
              const isMine = Boolean(taken?.mine) || mine?.seatId === seat.id;
              const disabled = Boolean(taken && !isMine) || busy;
              return (
                <button
                  key={seat.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => void pick(seat.id)}
                  className={[
                    'min-h-[58px] rounded-2xl border px-1 py-2 text-center transition',
                    isMine
                      ? 'border-[#4CC38A] bg-[#4CC38A]/15 text-[#4CC38A]'
                      : taken
                        ? 'border-white/5 bg-white/[0.03] text-[#E9EBEF]/35'
                        : 'border-[#D4AF37]/35 bg-[#0B0E13] text-[#F5EFE3] hover:border-[#D4AF37]',
                    disabled && !isMine ? 'cursor-not-allowed' : '',
                  ].join(' ')}
                >
                  <span className="block text-base font-semibold">{seat.number}</span>
                  <span className="block truncate text-[10px] leading-tight opacity-80">
                    {isMine ? 'Vous' : taken ? 'Occupée' : 'Libre'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
