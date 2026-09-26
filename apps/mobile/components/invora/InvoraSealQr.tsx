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

function InvoraMark({ size }: { size: number }) {
  return (
    <Image
      source={INVORA_BRAND.symboleCard}
      style={{ width: size, height: size, resizeMode: 'contain' }}
      accessible={false}
    />
  );
}

/**
 * INVORA Seal QR — QR réel (ECC H) + chrome pin (nuit / or / faucon).
 * Modules ivoire sur nuit ; l’accent or ne touche jamais les modules.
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
  const padRatio = variant === 'card' ? 0.09 : variant === 'scan' ? 0.085 : 0.075;
  const pad = Math.max(4, Math.round(size * padRatio));
  const qrSize = Math.max(24, size - pad * 2);
  const logoSize = Math.round(qrSize * 0.2);
  const cornerLen = Math.max(6, Math.round(size * 0.1));
  const hairline = size >= 90 ? 1.6 : 1.15;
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
          styles.ring,
          {
            borderColor: hexAlpha(accent, 0.92),
            shadowColor: accent,
            padding: 1.5,
          },
        ]}
      >
        <View
          style={[
            styles.seal,
            {
              borderColor: hexAlpha(accent, 0.42),
              padding: pad,
            },
          ]}
        >
          <LinearGradient
            colors={[hexAlpha(accent, 0.38), hexAlpha(accent, 0.08), 'rgba(8,6,10,0.55)']}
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
              <View
                style={[
                  styles.markWell,
                  {
                    width: logoSize + 6,
                    height: logoSize + 6,
                    borderRadius: (logoSize + 6) / 2,
                    borderColor: hexAlpha(accent, 0.7),
                    backgroundColor: 'rgba(12,10,18,0.82)',
                  },
                ]}
              >
                <InvoraMark size={logoSize} />
              </View>
            </View>
          </View>
          <View
            style={[
              styles.corner,
              styles.tl,
              { width: cornerLen, height: cornerLen, borderColor: accent, borderTopWidth: hairline, borderLeftWidth: hairline },
            ]}
          />
          <View
            style={[
              styles.corner,
              styles.tr,
              { width: cornerLen, height: cornerLen, borderColor: accent, borderTopWidth: hairline, borderRightWidth: hairline },
            ]}
          />
          <View
            style={[
              styles.corner,
              styles.bl,
              { width: cornerLen, height: cornerLen, borderColor: accent, borderBottomWidth: hairline, borderLeftWidth: hairline },
            ]}
          />
          <View
            style={[
              styles.dot,
              {
                backgroundColor: accent,
                width: Math.max(4, Math.round(size * 0.045)),
                height: Math.max(4, Math.round(size * 0.045)),
              },
            ]}
          />
        </View>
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
  ring: {
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: 'rgba(8,6,10,0.88)',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  seal: {
    borderRadius: 11,
    borderWidth: 1,
    overflow: 'hidden',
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
  markWell: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  corner: {
    position: 'absolute',
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  tl: { top: 3, left: 3, borderRightWidth: 0, borderBottomWidth: 0 },
  tr: { top: 3, right: 3, borderLeftWidth: 0, borderBottomWidth: 0 },
  bl: { bottom: 3, left: 3, borderTopWidth: 0, borderRightWidth: 0 },
  dot: {
    position: 'absolute',
    right: 5,
    bottom: 5,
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
