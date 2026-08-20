import { StyleSheet, Text, View } from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function SuccessState({ title, message }: { title: string; message?: string }) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <InvoraIcon name="checkmark-circle" size={40} color={colors.success} variant="filled" />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.msg}>{message}</Text> : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
    textAlign: 'center',
  },
  msg: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
