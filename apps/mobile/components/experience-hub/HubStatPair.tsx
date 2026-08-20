import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function HubStatPair({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.cell}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export function HubStatRow({ children }: { children: ReactNode }) {
  useTheme();
  return <View style={styles.row}>{children}</View>;
}

const styles = createThemedStyles(() => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    alignItems: 'center',
  },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  label: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 9,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
