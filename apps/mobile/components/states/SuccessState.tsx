import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing } from '@/constants/theme';

export function SuccessState({ title, message }: { title: string; message?: string }) {
  return (
    <View style={styles.wrap}>
      <Ionicons name="checkmark-circle" size={40} color={colors.success} />
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.msg}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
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
});
