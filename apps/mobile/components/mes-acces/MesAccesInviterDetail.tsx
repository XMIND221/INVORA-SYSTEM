import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { listEventGuests } from '@/services/inviter-guest.service';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function normAccessCode(code: string): string {
  return code.trim().toLowerCase();
}

type Props = {
  eventId: string;
  row: MesAccesRow;
  onRefresh: () => void;
};

export function MesAccesInviterDetail({ eventId, row, onRefresh }: Props) {
  useTheme();
  const guestsQuery = useQuery({
    queryKey: ['event-guests', eventId],
    queryFn: () => listEventGuests(eventId),
    enabled: !!eventId,
  });

  const guests = useMemo(
    () =>
      (guestsQuery.data ?? []).filter(
        (g) => normAccessCode(g.accessTypeCode) === normAccessCode(row.code),
      ),
    [guestsQuery.data, row.code],
  );

  function afterChange() {
    onRefresh();
    void guestsQuery.refetch();
  }

  const remaining =
    row.configured > 0 ? Math.max(0, row.configured - row.issued) : null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>{row.label}</Text>
      <View style={styles.kpiRow}>
        <View style={styles.kpi}>
          <Text style={styles.kpiValue}>{row.issued}</Text>
          <Text style={styles.kpiLabel}>Inscrits</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={styles.kpiValue}>{row.configured > 0 ? row.configured : '∞'}</Text>
          <Text style={styles.kpiLabel}>Quota</Text>
        </View>
        <View style={styles.kpi}>
          <Text style={[styles.kpiValue, remaining === 0 && styles.kpiWarn]}>
            {remaining == null ? '—' : remaining}
          </Text>
          <Text style={styles.kpiLabel}>Restantes</Text>
        </View>
      </View>

      <View>
        <Text style={styles.sectionTitle}>Enregistrer un invité</Text>
        <Text style={styles.sectionHint}>
          Nom et WhatsApp suffisent. L’invitation s’envoie ensuite dans Distribuer.
        </Text>
      </View>
      <AddGuestPanel
        eventId={eventId}
        defaultAccessCode={row.code}
        registerOnly
        compact
        hideTypeChips
        onAdded={afterChange}
      />

      <Text style={styles.listTitle}>
        Liste{guests.length > 0 ? ` · ${guests.length}` : ''}
      </Text>
      {guests.length > 0 ? (
        <GuestListPanel guests={guests} lockedFilter={row.code} quiet />
      ) : (
        <Text style={styles.emptyList}>Aucun invité enregistré pour {row.label}.</Text>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  kpi: { flex: 1, gap: 2 },
  kpiValue: {
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.5,
    color: colors.textPrimary,
  },
  kpiWarn: { color: colors.warning },
  kpiLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  sectionHint: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  listTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  emptyList: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    paddingVertical: spacing.sm,
  },
}));
