import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import {
  EssenceCardAnimatedShell,
  EssenceCardShine,
  EssencePhotoLayer,
} from '@/components/essence-card/essence-card-animations';
import { EssenceCardCut } from '@/components/essence-card/EssenceCardCut';
import { EssenceCardQrBadge } from '@/components/essence-card/EssenceCardQrBadge';
import { shouldShowClaimQr, shouldShowPurchaseQr, normalizeCardMode } from '@/lib/communication-card';
import {
  essenceVariant,
  essenceVariantForCategory,
  essenceCardSerial,
} from '@/lib/essence-cards';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import { fonts } from '@/constants/theme';

type Props = InvoraCardProps & {
  width?: number;
  height?: number;
  animated?: boolean;
};

function CornerGlint({ accent, s, corner }: { accent: string; s: (n: number) => number; corner: 'tl' | 'tr' | 'bl' | 'br' }) {
  const size = s(14);
  const inset = s(10);
  const pos =
    corner === 'tl'
      ? { top: inset, left: inset }
      : corner === 'tr'
        ? { top: inset, right: inset }
        : corner === 'bl'
          ? { bottom: inset, left: inset }
          : { bottom: inset, right: inset };

  return (
    <View pointerEvents="none" style={[styles.corner, pos, { width: size, height: size }]}>
      <View style={[styles.cornerH, { backgroundColor: accent, width: size, top: 0, left: 0 }]} />
      <View style={[styles.cornerV, { backgroundColor: accent, height: size, top: 0, left: 0 }]} />
    </View>
  );
}

/**
 * Mother Card INVORA — essence du ZIP invora-essence-cards.
 * Photo plein écran · dégradé bas · identité unique par sous-catégorie.
 */
export function EssenceOfficialCard({
  title,
  dateLabel,
  location,
  coverUri,
  categorySlug,
  universe,
  mode = 'communication',
  claimUrl,
  purchaseUrl,
  priceLabel,
  width = INVORA_CARD_WIDTH,
  height = INVORA_CARD_HEIGHT,
  animated = true,
}: Props) {
  const cardMode = normalizeCardMode(mode);
  const variantId = essenceVariantForCategory(categorySlug || 'entreprise', universe);
  const v = essenceVariant(variantId);
  const scale = width / INVORA_CARD_WIDTH;
  const s = (n: number) => n * scale;

  const showClaimQr = shouldShowClaimQr(universe, cardMode) && !!claimUrl;
  const showPurchaseQr = shouldShowPurchaseQr(universe, cardMode) && !!purchaseUrl;
  const qrValue = showPurchaseQr ? purchaseUrl! : showClaimQr ? claimUrl! : null;
  const qrLabel = showPurchaseQr ? 'INVORA · ACHAT' : 'INVORA · PASS';

  const metaParts = [dateLabel?.trim(), location?.trim()].filter(Boolean);
  const meta = metaParts.join('  ·  ');
  const serial = essenceCardSerial(`${variantId}-${title}-${dateLabel}`);

  const titleSize = Math.min(s(72), width * 0.082);
  const titleLine = Math.min(s(78), titleSize * 1.08);

  return (
    <EssenceCardAnimatedShell width={width} height={height} animated={animated}>
      <View style={[styles.root, { width, height, backgroundColor: '#0A0A0A' }]}>
        <EssencePhotoLayer coverUri={coverUri} animated={animated} />

      <LinearGradient
        pointerEvents="none"
        colors={[...v.veilColors]}
        locations={[...v.veilLocations]}
        style={StyleSheet.absoluteFill}
      />

      <EssenceCardCut shape={v.cut} accent={v.accent} width={width} height={height} />

      <View
        pointerEvents="none"
        style={[
          styles.hairline,
          {
            borderRadius: s(4),
            shadowColor: v.accent,
          },
        ]}
      />

      <CornerGlint accent={v.accent} s={s} corner="tl" />
      <CornerGlint accent={v.accent} s={s} corner="tr" />
      <CornerGlint accent={v.accent} s={s} corner="bl" />
      <CornerGlint accent={v.accent} s={s} corner="br" />

      <Text
        style={[
          styles.brandMark,
          {
            top: s(40),
            right: s(40),
            fontSize: s(18),
            letterSpacing: s(6),
          },
        ]}
      >
        INVORA
      </Text>

      {qrValue ? (
        <EssenceCardQrBadge qrValue={qrValue} accent={v.accent} label={qrLabel} s={s} />
      ) : null}

      <View style={[styles.content, { padding: s(48), paddingBottom: s(52) }]}>
        {showPurchaseQr && priceLabel?.trim() ? (
          <Text style={[styles.priceLine, { fontSize: s(22), color: v.accent, marginBottom: s(12), letterSpacing: s(1) }]}>
            {priceLabel.trim().startsWith('À') ? priceLabel.trim() : `À partir de ${priceLabel.trim()}`}
          </Text>
        ) : null}
        <Text
          style={[
            styles.kicker,
            {
              fontSize: s(20),
              letterSpacing: s(6),
              marginBottom: s(24),
            },
          ]}
        >
          {v.kicker.toUpperCase()}
        </Text>

        <Text
          style={[
            styles.title,
            {
              fontFamily: v.fontFamily,
              fontStyle: v.fontStyle,
              fontWeight: v.fontWeight,
              letterSpacing: v.letterSpacing ? v.letterSpacing * scale : 0,
              textTransform: v.textTransform ?? 'none',
              fontSize: titleSize,
              lineHeight: titleLine,
              marginBottom: s(16),
            },
          ]}
          numberOfLines={3}
          adjustsFontSizeToFit
          minimumFontScale={0.72}
        >
          {title.trim() || 'Votre événement'}
        </Text>

        {meta ? (
          <View style={[styles.metaRow, { gap: s(20) }]}>
            <Text style={[styles.meta, { fontSize: s(24), letterSpacing: s(2.8) }]} numberOfLines={2}>
              {meta.toUpperCase()}
            </Text>
          </View>
        ) : null}

        <View
          style={[
            styles.serial,
            {
              marginTop: s(28),
              paddingTop: s(16),
              borderTopColor: `${v.accent}48`,
            },
          ]}
        >
          <Text style={[styles.serialTxt, { fontSize: s(16), letterSpacing: s(4) }]}>{serial}</Text>
          <View style={[styles.serialDot, { backgroundColor: v.accent }]} />
          <Text style={[styles.serialTxt, { fontSize: s(16), letterSpacing: s(4) }]}>ÉD. 2026</Text>
        </View>
        </View>
      </View>
      {animated ? <EssenceCardShine width={width} height={height} /> : null}
    </EssenceCardAnimatedShell>
  );
}

const styles = StyleSheet.create({
  root: { position: 'relative', overflow: 'hidden' },
  hairline: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  corner: { position: 'absolute', opacity: 0.85 },
  cornerH: { position: 'absolute', height: 1 },
  cornerV: { position: 'absolute', width: 1 },
  brandMark: {
    position: 'absolute',
    fontFamily: fonts.sansMedium,
    fontWeight: '500',
    color: 'rgba(250,250,249,0.85)',
  },
  content: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
  kicker: {
    fontFamily: fonts.sans,
    fontWeight: '400',
    color: 'rgba(250,250,249,0.7)',
  },
  title: {
    color: '#FAFAF9',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 12,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  meta: {
    fontFamily: fonts.sans,
    fontWeight: '300',
    color: 'rgba(250,250,249,0.88)',
    textTransform: 'uppercase',
  },
  serial: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
  },
  serialTxt: {
    fontFamily: fonts.sansMedium,
    color: 'rgba(250,250,249,0.65)',
    textTransform: 'uppercase',
  },
  serialDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
  },
  priceLine: {
    fontFamily: fonts.sansSemiBold,
  },
});
