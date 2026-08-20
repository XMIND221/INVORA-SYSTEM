import { StyleSheet, Text, View } from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  text: string;
  icon?: InvoraIconName;
};

/** Conseil contextuel discret — guide sans encombrer */
export function ContextTip({ text, icon = 'bulb' }: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <InvoraIcon name={icon} size={15} color={colors.mutedForeground} />
      <Text style={styles.text}>{text}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  text: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
  },
}));
