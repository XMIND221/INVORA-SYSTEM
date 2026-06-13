import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type IonIcon = keyof typeof Ionicons.glyphMap;

export function EventOsMenuGroup({ children }: { children: ReactNode }) {
  return <View style={styles.group}>{children}</View>;
}

export function EventOsMenuRow({
  icon,
  label,
  hint,
  onPress,
  destructive,
}: {
  icon: IonIcon;
  label: string;
  hint?: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <PressableClean style={styles.row} onPress={onPress}>
      <Ionicons
        name={icon}
        size={16}
        color={destructive ? colors.destructive : colors.mutedForeground}
      />
      <Text style={[styles.label, destructive && styles.destructive]}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      <Ionicons name="chevron-forward" size={14} color={colors.mutedForeground} />
    </PressableClean>
  );
}

const styles = StyleSheet.create({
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
});
