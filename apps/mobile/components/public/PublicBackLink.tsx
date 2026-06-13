import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, spacing } from '@/constants/theme';

export function PublicBackLink({ label = 'Retour' }: { label?: string }) {
  const router = useRouter();

  return (
    <PressableClean
      style={styles.wrap}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/public' as never))}
      pressedOpacity={0.8}
    >
      <Ionicons name="chevron-back" size={18} color={colors.mutedForeground} />
      <Text style={styles.text}>{label}</Text>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: spacing.sm,
  },
  text: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.mutedForeground },
});
