import { useRouter } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { useAuth } from '@/contexts/AuthContext';
import { signOut } from '@/services/auth.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function CompteSecuriteScreen() {
  const router = useRouter();
  const { user } = useAuth();

  async function onLogout() {
    try {
      await signOut();
      router.replace('/auth/enter');
    } catch {
      Alert.alert('Déconnexion', 'Réessayez.');
    }
  }

  function confirmLogout() {
    Alert.alert('Déconnexion', 'Quitter INVORA ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Quitter', style: 'destructive', onPress: () => void onLogout() },
    ]);
  }

  return (
    <Screen title="Sécurité">
      <View style={styles.card}>
        <Row icon="mail-outline" label="Email" value={user?.email ?? '—'} />
        <Row icon="shield-checkmark-outline" label="Session" value="Active" />
      </View>

      <PressableClean style={styles.logout} onPress={confirmLogout}>
        <Ionicons name="log-out-outline" size={18} color={colors.background} />
        <Text style={styles.logoutText}>Déconnexion</Text>
      </PressableClean>
    </Screen>
  );
}

function Row({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={colors.mutedForeground} />
      <View style={styles.rowBody}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowBody: { flex: 1 },
  rowLabel: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  rowValue: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  logout: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.foreground,
    borderRadius: radius.pill,
    padding: spacing.md,
    minHeight: 48,
  },
  logoutText: { color: colors.background, fontFamily: fonts.sansSemiBold, fontSize: 15 },
});
