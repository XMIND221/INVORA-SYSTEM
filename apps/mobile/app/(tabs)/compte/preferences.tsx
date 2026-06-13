import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function ComptePreferencesScreen() {
  const router = useRouter();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen title="Paramètres">
      <PressableClean
        style={styles.row}
        onPress={() => router.push('/public/scanner')}
      >
        <Ionicons name="scan-outline" size={20} color={colors.foreground} />
        <View style={styles.body}>
          <Text style={styles.label}>Accès scanner staff</Text>
          <Text style={styles.meta}>Code reçu de l'organisateur</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
      </PressableClean>

      <View style={styles.versionCard}>
        <Text style={styles.versionLabel}>Version</Text>
        <Text style={styles.versionValue}>{version}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    minHeight: 56,
  },
  body: { flex: 1 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  meta: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  versionCard: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  versionLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  versionValue: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
});
