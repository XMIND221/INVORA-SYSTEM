import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { listEventGuests } from '@/services/inviter-guest.service';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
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

  return (
    <View style={styles.wrap}>
      <Text style={styles.progress}>
        {row.issued}/{row.configured} enregistré{row.issued !== 1 ? 's' : ''} · {row.label}
      </Text>

      <View style={styles.section}>
        <AddGuestPanel
          eventId={eventId}
          defaultAccessCode={row.code}
          registerOnly
          compact
          hideTypeChips
          onAdded={afterChange}
        />
        {guests.length > 0 ? (
          <GuestListPanel guests={guests} lockedFilter={row.code} quiet />
        ) : (
          <Text style={styles.emptyList}>Aucun invité enregistré pour {row.label}.</Text>
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  progress: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  section: { gap: spacing.sm },
  emptyList: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
}));
