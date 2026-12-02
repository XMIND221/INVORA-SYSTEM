import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { feedback } from '@/lib/feedback';
import {
  decideAccessCancellation,
  listEventCancellationRequests,
} from '@/services/access-cancellation.service';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function CancellationInbox({ eventId }: { eventId: string }) {
  useTheme();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ['cancellation-requests', eventId],
    queryFn: () => listEventCancellationRequests(eventId),
    retry: false,
  });

  if (query.isError || !query.data || query.data.length === 0) return null;

  async function decide(requestId: string, accept: boolean) {
    setBusyId(requestId);
    try {
      await decideAccessCancellation(requestId, accept);
      feedback.success(accept ? 'Place annulée. L’argent n’est pas renvoyé automatiquement.' : 'Demande refusée.');
      await queryClient.invalidateQueries({ queryKey: ['cancellation-requests', eventId] });
    } catch (err) {
      feedback.error(err instanceof Error ? err.message : 'Décision impossible');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Demandes d’annulation</Text>
      <Text style={styles.hint}>
        Accepter ferme l’entrée. Le remboursement de l’argent n’est pas envoyé d’ici.
      </Text>
      {query.data.map((row) => (
        <View key={row.id} style={styles.row}>
          <Text style={styles.name}>{row.holderName}</Text>
          <View style={styles.actions}>
            <PressableClean
              onPress={() => void decide(row.id, false)}
              disabled={busyId != null}
              accessibilityRole="button"
              accessibilityLabel="Refuser la demande"
              style={styles.btn}
            >
              <Text style={styles.btnText}>Refuser</Text>
            </PressableClean>
            <PressableClean
              onPress={() => void decide(row.id, true)}
              disabled={busyId != null}
              accessibilityRole="button"
              accessibilityLabel="Accepter et fermer l’entrée"
              style={styles.btn}
            >
              <Text style={styles.btnText}>Accepter</Text>
            </PressableClean>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() =>
  StyleSheet.create({
    wrap: {
      marginTop: spacing.md,
      padding: spacing.md,
      borderRadius: radius.md,
      backgroundColor: colors.surface,
      gap: spacing.sm,
    },
    title: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary, fontSize: 16 },
    hint: { fontFamily: fonts.sans, color: colors.textSecondary, fontSize: 13 },
    row: { gap: spacing.xs },
    name: { fontFamily: fonts.sansMedium, color: colors.textPrimary, fontSize: 14 },
    actions: { flexDirection: 'row', gap: spacing.sm },
    btn: {
      paddingVertical: spacing.xs,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.sm,
      backgroundColor: colors.accentSubtle,
    },
    btnText: { fontFamily: fonts.sansMedium, color: colors.textPrimary, fontSize: 13 },
  }),
);
