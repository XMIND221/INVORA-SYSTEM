import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { fonts } from '@/constants/theme';
import { buildInvoraSealQrValue } from '@/lib/invora-seal-qr';

export type InvoraSealQrVariant = 'card' | 'pass' | 'scan';

type Props = {
  /** Contenu scannable (URL signée / claim / pass). */
  value?: string | null;
  /** Serial Mother Card — génère une URL INVORA si `value` absente. */
  serial?: string | null;
  size?: number;
  /** Accent chrome (cadre / label) — ne recolore pas les modules QR. */
  accent?: string;
  /** Légende sous le sceau. `false` = masquée ; omit = défaut selon variant. */
  label?: string | false | null;
  variant?: InvoraSealQrVariant;
  style?: StyleProp<ViewStyle>;
};

const IVORY = '#F5EFE0';
const NIGHT = '#0C0A12';
const GOLD = '#D4AF37';

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function InvoraMark({ size, accent }: { size: number; accent: string }) {
  return (
    <View
      style={[
        styles.markWrap,
        {
          width: size,
          height: size,
          borderRadius: size * 0.28,
          borderColor: hexAlpha(accent, 0.85),
          backgroundColor: NIGHT,
        },
      ]}
    >
      <Image
        source={INVORA_BRAND.symbole}
        style={{ width: size * 0.72, height: size * 0.72, resizeMode: 'contain' }}
        accessible={false}
      />
    </View>
  );
}

/**
 * INVORA Seal QR — QR réel (ECC H) + chrome premium.
 * Modules ivoire sur nuit ; accent or uniquement sur le sceau.
 */
export function InvoraSealQr({
  value,
  serial,
  size = 44,
  accent = GOLD,
  label,
  variant = 'card',
  style,
}: Props) {
  const qrValue = buildInvoraSealQrValue({ payload: value, serial });
  const pad = variant === 'pass' ? 8 : variant === 'scan' ? 10 : 5;
  const qrSize = Math.max(24, size - pad * 2);
  const logoSize = Math.round(qrSize * 0.2);
  const caption =
    label === false
      ? null
      : typeof label === 'string' && label.trim()
        ? label.trim()
        : variant === 'pass'
          ? 'INVORA · PASS'
          : variant === 'scan'
            ? 'SCAN · INVORA'
            : 'INVORA · ID';

  return (
    <View style={[styles.root, style]} pointerEvents="none">
      <View
        style={[
          styles.seal,
          {
            borderColor: hexAlpha(accent, 0.55),
            shadowColor: accent,
            padding: pad,
          },
        ]}
      >
        <LinearGradient
          colors={[hexAlpha(accent, 0.35), hexAlpha(accent, 0.06), 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={[styles.qrPlate, { backgroundColor: NIGHT }]}>
          <QRCode
            value={qrValue}
            size={qrSize}
            backgroundColor={NIGHT}
            color={IVORY}
            ecl="H"
            quietZone={2}
          />
          <View style={styles.logoOverlay} pointerEvents="none">
            <InvoraMark size={logoSize} accent={accent} />
          </View>
        </View>
        {/* Finder accent corners — chrome only */}
        <View style={[styles.corner, styles.tl, { borderColor: accent }]} />
        <View style={[styles.corner, styles.tr, { borderColor: accent }]} />
        <View style={[styles.corner, styles.bl, { borderColor: accent }]} />
        <View style={[styles.dot, { backgroundColor: accent }]} />
      </View>
      {caption ? (
        <Text style={[styles.caption, { color: hexAlpha(accent, 0.78) }]} numberOfLines={1}>
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    gap: 4,
  },
  seal: {
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'rgba(8,6,10,0.72)',
    overflow: 'hidden',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  qrPlate: {
    borderRadius: 6,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markWrap: {
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderWidth: 1.2,
  },
  tl: { top: 3, left: 3, borderTopWidth: 1.2, borderLeftWidth: 1.2, borderRightWidth: 0, borderBottomWidth: 0 },
  tr: { top: 3, right: 3, borderTopWidth: 1.2, borderRightWidth: 1.2, borderLeftWidth: 0, borderBottomWidth: 0 },
  bl: { bottom: 3, left: 3, borderBottomWidth: 1.2, borderLeftWidth: 1.2, borderTopWidth: 0, borderRightWidth: 0 },
  dot: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 5,
    height: 5,
    borderRadius: 1,
  },
  caption: {
    fontFamily: fonts.sansMedium,
    fontSize: 7,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
});
