import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { IconWell } from '@/components/ux/IconWell';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { PressableClean } from '@/components/PressableClean';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function EventOsMenuGroup({ children }: { children: ReactNode }) {
  useTheme();
  return <View style={styles.group}>{children}</View>;
}

export function EventOsMenuRow({
  icon,
  label,
  hint,
  onPress,
  destructive,
}: {
  icon: InvoraIconName;
  label: string;
  hint?: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  const tone = destructive ? colors.destructive : colors.gold;
  return (
    <PressableClean style={styles.row} onPress={onPress}>
      <IconWell size={32} accent={tone}>
        <InvoraIcon name={icon} size={16} color={tone} variant="filled" />
      </IconWell>
      <Text style={[styles.label, destructive && styles.destructive]}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <InvoraIcon name="chevron-forward" size={14} color={colors.mutedForeground} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  group: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    flex: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  destructive: { color: colors.destructive },
}));
