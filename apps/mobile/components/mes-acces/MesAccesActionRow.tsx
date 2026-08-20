import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  label: string;
  subtitle: string;
  icon: InvoraIconName;
  accent?: string;
  onPress: () => void;
  active?: boolean;
};

export function MesAccesActionRow({ label, subtitle, icon, accent = colors.accent, onPress, active }: Props) {
  useTheme();
  return (
    <PressableClean
      style={[styles.row, active && { borderColor: accent, backgroundColor: `${accent}10` }]}
      onPress={onPress}
      pressedOpacity={0.92}
    >
      <View style={[styles.icon, { backgroundColor: `${accent}18`, borderColor: `${accent}44` }]}>
        <InvoraIcon name={icon} size={20} color={accent} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.sub}>{subtitle}</Text>
      </View>
      <InvoraIcon name="chevron-forward" size={18} color={colors.mutedForeground} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm + 2,
    minHeight: 64,
  },
  icon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  sub: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
