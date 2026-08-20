import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import type { InviterCardRecoveryRow } from '@/services/inviter-distribution-stats.service';
import { resetInviterGuestClaim } from '@/services/inviter-distribution-stats.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  rows: InviterCardRecoveryRow[];
  onResetDone?: () => void;
};

export function InviterRecoveryList({ rows, onResetDone }: Props) {
  useTheme();
  const [busyId, setBusyId] = useState<string | null>(null);

  function requestReset(row: InviterCardRecoveryRow) {
    Alert.alert(
      'Nouveau téléphone',
      `${row.guestName} pourra récupérer sa carte sur un autre appareil.\n\nPolitique crédits : le crédit déjà consommé au 1er claim n’est ni remboursé ni redébité.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Autoriser',
          onPress: () => {
            void (async () => {
              setBusyId(row.id);
              const result = await resetInviterGuestClaim(row.id);
              setBusyId(null);
              if (!result.ok) {
                Alert.alert('Impossible', 'Réessayez dans un instant.');
                return;
              }
              onResetDone?.();
            })();
          },
        },
      ],
    );
  }

  if (rows.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyTitle}>Aucune carte récupérée</Text>
        <Text style={styles.emptyHint}>
          Les invités apparaîtront ici après réclamation via le lien et le code secret.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionLabel}>Cartes récupérées</Text>
      {rows.map((row) => (
        <View key={row.id} style={styles.row}>
          <View style={styles.rowMain}>
            <Text style={styles.name}>{row.guestName}</Text>
            <Text style={styles.meta}>
              {row.claimedDate} · {row.claimedTime}
            </Text>
            {row.canReset ? (
              <Pressable
                onPress={() => requestReset(row)}
                disabled={busyId === row.id}
                hitSlop={8}
              >
                <Text style={styles.reset}>
                  {busyId === row.id ? 'Autorisation…' : 'Autoriser une nouvelle récupération'}
                </Text>
              </Pressable>
            ) : null}
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeTxt}>{row.statusLabel}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  sectionLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  rowMain: { flex: 1, minWidth: 0, gap: 2 },
  name: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  reset: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accent,
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(34,197,94,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.25)',
  },
  badgeTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    color: colors.success,
  },
  empty: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: spacing.xs,
  },
  emptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.mutedForeground,
  },
}));
