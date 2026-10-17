import { useId, useMemo } from 'react';
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import QRCode from 'qrcode';
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg';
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
  /** Anneau sombre autour du sceau. Désactivé dans le disque du pass. */
  framed?: boolean;
  style?: StyleProp<ViewStyle>;
};

const PAPER = '#F6F4EF';
const INK = '#0B0E13';
const GOLD = '#D4AF37';

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function isFinder(row: number, col: number, n: number): boolean {
  const hit = (br: number, bc: number) => row >= br && row < br + 7 && col >= bc && col < bc + 7;
  return hit(0, 0) || hit(0, n - 7) || hit(n - 7, 0);
}

function circlePath(cx: number, cy: number, r: number): string {
  return `M ${cx - r} ${cy}a ${r} ${r} 0 1 1 ${r * 2} 0a ${r} ${r} 0 1 1 ${-r * 2} 0`;
}

function roundBox(x: number, y: number, w: number, h: number, r: number): string {
  return `M ${x + r} ${y}H ${x + w - r}A ${r} ${r} 0 0 1 ${x + w} ${y + r}V ${y + h - r}A ${r} ${r} 0 0 1 ${x + w - r} ${y + h}H ${x + r}A ${r} ${r} 0 0 1 ${x} ${y + h - r}V ${y + r}A ${r} ${r} 0 0 1 ${x + r} ${y}Z`;
}

/** QR réel (correction H). Pastilles, grille inscrite dans un cercle, trou central. */
function CircularDotQr({ value, size }: { value: string; size: number }) {
  const clipId = useId().replace(/:/g, '');
  const drawn = useMemo(() => {
    const created = QRCode.create(value, { errorCorrectionLevel: 'H' });
    const n = created.modules.size;
    const bits = created.modules.data;
    const quiet = 3;
    const cells = n + quiet * 2;
    const grid = size / Math.SQRT2;
    const cell = grid / cells;
    const origin = (size - cell * cells) / 2;
    const cx = size / 2;
    const cy = size / 2;
    const hole = cell * 4.6;
    const clipR = size / 2 - 0.5;
    let dots = '';
    let finders = '';
    const corners: Array<[number, number]> = [
      [0, 0],
      [0, n - 7],
      [n - 7, 0],
    ];
    for (const [row, col] of corners) {
      const x = origin + (col + quiet) * cell;
      const y = origin + (row + quiet) * cell;
      finders += roundBox(x, y, cell * 7, cell * 7, cell * 1.45);
      finders += roundBox(x + cell, y + cell, cell * 5, cell * 5, cell * 1);
      finders += roundBox(x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell * 0.55);
    }
    for (let row = 0; row < n; row += 1) {
      for (let col = 0; col < n; col += 1) {
        if (!bits[row * n + col] || isFinder(row, col, n)) continue;
        const mx = origin + (col + quiet + 0.5) * cell;
        const my = origin + (row + quiet + 0.5) * cell;
        const dx = mx - cx;
        const dy = my - cy;
        if (dx * dx + dy * dy <= hole * hole) continue;
        if (Math.sqrt(dx * dx + dy * dy) + cell * 0.4 > clipR) continue;
        dots += circlePath(mx, my, cell * 0.38);
      }
    }
    return { dots, finders, hole, cx, cy, clipR };
  }, [value, size]);

  return (
    <Svg width={size} height={size}>
      <Defs>
        <ClipPath id={clipId}>
          <Circle cx={drawn.cx} cy={drawn.cy} r={drawn.clipR} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        <Rect width={size} height={size} fill={PAPER} />
        <Path d={drawn.finders} fill={INK} fillRule="evenodd" />
        <Path d={drawn.dots} fill={INK} />
        <Circle cx={drawn.cx} cy={drawn.cy} r={drawn.hole} fill={PAPER} />
      </G>
    </Svg>
  );
}

/**
 * Sceau INVORA — QR réel (ECC H) circulaire, symbole au centre.
 */
export function InvoraSealQr({
  value,
  serial,
  size = 44,
  accent = GOLD,
  label,
  variant = 'card',
  framed = true,
  style,
}: Props) {
  const qrValue = buildInvoraSealQrValue({ payload: value, serial });
  const pad = framed ? Math.max(3, Math.round(size * 0.08)) : 0;
  const disc = Math.max(18, size - pad * 2);
  const well = Math.round(disc * 0.22);
  const mark = Math.max(10, Math.round(well * 0.58));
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

  const seal = (
    <View
      style={{
        width: disc,
        height: disc,
        borderRadius: disc / 2,
        overflow: 'hidden',
        backgroundColor: PAPER,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CircularDotQr value={qrValue} size={disc} />
      <View
        pointerEvents="none"
        style={[
          styles.centerMark,
          {
            width: well,
            height: well,
            borderRadius: well / 2,
            borderColor: hexAlpha(accent, 0.35),
          },
        ]}
      >
        <Image
          source={INVORA_BRAND.symbole}
          style={{ width: mark, height: mark, resizeMode: 'contain' }}
          accessible={false}
        />
      </View>
    </View>
  );

  return (
    <View style={[styles.root, style]} pointerEvents="none">
      {framed ? (
        <View
          style={[
            styles.ring,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: hexAlpha(accent, 0.92),
              shadowColor: accent,
            },
          ]}
        >
          {seal}
        </View>
      ) : (
        seal
      )}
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
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    backgroundColor: 'rgba(8,6,10,0.88)',
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  centerMark: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PAPER,
    borderWidth: 1,
  },
  caption: {
    fontFamily: fonts.sansMedium,
    fontSize: 7,
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
});
