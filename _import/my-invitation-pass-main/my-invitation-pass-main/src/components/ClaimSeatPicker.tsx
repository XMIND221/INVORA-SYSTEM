import { useEffect, useMemo, useState } from "react";
import { getDeviceId, messageFromError, rpc, unwrap } from "@/lib/invora";

type Seat = {
  id: string;
  tableLabel: string;
  number: number;
  accessCode: string;
  accessLabel?: string;
};

type Occupied = {
  seatId: string;
  tableLabel: string | null;
  seatNumber: number | null;
  accessCode: string;
  guestName: string;
  mine?: boolean;
};

type Props = {
  eventKey: string;
  accessCode?: string | null;
  whatsapp?: string | null;
  onSeat?: (label: string | null) => void;
};

export function ClaimSeatPicker({ eventKey, accessCode, whatsapp, onSeat }: Props) {
  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [occupied, setOccupied] = useState<Occupied[]>([]);
  const [mine, setMine] = useState<Occupied | null>(null);
  const [busy, setBusy] = useState(false);

  const occupiedMap = useMemo(() => {
    const m = new Map<string, Occupied>();
    for (const row of occupied) m.set(row.seatId, row);
    return m;
  }, [occupied]);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const raw = unwrap(
        await rpc<Record<string, unknown>>("get_public_event_seating", {
          p_event_key: eventKey,
          p_access_code: accessCode ?? null,
          p_device_id: getDeviceId(),
        }),
      );
      if (!raw || raw.ok === false) {
        setActive(false);
        return;
      }
      setActive(raw.active === true);
      const list = Array.isArray(raw.seats) ? (raw.seats as Seat[]) : [];
      setSeats(list);
      setOccupied(Array.isArray(raw.occupied) ? (raw.occupied as Occupied[]) : []);
      const nextMine = raw.mine && typeof raw.mine === "object" ? (raw.mine as Occupied) : null;
      setMine(nextMine);
      onSeat?.(
        nextMine
          ? `${nextMine.tableLabel ?? "Table"} · n° ${nextMine.seatNumber ?? "—"}`
          : null,
      );
    } catch (e) {
      setError(messageFromError(e));
      setActive(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [eventKey, accessCode]);

  async function pick(seatId: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const raw = unwrap(
        await rpc<Record<string, unknown>>("claim_event_seat", {
          p_event_key: eventKey,
          p_secret_code: "",
          p_device_id: getDeviceId(),
          p_seat_id: seatId,
          p_whatsapp: whatsapp ?? null,
        }),
      );
      if (!raw || raw.ok !== true) {
        throw new Error(String(raw?.reason || "seat_taken"));
      }
      await load();
    } catch (e) {
      const msg = messageFromError(e);
      setError(
        msg.includes("seat_taken")
          ? "Cette place vient d’être prise. Choisissez-en une autre."
          : msg.includes("wrong_zone")
            ? "Cette place n’est pas dans votre zone d’accès."
            : msg.includes("invitation_not_found")
              ? "Ouvrez d’abord votre carte avec le même téléphone."
              : msg,
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <section className="mt-6 rounded-2xl border border-border/60 bg-card/70 p-4">
        <p className="text-sm text-muted-foreground">Chargement du plan de salle…</p>
      </section>
    );
  }

  if (!active || seats.length === 0) return null;

  const byTable = new Map<string, Seat[]>();
  for (const seat of seats) {
    const key = seat.tableLabel || "Table";
    const list = byTable.get(key) ?? [];
    list.push(seat);
    byTable.set(key, list);
  }

  return (
    <section className="mt-6 space-y-4 rounded-2xl border border-border/60 bg-card/80 p-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Votre place
        </p>
        <h2 className="mt-1 text-lg font-semibold text-foreground">Plan de salle</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Vous voyez uniquement votre zone. Une place libre est réservée pour vous dès que vous la choisissez.
        </p>
      </div>

      {mine ? (
        <p className="rounded-xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300">
          Place retenue : {mine.tableLabel ?? "Table"} · n° {mine.seatNumber ?? "—"}
        </p>
      ) : null}

      {error ? <p className="text-sm text-destructive">{error}</p> : null}

      {[...byTable.entries()].map(([table, rows]) => (
        <div key={table} className="space-y-2">
          <p className="text-sm font-medium text-foreground">{table}</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {rows.map((seat) => {
              const taken = occupiedMap.get(seat.id);
              const isMine = Boolean(taken?.mine) || mine?.seatId === seat.id;
              const disabled = Boolean(taken && !isMine) || busy;
              return (
                <button
                  key={seat.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => void pick(seat.id)}
                  className={[
                    "min-h-14 rounded-xl border px-2 py-2 text-center text-sm transition",
                    isMine
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200"
                      : taken
                        ? "border-border/40 bg-muted/40 text-muted-foreground"
                        : "border-border bg-background text-foreground hover:border-foreground/40",
                    disabled && !isMine ? "cursor-not-allowed opacity-70" : "",
                  ].join(" ")}
                >
                  <span className="block font-semibold">{seat.number}</span>
                  <span className="block text-[11px] leading-tight">
                    {isMine ? "Vous" : taken ? taken.guestName : "Libre"}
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
