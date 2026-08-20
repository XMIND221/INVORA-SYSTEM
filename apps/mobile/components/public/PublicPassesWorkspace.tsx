import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useGuestPasses } from '@/hooks/useGuestPasses';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PublicPassesWorkspace() {
  useTheme();
  const router = useRouter();
  const { data: passes, isLoading, refetch, isRefetching } = useGuestPasses();

  return (
    <View style={styles.wrap}>
      {isLoading ? (
        <ActivityIndicator color={colors.accent} style={styles.loader} />
      ) : !passes?.length ? (
        <View style={styles.empty}>
          <InvoraIcon name="wallet-outline" size={28} color={colors.mutedForeground} />
          <Text style={styles.emptyTitle}>Aucun pass enregistré</Text>
          <Text style={styles.emptyHint}>
            Réclamez votre accès via le lien reçu par l'organisateur — il apparaîtra ici sur cet
            appareil.
          </Text>
          <PressableClean
            style={styles.emptyBtn}
            onPress={() => router.push('/public/claim' as never)}
            pressedOpacity={0.9}
          >
            <Text style={styles.emptyBtnTxt}>J'ai une invitation</Text>
          </PressableClean>
        </View>
      ) : (
        <View style={styles.list}>
          {passes.map((pass) => (
            <PressableClean
              key={pass.passId}
              style={styles.row}
              onPress={() => router.push(`/public/pass?code=${encodeURIComponent(pass.reference)}` as never)}
              pressedOpacity={0.92}
            >
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle} numberOfLines={1}>
                  {pass.event.title}
                </Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {pass.holderName ?? 'Invité'} · {pass.accessTypeLabel}
                </Text>
              </View>
              <InvoraIcon name="chevron-forward" size={14} color={colors.mutedForeground} />
            </PressableClean>
          ))}
        </View>
      )}

      {passes && passes.length > 0 ? (
        <PressableClean onPress={() => void refetch()} pressedOpacity={0.85} style={styles.refresh}>
          <Text style={styles.refreshTxt}>{isRefetching ? 'Actualisation…' : 'Actualiser'}</Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  loader: { marginTop: spacing.xl },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginTop: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: colors.foreground,
    textAlign: 'center',
  },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSubtle,
    borderWidth: 1,
    borderColor: `${colors.accent}55`,
  },
  emptyBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.accentText,
  },
  list: { gap: spacing.xs, marginTop: spacing.sm },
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
  rowBody: { flex: 1, minWidth: 0 },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  rowSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: 2,
  },
  refresh: { alignItems: 'center', marginTop: spacing.lg },
  refreshTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
}));
