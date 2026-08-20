import { Image, Platform, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { fonts } from '@/constants/theme';

type Props = {
  /** Hauteur du symbole / lockup (px). */
  size?: number;
  /** `symbole` = icône ∞ · `lockup` = symbole + INVORA */
  variant?: 'symbole' | 'lockup';
  serial?: string | null;
  subtitle?: string | null;
  ink?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Marque Mother Card — lockup seul, sans cadre ni plaque.
 */
export function MotherCardInvoraMark({
  size = 38,
  variant = 'lockup',
  serial,
  subtitle,
  ink = 'rgba(245,240,230,0.96)',
  style,
}: Props) {
  const source = variant === 'lockup' ? INVORA_BRAND.logoLockup : INVORA_BRAND.symbole;
  const width = variant === 'lockup' ? Math.round(size * (1024 / 576)) : size;
  const showMeta = Boolean(serial || subtitle);

  return (
    <View style={[styles.wrap, style]} pointerEvents="none">
      <Image
        source={source}
        style={[
          {
            width,
            height: size,
            resizeMode: 'contain',
          },
          styles.markImage,
        ]}
        accessible={false}
      />
      {showMeta ? (
        <View style={styles.meta}>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: ink }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
          {serial ? (
            <Text style={[styles.serial, { color: ink }]} numberOfLines={1}>
              {serial}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  markImage: {
    ...Platform.select({
      ios: {
        shadowColor: INVORA_BRAND_COLORS.orClair,
        shadowOpacity: 0.55,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 0 },
      },
      default: {},
    }),
  },
  meta: {
    gap: 2,
    minWidth: 0,
    flexShrink: 1,
  },
  subtitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    opacity: 0.9,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  serial: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 0.6,
    opacity: 0.88,
    textShadowColor: 'rgba(0,0,0,0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
});
