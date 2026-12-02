import { useQuery } from '@tanstack/react-query';
import { Text, View } from 'react-native';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { SeatingPlanOption } from '@/lib/seating-plan-option';
import { fetchEventSeatClaims } from '@/services/seating-claims.service';

type Props = {
  eventId: string;
  option: SeatingPlanOption;
};

/** Vue organisateur : qui a déjà retenu quelle place. */
export function SeatingClaimsStrip({ eventId, option }: Props) {
  useTheme();
  const live = option.choice === 'selected' && option.paymentStatus === 'confirmed';
  const query = useQuery({
    queryKey: ['event-seat-claims', eventId],
    queryFn: () => fetchEventSeatClaims(eventId),
    enabled: live && !!eventId,
    refetchInterval: live ? 12_000 : false,
    staleTime: 8_000,
  });

  if (!live) return null;

  const rows = query.data ?? [];
  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>Places retenues</Text>
      {rows.length === 0 ? (
        <Text style={styles.empty}>Aucun invité n’a encore choisi de place.</Text>
      ) : (
        rows.slice(0, 12).map((row) => (
          <Text key={row.seatId} style={styles.row} numberOfLines={1}>
            {row.guestName} · {row.tableLabel ?? 'Table'} n°{row.seatNumber ?? '—'} · {row.accessCode}
          </Text>
        ))
      )}
      {rows.length > 12 ? (
        <Text style={styles.more}>+{rows.length - 12} autres</Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    marginHorizontal: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    gap: 4,
  },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  row: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textPrimary,
  },
  more: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
}));
