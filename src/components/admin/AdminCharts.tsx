/** Graphiques admin — SVG, données RPC uniquement, aucune estimation. */

export type DayCount = { day: string; count: number };
export type DayMoney = {
  day: string;
  volume?: number;
  grossFcfa?: number;
  commissionFcfa?: number;
  venueFcfa?: number;
  paytechFcfa?: number;
};
export type SplitSlice = { label: string; value: number; color: string };

function dayKey(raw: string): string {
  return raw.slice(0, 10);
}

function labelDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso.slice(5);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function fillDailyCounts(rows: DayCount[] | undefined, days = 30): DayCount[] {
  const map = new Map<string, number>();
  for (const row of rows ?? []) {
    const key = dayKey(String(row.day ?? ''));
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + Number(row.count ?? 0));
  }
  const out: DayCount[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, count: map.get(key) ?? 0 });
  }
  return out;
}

export function fillDailyMoney(rows: DayMoney[] | undefined, days = 30): DayMoney[] {
  const map = new Map<string, DayMoney>();
  for (const row of rows ?? []) {
    const key = dayKey(String(row.day ?? ''));
    if (!key) continue;
    const prev = map.get(key);
    map.set(key, {
      day: key,
      volume: (prev?.volume ?? 0) + Number(row.volume ?? 0),
      grossFcfa: (prev?.grossFcfa ?? 0) + Number(row.grossFcfa ?? 0),
      commissionFcfa: (prev?.commissionFcfa ?? 0) + Number(row.commissionFcfa ?? 0),
      venueFcfa: (prev?.venueFcfa ?? 0) + Number(row.venueFcfa ?? 0),
      paytechFcfa: (prev?.paytechFcfa ?? 0) + Number(row.paytechFcfa ?? 0),
    });
  }
  const out: DayMoney[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push(
      map.get(key) ?? {
        day: key,
        volume: 0,
        grossFcfa: 0,
        commissionFcfa: 0,
        venueFcfa: 0,
        paytechFcfa: 0,
      },
    );
  }
  return out;
}

export function AdminBarChart({
  data,
  color = '#c4a574',
  empty = 'Aucune donnée sur 30 jours',
}: {
  data: DayCount[];
  color?: string;
  empty?: string;
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  if (data.length === 0 || total === 0) {
    return <p className="text-xs text-[var(--admin-muted)]">{empty}</p>;
  }
  const ticks = [data[0], data[Math.floor(data.length / 2)], data[data.length - 1]];

  return (
    <div>
      <div className="flex h-28 items-end gap-px">
        {data.map((d) => (
          <div
            key={d.day}
            title={`${labelDay(d.day)} : ${d.count.toLocaleString('fr-FR')}`}
            className="min-w-0 flex-1 rounded-t-sm"
            style={{
              height: `${Math.max(d.count > 0 ? 6 : 2, (d.count / max) * 100)}%`,
              backgroundColor: color,
              opacity: d.count > 0 ? 0.88 : 0.18,
            }}
          />
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[10px] text-[var(--admin-muted)]">
        {ticks.map((t) => (
          <span key={t.day}>{labelDay(t.day)}</span>
        ))}
      </div>
      <p className="mt-1 text-xs text-[var(--admin-muted)]">
        Total 30 j · {total.toLocaleString('fr-FR')}
      </p>
    </div>
  );
}

export function AdminSplitChart({
  slices,
  empty = 'Aucune donnée',
}: {
  slices: SplitSlice[];
  empty?: string;
}) {
  const total = slices.reduce((s, x) => s + Math.max(0, x.value), 0);
  if (total <= 0) {
    return <p className="text-xs text-[var(--admin-muted)]">{empty}</p>;
  }

  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-white/5">
        {slices.map((s) =>
          s.value > 0 ? (
            <div
              key={s.label}
              title={`${s.label} : ${s.value.toLocaleString('fr-FR')}`}
              style={{ width: `${(s.value / total) * 100}%`, backgroundColor: s.color }}
            />
          ) : null,
        )}
      </div>
      <ul className="mt-3 space-y-1.5">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-[var(--admin-muted)]">
              <span className="size-2 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
            <span className="tabular-nums text-[var(--admin-fg)]">
              {s.value.toLocaleString('fr-FR')}
              {total > 0 ? (
                <span className="ml-1 text-[var(--admin-muted)]">
                  {Math.round((s.value / total) * 100)} %
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AdminMoneyChart({
  data,
  field = 'grossFcfa',
  color = '#c4a574',
  empty = 'Aucune encaissement sur la période',
}: {
  data: DayMoney[];
  field?: keyof Pick<DayMoney, 'grossFcfa' | 'commissionFcfa' | 'venueFcfa' | 'volume'>;
  color?: string;
  empty?: string;
}) {
  const series = data.map((d) => ({ day: d.day, count: Number(d[field] ?? 0) }));
  return <AdminBarChart data={series} color={color} empty={empty} />;
}
