import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  moduleLabel: string;
};

/** Navigation module — retour au Hub cockpit */
export function HubCompactHeader({ eventId, moduleLabel }: Props) {
  useTheme();
  const router = useRouter();

  return (
    <View style={styles.row}>
      <PressableClean
        style={styles.back}
        onPress={() => router.push(`/(tabs)/evenements/${eventId}` as never)}
      >
        <InvoraIcon name="chevron-back" size={18} color={colors.foreground} />
        <Text style={styles.backTxt}>Retour au Hub</Text>
      </PressableClean>
      <Text style={styles.module}>{moduleLabel}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  backTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  module: {
    flex: 1,
    textAlign: 'right',
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
}));
