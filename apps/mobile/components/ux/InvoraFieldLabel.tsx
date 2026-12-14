import { Image, Text, View } from 'react-native';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/** Libellé de champ aligné, précédé du symbole INVORA. */
export function InvoraFieldLabel({ children }: { children: string }) {
  const { isDark } = useTheme();
  return (
    <View style={styles.row}>
      <Image
        source={isDark ? INVORA_BRAND.symboleBlanc : INVORA_BRAND.symboleNoir}
        style={styles.mark}
        resizeMode="contain"
        accessible={false}
      />
      <Text style={styles.label}>{children}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: 8,
  },
  mark: {
    width: 14,
    height: 14,
  },
  label: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
}));
