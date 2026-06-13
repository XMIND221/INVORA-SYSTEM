import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, gradients, radius, spacing } from '@/constants/theme';

export function EventOsEmptyHero({
  onCreate,
  creating,
}: {
  onCreate: () => void;
  creating?: boolean;
}) {
  return (
    <View style={styles.wrap}>
      <LinearGradient colors={[...gradients.hero]} style={StyleSheet.absoluteFill} />
      <View style={styles.iconWrap}>
        <Ionicons name="sparkles" size={22} color={colors.foreground} />
      </View>
      <Text style={styles.title}>Tout part d'une Mother Card.</Text>
      <Text style={styles.body}>
        Créez votre premier événement. INVORA orchestre invitations, billets, scans, équipe et
        revenus depuis un seul endroit.
      </Text>
      <PressableClean style={styles.cta} onPress={onCreate} disabled={creating}>
        <Ionicons name="add" size={18} color={colors.primaryForeground} />
        <Text style={styles.ctaTxt}>
          {creating ? 'Ouverture…' : 'Créer ma première Mother Card'}
        </Text>
      </PressableClean>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: spacing.xl,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    padding: spacing.xl,
    alignItems: 'center',
    overflow: 'hidden',
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    marginTop: spacing.lg,
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    textAlign: 'center',
    color: colors.foreground,
    letterSpacing: -0.3,
  },
  body: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    color: colors.mutedForeground,
  },
  cta: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.foreground,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.pill,
  },
  ctaTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.primaryForeground,
  },
});
