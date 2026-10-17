import { useMemo, useState, useEffect } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { PremiumEmptyState } from '@/components/states/PremiumEmptyState';
import { accessVisualForCode } from '@/lib/inviter-access-visuals';
import { EMPTY_PRESETS } from '@/lib/empty-state-presets';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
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
  /** Le parent affiche déjà le titre (onglet Liste). */
  hideTitle?: boolean;
};

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.slice(0, 1)}${parts[parts.length - 1]!.slice(0, 1)}`.toUpperCase();
}

function statusColor(status: string): string {
  if (status === 'created' || status === 'pending') return colors.warning;
  if (status === 'claimed' || status === 'scanned' || status === 'downloaded') return colors.success;
  if (status === 'sent' || status === 'distributed' || status === 'opened') return colors.accentText;
  return colors.textSecondary;
}

export function GuestListPanel({ guests, onAddGuest, lockedFilter, quiet, hideTitle }: Props) {
  useTheme();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>(lockedFilter ?? 'all');

  useEffect(() => {
    if (lockedFilter) setFilter(lockedFilter);
  }, [lockedFilter]);

  const typeFilters = useMemo(() => {
    const codes = new Map<string, { label: string; count: number }>();
    for (const g of guests) {
      const hit = codes.get(g.accessTypeCode);
      if (hit) hit.count += 1;
      else codes.set(g.accessTypeCode, { label: g.accessLabel, count: 1 });
    }
    return Array.from(codes.entries()).map(([code, v]) => ({ code, ...v }));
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

  const showSearch = !quiet && guests.length >= 3;
  const showFilters = !quiet && !lockedFilter && typeFilters.length > 1;

  return (
    <View style={styles.wrap}>
      {!quiet && !hideTitle ? (
        <View style={styles.head}>
          <Text style={styles.title}>Invités enregistrés</Text>
          <Text style={styles.subtitle}>
            {guests.length} personne{guests.length > 1 ? 's' : ''} · le statut indique si l’invitation est partie
          </Text>
        </View>
      ) : null}

      {!quiet && onAddGuest && guests.length > 0 ? (
        <PressableClean style={styles.addLink} onPress={onAddGuest} pressedOpacity={0.85}>
          <InvoraIcon name="person-add" size={16} color={colors.accentText} />
          <Text style={styles.addLinkTxt}>Ajouter quelqu’un</Text>
        </PressableClean>
      ) : null}

      {showSearch ? (
        <TextInput
          style={styles.search}
          placeholder="Rechercher un nom ou un numéro…"
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
      ) : null}

      {showFilters ? (
        <View style={styles.filters}>
          <FilterChip
            label={`Tous · ${guests.length}`}
            active={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          {typeFilters.map((t) => (
            <FilterChip
              key={t.code}
              label={`${t.label} · ${t.count}`}
              active={filter === t.code}
              onPress={() => setFilter(t.code)}
            />
          ))}
        </View>
      ) : null}

      {guests.length === 0 ? (
        <PremiumEmptyState {...EMPTY_PRESETS.guests} onAction={onAddGuest} />
      ) : filtered.length === 0 ? (
        <Text style={styles.empty}>Aucun nom ne correspond. Essayez un prénom ou les derniers chiffres du téléphone.</Text>
      ) : (
        filtered.map((guest) => {
          const visual = accessVisualForCode(guest.accessTypeCode);
          const tone = statusColor(guest.status);
          return (
            <View key={guest.id} style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: `${visual.accent}22` }]}>
                <Text style={[styles.avatarTxt, { color: visual.accent }]}>{initials(guest.guestName)}</Text>
              </View>
              <View style={styles.rowMain}>
                <Text style={styles.name} numberOfLines={1}>
                  {guest.guestName}
                </Text>
                <Text style={styles.meta} numberOfLines={1}>
                  {guest.accessLabel}
                  {guest.phone ? ` · ${guest.phone}` : ''}
                </Text>
              </View>
              <View style={styles.rowEnd}>
                <Text style={[styles.status, { color: tone }]}>{guest.statusLabel}</Text>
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
  wrap: { gap: spacing.sm },
  head: { gap: 4, marginBottom: spacing.xs },
  title: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  addLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
  },
  addLinkTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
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
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderStrong,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.4,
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
