import { useMemo, useState, useEffect } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { PremiumEmptyState } from '@/components/states/PremiumEmptyState';
import { accessVisualForCode } from '@/lib/inviter-access-visuals';
import { EMPTY_PRESETS } from '@/lib/empty-state-presets';
import type { EventGuestListItem } from '@/services/inviter-guest.service';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Filter = 'all' | string;

type Props = {
  guests: EventGuestListItem[];
  onAddGuest?: () => void;
  lockedFilter?: string;
  /** Liste sans titre ni recherche — sous le formulaire. */
  quiet?: boolean;
};

export function GuestListPanel({ guests, onAddGuest, lockedFilter, quiet }: Props) {
  useTheme();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>(lockedFilter ?? 'all');

  useEffect(() => {
    if (lockedFilter) setFilter(lockedFilter);
  }, [lockedFilter]);

  const typeFilters = useMemo(() => {
    const codes = new Map<string, string>();
    for (const g of guests) {
      if (!codes.has(g.accessTypeCode)) codes.set(g.accessTypeCode, g.accessLabel);
    }
    return Array.from(codes.entries()).map(([code, label]) => ({ code, label }));
  }, [guests]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return guests.filter((g) => {
      if (filter !== 'all' && g.accessTypeCode !== filter) return false;
      if (!q) return true;
      return (
        g.guestName.toLowerCase().includes(q) ||
        g.phone.includes(q) ||
        (g.email ?? '').toLowerCase().includes(q) ||
        g.accessLabel.toLowerCase().includes(q)
      );
    });
  }, [guests, search, filter]);

  const showSearch = !quiet && guests.length >= 8;
  const showFilters = !quiet && !lockedFilter && typeFilters.length > 1;

  return (
    <View style={styles.wrap}>
      {!quiet ? <Text style={styles.title}>Liste des invités</Text> : null}
      {showSearch ? (
        <TextInput
          style={styles.search}
          placeholder="Rechercher nom, téléphone…"
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      ) : null}

      {showFilters ? (
        <View style={styles.filters}>
          <FilterChip label="Tous" active={filter === 'all'} onPress={() => setFilter('all')} />
          {typeFilters.map((t) => (
            <FilterChip
              key={t.code}
              label={t.label}
              active={filter === t.code}
              onPress={() => setFilter(t.code)}
            />
          ))}
        </View>
      ) : null}

      {guests.length === 0 ? (
        <PremiumEmptyState {...EMPTY_PRESETS.invitations} onAction={onAddGuest} />
      ) : filtered.length === 0 ? (
        <Text style={styles.empty}>Aucun invité ne correspond à votre recherche.</Text>
      ) : (
        filtered.map((guest) => {
          const visual = accessVisualForCode(guest.accessTypeCode);
          return (
            <View key={guest.id} style={styles.row}>
              <View style={[styles.accent, { backgroundColor: visual.accent }]} />
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>
                  {guest.guestName}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {guest.phone}
                  {guest.email ? ` · ${guest.email}` : ''}
                </Text>
              </View>
              <View style={styles.rowEnd}>
                {!quiet ? (
                  <Text style={[styles.badgeText, { color: visual.accent }]}>{guest.accessLabel}</Text>
                ) : null}
                <Text style={styles.status}>{guest.statusLabel}</Text>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

function FilterChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      pressedOpacity={0.88}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 0 },
  title: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: -0.3,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  search: {
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 10,
    padding: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  chipActive: {
    borderBottomColor: colors.textPrimary,
  },
  chipText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  chipTextActive: {
    fontFamily: fonts.sansSemiBold,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  accent: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 2,
  },
  rowMain: { flex: 1, gap: 3, minWidth: 0 },
  name: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  rowEnd: { alignItems: 'flex-end', gap: 4 },
  badgeText: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  status: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    paddingVertical: spacing.md,
  },
}));
