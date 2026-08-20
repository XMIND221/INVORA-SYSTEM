import { useRouter, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadingRule } from '@/components/ux/FadingRule';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAgendaMerged } from '@/hooks/useAgendaMerged';
import { agendaItemDayKey, type AgendaItem } from '@/lib/agenda-merge';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Mode = 'agenda' | 'calendar';

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatDayLabel(day: Date, now: Date): string {
  if (isSameDay(day, now)) return "Aujourd'hui";
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (isSameDay(day, tomorrow)) return 'Demain';
  return day.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

function AgendaItemCard({ item, onPress }: { item: AgendaItem; onPress: () => void }) {
  const a11yExtra =
    item.origin === 'wallet' && item.accessTypeLabel ? `, ${item.accessTypeLabel}` : '';

  return (
    <PressableClean
      onPress={onPress}
      pressedOpacity={0.92}
      accessibilityRole="button"
      accessibilityLabel={`${item.title}, ${item.typeLabel}${a11yExtra}, ${item.dateLabel}`}
    >
      <SurfaceCard flat style={styles.eventCard}>
        <View style={styles.eventTop}>
          <Badge label={item.typeLabel} tone={item.typeTone} />
          {item.allDay ? <Badge label="Journée" tone="neutral" /> : null}
          {item.origin === 'wallet' && item.accessTypeLabel ? (
            <Badge label={item.accessTypeLabel} tone="neutral" />
          ) : null}
        </View>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventDate}>{item.dateLabel}</Text>
        <Text style={styles.eventTime}>{item.timeLabel}</Text>
        {item.place ? <Text style={styles.eventPlace}>{item.place}</Text> : null}
      </SurfaceCard>
    </PressableClean>
  );
}

function AgendaList({
  items,
  onOpen,
}: {
  items: AgendaItem[];
  onOpen: (item: AgendaItem) => void;
}) {
  const now = new Date();
  const today = startOfDay(now);

  const todayItems: AgendaItem[] = [];
  const upcomingItems: AgendaItem[] = [];
  const pastItems: AgendaItem[] = [];

  for (const item of items) {
    if (!item.day) continue;
    const d = startOfDay(item.day);
    if (d.getTime() === today.getTime()) todayItems.push(item);
    else if (d.getTime() > today.getTime()) upcomingItems.push(item);
    else pastItems.push(item);
  }

  const recentPast = [...pastItems].reverse().slice(0, 8).reverse();

  return (
    <View style={styles.sectionStack}>
      <View style={styles.block}>
        <SectionEyebrow mono>Aujourd&apos;hui</SectionEyebrow>
        {todayItems.length === 0 ? (
          <Text style={styles.smallHint}>Aucun événement aujourd&apos;hui.</Text>
        ) : (
          <View style={styles.list}>
            {todayItems.map((item) => (
              <AgendaItemCard key={item.key} item={item} onPress={() => onOpen(item)} />
            ))}
          </View>
        )}
      </View>

      <View style={styles.block}>
        <SectionEyebrow mono>À venir</SectionEyebrow>
        {upcomingItems.length === 0 ? (
          <Text style={styles.smallHint}>Aucun événement à venir.</Text>
        ) : (
          <View style={styles.list}>
            {upcomingItems.map((item) => (
              <AgendaItemCard key={item.key} item={item} onPress={() => onOpen(item)} />
            ))}
          </View>
        )}
      </View>

      <View style={styles.block}>
        <SectionEyebrow mono>Passés</SectionEyebrow>
        {recentPast.length === 0 ? (
          <Text style={styles.smallHint}>Aucun événement passé.</Text>
        ) : (
          <View style={styles.list}>
            {recentPast.map((item) => (
              <AgendaItemCard key={item.key} item={item} onPress={() => onOpen(item)} />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

function MonthCalendar({
  items,
  onOpen,
}: {
  items: AgendaItem[];
  onOpen: (item: AgendaItem) => void;
}) {
  const now = new Date();
  const [monthRef, setMonthRef] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(() => startOfDay(now));

  const monthLabel = monthRef.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const firstDay = new Date(monthRef.getFullYear(), monthRef.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(monthRef.getFullYear(), monthRef.getMonth() + 1, 0).getDate();

  const byDate = useMemo(() => {
    const map = new Map<string, AgendaItem[]>();
    for (const item of items) {
      const key = agendaItemDayKey(item);
      if (!key) continue;
      const list = map.get(key);
      if (list) list.push(item);
      else map.set(key, [item]);
    }
    return map;
  }, [items]);

  const selectedKey = isoDate(selectedDay);
  const selectedItems = byDate.get(selectedKey) ?? [];

  const cells: Array<{ key: string; day?: Date; inMonth: boolean }> = [];
  for (let i = 0; i < offset; i += 1) {
    cells.push({ key: `pre-${i}`, inMonth: false });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(monthRef.getFullYear(), monthRef.getMonth(), day);
    cells.push({ key: `d-${day}`, day: d, inMonth: true });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ key: `post-${cells.length}`, inMonth: false });
  }

  return (
    <View style={styles.sectionStack}>
      <SurfaceCard flat style={styles.calendarWrap}>
        <View style={styles.calendarTop}>
          <PressableClean
            style={styles.monthBtn}
            onPress={() => setMonthRef(new Date(monthRef.getFullYear(), monthRef.getMonth() - 1, 1))}
            accessibilityRole="button"
            accessibilityLabel="Mois précédent"
          >
            <Text style={styles.monthBtnLabel}>←</Text>
          </PressableClean>
          <Text style={styles.monthTitle}>{monthLabel}</Text>
          <PressableClean
            style={styles.monthBtn}
            onPress={() => setMonthRef(new Date(monthRef.getFullYear(), monthRef.getMonth() + 1, 1))}
            accessibilityRole="button"
            accessibilityLabel="Mois suivant"
          >
            <Text style={styles.monthBtnLabel}>→</Text>
          </PressableClean>
        </View>
        <View style={styles.todayRow}>
          <CtaButton
            label="Aujourd'hui"
            variant="secondary"
            size="sm"
            onPress={() => {
              const current = new Date();
              setMonthRef(new Date(current.getFullYear(), current.getMonth(), 1));
              setSelectedDay(startOfDay(current));
            }}
          />
        </View>
        <View style={styles.weekHeader}>
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((w, i) => (
            <Text key={`${w}-${i}`} style={styles.weekCell}>
              {w}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {cells.map((cell) => {
            if (!cell.day) return <View key={cell.key} style={styles.dayCell} />;
            const key = isoDate(cell.day);
            const hasEvents = (byDate.get(key)?.length ?? 0) > 0;
            const selected = key === selectedKey;
            const isToday = isSameDay(cell.day, now);
            return (
              <PressableClean
                key={cell.key}
                style={[styles.dayCell, selected && styles.dayCellSelected]}
                onPress={() => setSelectedDay(startOfDay(cell.day!))}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`${formatDayLabel(cell.day, now)}${hasEvents ? ', contient des événements' : ''}`}
              >
                <Text style={[styles.dayTxt, selected && styles.dayTxtSelected, isToday && styles.dayTxtToday]}>
                  {cell.day.getDate()}
                </Text>
                {hasEvents ? <View style={styles.dayDot} /> : null}
              </PressableClean>
            );
          })}
        </View>
      </SurfaceCard>

      <View style={styles.block}>
        <SectionEyebrow mono>{formatDayLabel(selectedDay, now)}</SectionEyebrow>
        {selectedItems.length === 0 ? (
          <Text style={styles.smallHint}>Aucun événement ce jour.</Text>
        ) : (
          <View style={styles.list}>
            {selectedItems.map((item) => (
              <AgendaItemCard key={item.key} item={item} onPress={() => onOpen(item)} />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

export function AgendaWorkspace() {
  useTheme();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>('agenda');
  const { items, loading, error, refresh, walletOffline } = useAgendaMerged();

  function openCreate() {
    router.push('/(tabs)/compte/agenda/new' as Href);
  }

  function openItem(item: AgendaItem) {
    if (item.origin === 'wallet' && item.walletAccessId) {
      router.push(`/(tabs)/wallet/${item.walletAccessId}` as Href);
      return;
    }
    if (item.personalEventId) {
      router.push(`/(tabs)/compte/agenda/${item.personalEventId}` as Href);
    }
  }

  return (
    <View style={styles.root}>
      <InvoraPageHeader
        eyebrow="Compte"
        title="Mon agenda"
        subtitle="Vos rendez-vous, billets INVORA et événements au même endroit."
        monoEyebrow
        showBrand={false}
        footer={
          <View style={styles.headerActionRow}>
            <CtaButton label="+ Ajouter" size="sm" variant="secondary" onPress={openCreate} />
          </View>
        }
      />

      {walletOffline ? (
        <Text style={styles.offlineHint} accessibilityLiveRegion="polite">
          Passes INVORA : mode hors-ligne (cache Wallet).
        </Text>
      ) : null}

      <View style={styles.modeRow}>
        <PressableClean
          style={[styles.modeChip, mode === 'agenda' && styles.modeChipActive]}
          onPress={() => setMode('agenda')}
          accessibilityRole="button"
          accessibilityState={{ selected: mode === 'agenda' }}
          accessibilityLabel="Vue Agenda"
        >
          <Text style={[styles.modeTxt, mode === 'agenda' && styles.modeTxtActive]}>Agenda</Text>
        </PressableClean>
        <PressableClean
          style={[styles.modeChip, mode === 'calendar' && styles.modeChipActive]}
          onPress={() => setMode('calendar')}
          accessibilityRole="button"
          accessibilityState={{ selected: mode === 'calendar' }}
          accessibilityLabel="Vue Calendrier"
        >
          <Text style={[styles.modeTxt, mode === 'calendar' && styles.modeTxtActive]}>Calendrier</Text>
        </PressableClean>
      </View>

      <FadingRule />

      <View style={styles.content}>
        {loading ? (
          <LoadingState message="Chargement de votre agenda…" />
        ) : error ? (
          <ErrorState
            message={error instanceof Error ? error.message : 'Impossible de charger votre agenda.'}
            onRetry={() => void refresh()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="Votre agenda est vide"
            description="Ajoutez un rendez-vous, ou achetez un billet INVORA pour le voir apparaître ici automatiquement."
            actionLabel="Créer un événement"
            onAction={openCreate}
          />
        ) : mode === 'agenda' ? (
          <AgendaList items={items} onOpen={openItem} />
        ) : (
          <MonthCalendar items={items} onOpen={openItem} />
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  headerActionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  offlineHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  modeChip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'center',
  },
  modeChipActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  modeTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textMuted,
  },
  modeTxtActive: {
    color: colors.accentText,
  },
  content: {
    minHeight: 240,
  },
  sectionStack: {
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  block: {
    gap: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  smallHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  eventCard: {
    gap: 6,
  },
  eventTop: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  eventTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  eventDate: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  eventTime: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.textSecondary,
  },
  eventPlace: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  calendarWrap: {
    gap: spacing.sm,
  },
  calendarTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  monthTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  monthBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthBtnLabel: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  todayRow: {
    alignItems: 'flex-start',
  },
  weekHeader: {
    flexDirection: 'row',
  },
  weekCell: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.textMuted,
    paddingVertical: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 6,
  },
  dayCell: {
    width: '14.2857%',
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    gap: 2,
  },
  dayCellSelected: {
    backgroundColor: colors.surfaceElevated,
  },
  dayTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  dayTxtSelected: {
    color: colors.accentText,
  },
  dayTxtToday: {
    textDecorationLine: 'underline',
  },
  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
}));
