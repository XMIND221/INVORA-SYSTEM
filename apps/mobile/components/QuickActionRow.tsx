import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Action = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
};

export function QuickActionRow({ actions }: { actions: Action[] }) {
  return (
    <View style={styles.row}>
      {actions.map((a) => {
        const busy = a.disabled || a.loading;
        return (
          <PressableClean
            key={a.key}
            style={[styles.chip, busy && styles.chipBusy]}
            onPress={() => {
              if (busy) return;
              hapticLight();
              a.onPress();
            }}
            disabled={busy}
            pressedOpacity={0.88}
          >
            {a.loading ? (
              <ActivityIndicator size="small" color={colors.foreground} />
            ) : (
              <Ionicons name={a.icon} size={18} color={colors.foreground} />
            )}
            <Text style={styles.label} numberOfLines={1}>
              {a.loading ? '…' : a.label}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  chipBusy: { opacity: 0.5 },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
  },
});
