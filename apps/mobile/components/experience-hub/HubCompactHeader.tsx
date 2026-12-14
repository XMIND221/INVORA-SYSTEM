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
        <View style={styles.backBtn}>
          <InvoraIcon name="chevron-back" size={16} color={colors.foreground} />
        </View>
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
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(157,136,230,0.22)',
    paddingBottom: spacing.sm,
  },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  module: {
    flex: 1,
    textAlign: 'right',
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
}));
