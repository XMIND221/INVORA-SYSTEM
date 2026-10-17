import { useMemo, useState } from 'react';
import { LayoutChangeEvent, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type AdminTrendPoint = { day: string; value: number };

function dayKey(raw: string): string {
  return String(raw ?? '').slice(0, 10);
}

function fillDays(rows: AdminTrendPoint[], days = 30): AdminTrendPoint[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const key = dayKey(row.day);
    if (!key) continue;
    map.set(key, (map.get(key) ?? 0) + Number(row.value ?? 0));
  }
  const out: AdminTrendPoint[] = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, value: map.get(key) ?? 0 });
  }
  return out;
}

function labelDay(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso.slice(5);
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

type Props = {
  title: string;
  points: AdminTrendPoint[];
  color?: string;
  empty?: string;
};

/** Courbe 30 jours — SVG, données serveur uniquement. */
export function AdminTrendChart({
  title,
  points,
  color = '#C9A227',
  empty = 'Aucun volume sur 30 jours',
}: Props) {
  useTheme();
  const [width, setWidth] = useState(0);
  const height = 108;
  const filled = useMemo(() => fillDays(points), [points]);
  const max = Math.max(1, ...filled.map((p) => p.value));
  const total = filled.reduce((sum, p) => sum + p.value, 0);

  function onLayout(e: LayoutChangeEvent) {
    const next = Math.round(e.nativeEvent.layout.width);
    if (next > 0 && next !== width) setWidth(next);
  }

  const path = useMemo(() => {
    if (width < 8 || filled.length < 2) return { line: '', area: '' };
    const last = filled.length - 1;
    const coords = filled.map((p, i) => {
      const x = (i / last) * width;
      const y = height - (p.value / max) * (height - 8) - 4;
      return { x, y };
    });
    const line = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const area = `${line} L${width},${height} L0,${height} Z`;
    return { line, area };
  }, [filled, height, max, width]);

  const ticks = [filled[0], filled[Math.floor(filled.length / 2)], filled[filled.length - 1]];
  const gradId = `admin-trend-${title.replace(/\s+/g, '-')}`;

  return (
    <View style={styles.card} onLayout={onLayout}>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.total}>{total.toLocaleString('fr-FR')}</Text>
      </View>
      {total === 0 ? <Text style={styles.empty}>{empty}</Text> : null}
      {width > 0 ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={color} stopOpacity={0.35} />
              <Stop offset="1" stopColor={color} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>
          {path.area ? <Path d={path.area} fill={`url(#${gradId})`} /> : null}
          {path.line ? (
            <Path d={path.line} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />
          ) : null}
        </Svg>
      ) : (
        <View style={{ height }} />
      )}
      <View style={styles.ticks}>
        {ticks.map((t) =>
          t ? (
            <Text key={t.day} style={styles.tick}>
              {labelDay(t.day)}
            </Text>
          ) : null,
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: 6,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  total: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  ticks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tick: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.textMuted,
  },
}));
