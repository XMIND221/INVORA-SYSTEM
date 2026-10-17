import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { fonts } from '@/constants/theme';

type Props = {
  /** Hauteur du symbole / lockup (px). */
  size?: number;
  /** `symbole` = aigle · `lockup` = aigle + INVORA */
  variant?: 'symbole' | 'lockup';
  serial?: string | null;
  subtitle?: string | null;
  ink?: string;
  /** Accent de la carte — voile sur le faucon, le dessin reste celui du pack. */
  tint?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Marque Mother Card — assets pack contraste plein (Braise), sans cadre.
 */
export function MotherCardInvoraMark({
  size = 38,
  variant = 'lockup',
  serial,
  subtitle,
  ink = 'rgba(245,240,230,0.96)',
  tint,
  style,
}: Props) {
  const source = variant === 'lockup' ? INVORA_BRAND.logoLockupCard : INVORA_BRAND.symboleCard;
  const width =
    variant === 'lockup' ? Math.round(size * (2190 / 600)) : size;
  const showMeta = Boolean(serial || subtitle);

  return (
    <View style={[styles.wrap, style]} pointerEvents="none">
      <View style={{ width, height: size }}>
        <Image
          source={source}
          style={{
            width,
            height: size,
            resizeMode: 'contain',
          }}
          accessible={false}
        />
        {tint ? (
          <Image
            source={source}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width,
              height: size,
              resizeMode: 'contain',
              tintColor: tint,
              opacity: 0.55,
            }}
            accessible={false}
          />
        ) : null}
      </View>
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
