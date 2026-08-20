/**
 * Bornes de dates Explorer — calculées en timezone device, exposées en ISO TIMESTAMPTZ.
 */

export type ExplorerDatePreset =
  | 'none'
  | 'today'
  | 'tomorrow'
  | 'weekend'
  | 'week'
  | 'custom';

export type ExplorerDateBounds = {
  startAt: string | null;
  endAt: string | null;
};

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

function endOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

/** Lundi 00:00 de la semaine locale contenant `ref`. */
function startOfWeekMonday(ref: Date): Date {
  const day = ref.getDay(); // 0 dimanche
  const diff = day === 0 ? -6 : 1 - day;
  return startOfLocalDay(addDays(ref, diff));
}

function endOfWeekSunday(ref: Date): Date {
  return endOfLocalDay(addDays(startOfWeekMonday(ref), 6));
}

/** Samedi–dimanche de ce week-end (si déjà sam/dim → week-end courant). */
function weekendBounds(ref: Date): { start: Date; end: Date } {
  const day = ref.getDay();
  if (day === 6) {
    return { start: startOfLocalDay(ref), end: endOfLocalDay(addDays(ref, 1)) };
  }
  if (day === 0) {
    return { start: startOfLocalDay(addDays(ref, -1)), end: endOfLocalDay(ref) };
  }
  const toSat = 6 - day;
  const sat = addDays(ref, toSat);
  return { start: startOfLocalDay(sat), end: endOfLocalDay(addDays(sat, 1)) };
}

function parseYmd(ymd: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd.trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(y, mo, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo || dt.getDate() !== d) return null;
  return dt;
}

export function toYmdLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Calcule startAt/endAt ISO pour un preset.
 * `now` injectable pour les tests.
 */
export function resolveExplorerDateBounds(
  preset: ExplorerDatePreset,
  options?: {
    customStartYmd?: string | null;
    customEndYmd?: string | null;
    now?: Date;
  },
): ExplorerDateBounds {
  if (preset === 'none') return { startAt: null, endAt: null };

  const now = options?.now ?? new Date();

  if (preset === 'today') {
    return {
      startAt: startOfLocalDay(now).toISOString(),
      endAt: endOfLocalDay(now).toISOString(),
    };
  }

  if (preset === 'tomorrow') {
    const t = addDays(now, 1);
    return {
      startAt: startOfLocalDay(t).toISOString(),
      endAt: endOfLocalDay(t).toISOString(),
    };
  }

  if (preset === 'weekend') {
    const w = weekendBounds(now);
    return { startAt: w.start.toISOString(), endAt: w.end.toISOString() };
  }

  if (preset === 'week') {
    return {
      startAt: startOfWeekMonday(now).toISOString(),
      endAt: endOfWeekSunday(now).toISOString(),
    };
  }

  // custom
  const startRaw = options?.customStartYmd?.trim() || null;
  const endRaw = options?.customEndYmd?.trim() || null;
  if (!startRaw && !endRaw) return { startAt: null, endAt: null };

  let startD = startRaw ? parseYmd(startRaw) : null;
  let endD = endRaw ? parseYmd(endRaw) : null;
  if (startD && endD && startD > endD) {
    const t = startD;
    startD = endD;
    endD = t;
  }

  return {
    startAt: startD ? startOfLocalDay(startD).toISOString() : null,
    endAt: endD ? endOfLocalDay(endD).toISOString() : null,
  };
}

export const EXPLORER_DATE_PRESET_LABEL: Record<Exclude<ExplorerDatePreset, 'none'>, string> = {
  today: "Aujourd'hui",
  tomorrow: 'Demain',
  weekend: 'Ce week-end',
  week: 'Cette semaine',
  custom: 'Personnalisé',
};
