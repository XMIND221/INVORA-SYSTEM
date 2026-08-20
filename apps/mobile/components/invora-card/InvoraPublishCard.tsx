import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { InvoraQrAccessModule } from '@/components/official-card/InvoraQrAccessModule';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import type { CardFrameStyle, RoleBadgeStyle } from '@/lib/invora-card/types';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import { shouldShowPurchaseQr, normalizeCardMode } from '@/lib/communication-card';
import { invoraLightTheme } from '@/lib/invora-card/palette';
import { resolveCardModel } from '@/lib/invora-card/resolve-card-model';
import { fonts } from '@/constants/theme';

const INVORA_GOLD = '#D4AF37';
const INVORA_GOLD_LIGHT = '#F0D78C';
const INVORA_GOLD_DEEP = '#8B6914';

type TitleLayout =
  | { mode: 'single'; text: string }
  | { mode: 'stack'; first: string; second: string };

function resolveTitleLayout(title: string, allowStack: boolean): TitleLayout {
  const trimmed = title.trim();
  if (!allowStack) return { mode: 'single', text: trimmed };

  const m = trimmed.match(/^(.+?)\s+(?:&|et)\s+(.+)$/i);
  if (!m) return { mode: 'single', text: trimmed };

  const left = m[1].trim();
  if (/^(mariage|bapt[eê]me|anniversaire|c[eé]r[eé]monie)\s+de\b/i.test(left)) {
    return { mode: 'single', text: trimmed };
  }

  return { mode: 'stack', first: left, second: m[2].trim() };
}

function metaLine(date: string, location: string): string {
  const parts = [date, location].filter(Boolean);
  return parts.length ? parts.join(' · ') : '';
}

function textShadow(s: (n: number) => number) {
  return {
    textShadowColor: 'rgba(0,0,0,0.85)',
    textShadowOffset: { width: 0, height: s(2) },
    textShadowRadius: s(10),
  } as const;
}

function roleBadgeLabel(label: string, style: RoleBadgeStyle): string {
  const upper = label.toUpperCase();
  if (style === 'team') return upper.includes('ÉQUIPE') || upper.includes('STAFF') ? upper : `ÉQUIPE · ${upper}`;
  if (style === 'press') return upper.includes('PRESSE') || upper.includes('MÉDIAS') ? upper : `MÉDIAS · ${upper}`;
  return upper;
}

function InvoraGoldFrame({ s, accent }: { s: (n: number) => number; accent: string }) {
  const inset = s(36);
  const outer = s(4);
  const gap = s(10);
  const inner = s(1.5);
  const corner = s(28);
  const cornerW = s(3);

  const cornerStyle = (top?: number, bottom?: number, left?: number, right?: number) => ({
    position: 'absolute' as const,
    top,
    bottom,
    left,
    right,
    width: corner,
    height: corner,
  });

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { padding: inset }]}>
      <View style={{ flex: 1, borderWidth: outer, borderColor: INVORA_GOLD, padding: gap }}>
        <View style={{ flex: 1, borderWidth: inner, borderColor: `${accent}88` }}>
          <View style={[cornerStyle(0, undefined, 0, undefined), styles.cornerTL, { borderColor: INVORA_GOLD_LIGHT, borderTopWidth: cornerW, borderLeftWidth: cornerW }]} />
          <View style={[cornerStyle(0, undefined, undefined, 0), styles.cornerTR, { borderColor: INVORA_GOLD_LIGHT, borderTopWidth: cornerW, borderRightWidth: cornerW }]} />
          <View style={[cornerStyle(undefined, 0, 0, undefined), styles.cornerBL, { borderColor: INVORA_GOLD_DEEP, borderBottomWidth: cornerW, borderLeftWidth: cornerW }]} />
          <View style={[cornerStyle(undefined, 0, undefined, 0), styles.cornerBR, { borderColor: INVORA_GOLD_DEEP, borderBottomWidth: cornerW, borderRightWidth: cornerW }]} />
        </View>
      </View>
    </View>
  );
}

function MinimalCorporateFrame({ s, accent }: { s: (n: number) => number; accent: string }) {
  const inset = s(28);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { padding: inset }]}>
      <View style={{ flex: 1, borderWidth: s(1.5), borderColor: `${accent}66` }} />
    </View>
  );
}

function TicketStubFrame({ s, accent }: { s: (n: number) => number; accent: string }) {
  const inset = s(24);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { padding: inset }]}>
      <View style={{ flex: 1, borderWidth: s(3), borderColor: accent, borderStyle: 'solid' }}>
        <View style={{ position: 'absolute', left: 0, top: '18%', bottom: '18%', width: s(8), backgroundColor: accent, opacity: 0.85 }} />
        <View style={{ position: 'absolute', right: 0, top: '42%', width: s(14), height: s(14), borderRadius: s(7), backgroundColor: accent, opacity: 0.5 }} />
      </View>
    </View>
  );
}

function CardFrame({ style, s, accent }: { style: CardFrameStyle; s: (n: number) => number; accent: string }) {
  if (style === 'minimal_corporate') return <MinimalCorporateFrame s={s} accent={accent} />;
  if (style === 'ticket_stub') return <TicketStubFrame s={s} accent={accent} />;
  return <InvoraGoldFrame s={s} accent={accent} />;
}

type Props = InvoraCardProps & {
  width?: number;
  height?: number;
  /** Photo plein écran — dégradé bas seulement (Carte Officielle) */
  photoOnly?: boolean;
};

export function InvoraPublishCard(props: Props) {
  const {
    title,
    subtitle,
    dateLabel,
    location,
    coverUri,
    organizer,
    categorySlug,
    universe,
    mode = 'communication',
    accessRoleLabel,
    guestName,
    qrValue,
    purchaseUrl,
    claimUrl,
    priceLabel,
    width = INVORA_CARD_WIDTH,
    height = INVORA_CARD_HEIGHT,
    layoutFamily: layoutProp,
    frameStyle: frameProp,
    roleAccent: roleAccentProp,
    roleBadgeStyle: roleBadgeProp,
    blocks: blocksProp,
    palette: paletteProp,
    accessCode,
    photoOnly = false,
  } = props;

  const cardMode = normalizeCardMode(mode);
  const resolvedBase = resolveCardModel({ categorySlug, universe, mode: cardMode, accessCode });
  const resolved = {
    ...resolvedBase,
    ...(layoutProp ? { layoutFamily: layoutProp } : {}),
    ...(frameProp ? { frameStyle: frameProp } : {}),
    ...(blocksProp ? { blocks: blocksProp } : {}),
    ...(roleAccentProp ? { roleAccent: roleAccentProp } : {}),
    ...(roleBadgeProp ? { roleBadgeStyle: roleBadgeProp } : {}),
    theme: invoraLightTheme(categorySlug, universe),
    palette: paletteProp ?? resolvedBase.palette,
  };

  const theme = resolved.theme;
  const blocks = resolved.blocks;
  const titleLayout = resolveTitleLayout(title, blocks.allowTitleStack);
  const subtitleTrim = subtitle?.trim() ?? '';
  const organizerTrim = organizer?.trim() ?? '';
  const showSubtitle =
    !!subtitleTrim &&
    subtitleTrim.toLowerCase() !== title.trim().toLowerCase() &&
    subtitleTrim.toLowerCase() !== organizerTrim.toLowerCase();
  const showOrganizer =
    !!organizerTrim &&
    organizerTrim.toLowerCase() !== 'invora' &&
    organizerTrim.toLowerCase() !== subtitleTrim.toLowerCase();
  const scale = width / INVORA_CARD_WIDTH;
  const s = (n: number) => n * scale;
  const isAccess = cardMode === 'access';
  const showAccessQr = blocks.showAccessQr && isAccess && !!qrValue;
  const showPurchaseQr = blocks.showPurchaseQr && shouldShowPurchaseQr(universe, cardMode) && !!purchaseUrl;
  const showClaimQr = blocks.showClaimQr && !isAccess && !!claimUrl;
  const showPriceChip = blocks.showPrice && !!priceLabel?.trim();
  const meta = metaLine(dateLabel, location);
  const shadow = textShadow(s);
  const displayPrice = priceLabel?.trim() || '';
  const roleAccent = resolved.roleAccent;
  const roleAlign = blocks.roleBadgeAlign === 'left' ? 'flex-start' : 'center';
  const copyAlign = blocks.roleBadgeAlign === 'left' ? 'flex-start' : 'center';
  const titleFont = resolved.layoutFamily === 'corporate' ? fonts.sansSemiBold : fonts.serif;
  const metaSize = blocks.emphasizeMeta ? s(32) : s(28);
  const copyBottom =
    photoOnly && (showClaimQr || showPurchaseQr)
      ? s(240)
      : resolved.layoutFamily === 'live_ticket'
        ? s(130)
        : s(150);
  const copyPad = blocks.roleBadgeAlign === 'left' ? s(48) : s(56);

  const showClaimQrInline = showClaimQr && !photoOnly;
  const showPurchaseQrInline = showPurchaseQr && !photoOnly;
  const showClaimQrModule = showClaimQr && photoOnly;
  const showPurchaseQrModule = showPurchaseQr && photoOnly;

  return (
    <View
      style={[
        styles.root,
        {
          width,
          height,
          backgroundColor: photoOnly && coverUri ? '#000' : theme.surface,
        },
      ]}
    >
      {coverUri ? (
        <Image source={{ uri: coverUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.primary }]} />
      )}

      {!photoOnly ? (
        <LinearGradient
          pointerEvents="none"
          colors={['rgba(255,255,255,0.14)', 'rgba(255,255,255,0.04)', 'transparent']}
          locations={[0, 0.35, 0.65]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      <LinearGradient
        pointerEvents="none"
        colors={
          photoOnly
            ? ['transparent', 'transparent', 'rgba(0,0,0,0.42)', 'rgba(0,0,0,0.88)']
            : ['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)', theme.gradientBottom[1], theme.gradientBottom[2]]
        }
        locations={photoOnly ? [0, 0.5, 0.72, 1] : [0, 0.42, 0.72, 1]}
        style={StyleSheet.absoluteFill}
      />

      {blocks.showSideAccent ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            top: s(80),
            bottom: s(120),
            width: s(6),
            backgroundColor: roleAccent,
            opacity: 0.75,
          }}
        />
      ) : null}

      <CardFrame style={resolved.frameStyle} s={s} accent={theme.accent} />

      {isAccess && accessRoleLabel ? (
        <View style={[styles.roleRow, { top: s(72), alignItems: roleAlign, paddingHorizontal: copyPad }]}>
          <View
            style={[
              styles.roleChip,
              {
                borderColor: roleAccent,
                backgroundColor: `${roleAccent}22`,
                paddingHorizontal: s(20),
                paddingVertical: s(8),
              },
            ]}
          >
            <Text style={[styles.roleChipTxt, { color: theme.text, fontSize: s(20), ...shadow }]}>
              {roleBadgeLabel(accessRoleLabel, resolved.roleBadgeStyle)}
            </Text>
          </View>
        </View>
      ) : null}

      <View style={[styles.copy, { bottom: copyBottom, paddingHorizontal: copyPad, alignItems: copyAlign }]}>
        {blocks.showGuestName && isAccess && guestName ? (
          <Text style={[styles.guest, { color: theme.text, fontSize: s(48), marginBottom: s(12), ...shadow }]}>
            {guestName}
          </Text>
        ) : null}

        {meta ? (
          <Text
            style={[
              styles.meta,
              {
                color: theme.accent,
                fontSize: metaSize,
                letterSpacing: s(blocks.emphasizeMeta ? 6 : 5),
                marginBottom: s(20),
                textAlign: blocks.roleBadgeAlign === 'left' ? 'left' : 'center',
                ...shadow,
              },
            ]}
          >
            {meta.toUpperCase()}
          </Text>
        ) : null}

        {titleLayout.mode === 'stack' ? (
          <View style={[styles.titleStack, { alignItems: copyAlign }]}>
            <Text style={[styles.title, { fontFamily: titleFont, color: theme.text, fontSize: s(80), lineHeight: s(88), ...shadow }]}>
              {titleLayout.first}
            </Text>
            <Text style={[styles.amp, { color: INVORA_GOLD_LIGHT, fontSize: s(52), marginVertical: s(6), ...shadow }]}>
              &
            </Text>
            <Text style={[styles.title, { fontFamily: titleFont, color: theme.text, fontSize: s(80), lineHeight: s(88), ...shadow }]}>
              {titleLayout.second}
            </Text>
          </View>
        ) : (
          <Text
            style={[
              styles.title,
              {
                fontFamily: titleFont,
                color: theme.text,
                fontSize: s(resolved.layoutFamily === 'corporate' ? 64 : 72),
                lineHeight: s(resolved.layoutFamily === 'corporate' ? 72 : 80),
                textAlign: blocks.roleBadgeAlign === 'left' ? 'left' : 'center',
                ...shadow,
              },
            ]}
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.72}
          >
            {titleLayout.text}
          </Text>
        )}

        {showSubtitle ? (
          <Text
            style={[
              styles.sub,
              {
                color: theme.text,
                fontSize: s(32),
                marginTop: s(16),
                textAlign: blocks.roleBadgeAlign === 'left' ? 'left' : 'center',
                ...shadow,
              },
            ]}
            numberOfLines={2}
          >
            {subtitleTrim}
          </Text>
        ) : null}

        {showOrganizer ? (
          <Text
            style={[
              styles.org,
              {
                color: theme.ink,
                fontSize: s(26),
                letterSpacing: s(4),
                marginTop: s(22),
                textAlign: blocks.roleBadgeAlign === 'left' ? 'left' : 'center',
                ...shadow,
              },
            ]}
          >
            {organizerTrim.toUpperCase()}
          </Text>
        ) : null}

        {showPurchaseQrInline ? (
          <View style={[styles.purchaseBlock, { marginTop: s(28), alignItems: copyAlign }]}>
            {showPriceChip ? (
              <View style={[styles.priceChip, { borderColor: roleAccent, paddingHorizontal: s(16), paddingVertical: s(6) }]}>
                <Text style={[styles.priceChipTxt, { fontSize: s(24), color: theme.text, ...shadow }]}>
                  {displayPrice.startsWith('À') ? displayPrice : `À partir de ${displayPrice}`}
                </Text>
              </View>
            ) : null}
            <View style={[styles.purchaseRow, { marginTop: s(16), gap: s(20) }]}>
              <View style={[styles.qrBox, { padding: s(10), borderRadius: s(12), borderColor: roleAccent, borderWidth: s(2) }]}>
                <QRCode value={purchaseUrl!} size={Math.round(s(108))} color="#111" backgroundColor="#FFF" />
              </View>
              <View style={styles.purchaseCopy}>
                <Text style={[styles.purchaseTitle, { fontSize: s(22), color: roleAccent, ...shadow }]}>ACHETER</Text>
                <Text style={[styles.purchaseSub, { fontSize: s(18), marginTop: s(4), ...shadow }]}>
                  Scanner · sans application
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {showClaimQrInline ? (
          <View style={[styles.purchaseBlock, { marginTop: s(28), alignItems: copyAlign }]}>
            <View style={[styles.purchaseRow, { marginTop: s(8), gap: s(20) }]}>
              <View style={[styles.qrBox, { padding: s(10), borderRadius: s(12), borderColor: roleAccent, borderWidth: s(2) }]}>
                <QRCode value={claimUrl!} size={Math.round(s(108))} color="#111" backgroundColor="#FFF" />
              </View>
              <View style={styles.purchaseCopy}>
                <Text style={[styles.purchaseTitle, { fontSize: s(22), color: roleAccent, ...shadow }]}>ACCÈS</Text>
                <Text style={[styles.purchaseSub, { fontSize: s(18), marginTop: s(4), ...shadow }]}>
                  Scanner · confirmer téléphone
                </Text>
              </View>
            </View>
          </View>
        ) : null}

        {showAccessQr ? (
          <View style={[styles.qrWrap, { marginTop: s(24), alignSelf: copyAlign === 'flex-start' ? 'flex-start' : 'center' }]}>
            <View style={[styles.qrBox, { padding: s(10), borderRadius: s(12), borderColor: roleAccent, borderWidth: s(2) }]}>
              <QRCode value={qrValue!} size={Math.round(s(120))} color="#111" backgroundColor="#FFF" />
            </View>
          </View>
        ) : null}
      </View>

      {showClaimQrModule && claimUrl ? (
        <InvoraQrAccessModule
          qrValue={claimUrl}
          mode="claim"
          accent={theme.accent}
          text="#FAFAF9"
          s={s}
        />
      ) : null}

      {showPurchaseQrModule && purchaseUrl ? (
        <InvoraQrAccessModule
          qrValue={purchaseUrl}
          mode="purchase"
          accent={theme.accent}
          text="#FAFAF9"
          s={s}
        />
      ) : null}

      <View style={[styles.signature, { bottom: s(52) }]}>
        <View style={[styles.sigRule, { width: s(80), backgroundColor: roleAccent, marginBottom: s(8) }]} />
        <Text style={[styles.sigMark, { color: INVORA_GOLD_LIGHT, fontSize: s(22), letterSpacing: s(6), ...shadow }]}>
          INVORA
        </Text>
        <Text style={[styles.sigAmb, { color: theme.ink, fontSize: s(18), letterSpacing: s(3), marginTop: s(4), ...shadow }]}>
          {theme.ambianceLabel.toUpperCase()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'relative', overflow: 'hidden' },
  cornerTL: { borderTopLeftRadius: 2 },
  cornerTR: { borderTopRightRadius: 2 },
  cornerBL: { borderBottomLeftRadius: 2 },
  cornerBR: { borderBottomRightRadius: 2 },
  roleRow: { position: 'absolute', left: 0, right: 0 },
  roleChip: { borderRadius: 999, borderWidth: 1 },
  roleChipTxt: { fontFamily: fonts.sansSemiBold, letterSpacing: 1.5 },
  copy: { position: 'absolute', left: 0, right: 0 },
  meta: { fontFamily: fonts.sansSemiBold },
  titleStack: {},
  title: { textAlign: 'center' },
  amp: { fontFamily: fonts.serif, fontStyle: 'italic' },
  sub: { fontFamily: fonts.sans, fontStyle: 'italic', opacity: 0.95 },
  org: { fontFamily: fonts.sansSemiBold, opacity: 0.9 },
  guest: { fontFamily: fonts.sansSemiBold },
  purchaseBlock: { width: '100%' },
  priceChip: { borderRadius: 999, borderWidth: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  priceChipTxt: { fontFamily: fonts.sansSemiBold, letterSpacing: 1 },
  purchaseRow: { flexDirection: 'row', alignItems: 'center' },
  purchaseCopy: { flex: 1, minWidth: 0 },
  purchaseTitle: { fontFamily: fonts.sansSemiBold, letterSpacing: 2 },
  purchaseSub: { fontFamily: fonts.sans, color: 'rgba(255,255,255,0.78)' },
  qrWrap: {},
  qrBox: { backgroundColor: '#FFF' },
  signature: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  sigRule: { height: 2, opacity: 0.9 },
  sigMark: { fontFamily: fonts.sansSemiBold },
  sigAmb: { fontFamily: fonts.sansMedium, opacity: 0.75 },
});
