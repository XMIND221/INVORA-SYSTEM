import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatCredits } from '@/lib/invora-credits';
import { hapticSelection } from '@/lib/haptics';
import { claimTestCredits } from '@/services/credit-purchase.service';

const PRESETS = [50, 150, 500] as const;

type Props = {
  enabled: boolean;
  onGranted?: () => void;
};

/** Recharge instantanée — comptes test uniquement (QA, tous les parcours). */
export function TestCreditRechargePanel({ enabled, onGranted }: Props) {
  useTheme();
  const [busy, setBusy] = useState<number | null>(null);

  if (!enabled) return null;

  async function grant(qty: number) {
    if (busy != null) return;
    hapticSelection();
    setBusy(qty);
    try {
      const result = await claimTestCredits(qty);
      onGranted?.();
      Alert.alert(
        'Crédits test',
        `+${formatCredits(result.credits)} crédits. Solde : ${formatCredits(result.balanceAfter)}.`,
      );
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Recharge test impossible.';
      const message = raw.includes('test_credit_daily_cap')
        ? 'Plafond du jour atteint (2 000 crédits test).'
        : raw.includes('not_test_account')
          ? 'Ce compte n’est pas un compte test.'
          : raw;
      Alert.alert('Erreur', message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.root}>
      <Text style={styles.kicker}>Compte test</Text>
      <Text style={styles.title}>Recharger en test</Text>
      <Text style={styles.body}>
        Crédits instantanés, sans Bictorys. Pour créer, inviter, scanner et vendre sur tous les
        parcours.
      </Text>
      <View style={styles.row}>
        {PRESETS.map((qty) => {
          const loading = busy === qty;
          return (
            <Pressable
              key={qty}
              onPress={() => void grant(qty)}
              disabled={busy != null}
              style={({ pressed }) => [
                styles.btn,
                busy != null && styles.btnOff,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Ajouter ${qty} crédits test`}
            >
              {loading ? (
                <ActivityIndicator color={colors.gold} />
              ) : (
                <Text style={styles.btnText}>+{qty}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    padding: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.3)',
    backgroundColor: colors.card,
    gap: 8,
  },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.sm,
  },
  btn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.45)',
    backgroundColor: '#0B0E13',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnOff: {
    opacity: 0.55,
  },
  btnText: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 15,
    letterSpacing: 0.4,
    color: colors.gold,
  },
  pressed: {
    opacity: 0.78,
  },
}));
