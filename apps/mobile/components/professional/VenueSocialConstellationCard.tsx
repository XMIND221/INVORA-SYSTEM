import { forwardRef, useImperativeHandle, useRef, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { INVORA_BRAND, INVORA_TAGLINE } from '@/lib/invora-brand-assets';
import { normalizeShareableFileUri } from '@/lib/share-file-uri';
import {
  publicUrlLabel,
  venueSocialLayout,
  VENUE_SOCIAL_FIELD_COLOR,
  VENUE_SOCIAL_ROLE_LABEL,
  type VenueSocialCopy,
  type VenueSocialLive,
  type VenueSocialNetwork,
  type VenueSocialPage,
} from '@/lib/venue-social-constellations';
import {
  VENUE_SOCIAL_ATMOSPHERES,
  type VenueSocialAtmosphere,
} from '@/lib/venue-social-copy-variants';
import { packCoverSource } from '@/lib/mother-cards/cover-module';
import { motherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';
import { fonts } from '@/constants/theme';

export type VenueSocialCardHandle = {
  capture: () => Promise<string>;
};

export type VenueSocialEditableField = keyof VenueSocialCopy;

const PALETTE = {
  fond: '#0B0E13',
  or: '#D4AF37',
  ivoire: '#FFF8EE',
  reflet: '#FAD5C0',
  braise: '#E4703A',
  textGlow: 'rgba(11,14,19,0.92)',
};

function readableTextShadow(uu: (n: number) => number) {
  return {
    textShadowColor: PALETTE.textGlow,
    textShadowOffset: { width: 0, height: uu(3) },
    textShadowRadius: uu(16),
  };
}

type FaceProps = {
  network: VenueSocialNetwork;
  live: VenueSocialLive;
  page: VenueSocialPage;
  copy: VenueSocialCopy;
  atmosphere?: VenueSocialAtmosphere;
  width: number;
  height: number;
  capture?: boolean;
  onSelectField?: (field: VenueSocialEditableField) => void;
  activeField?: VenueSocialEditableField | null;
};

/** Sans width/height du JPG — sinon RN pose l’Image aux pixels fichier. */
function displayPhotoSource(
  photoModule: unknown,
  photoUri: string | null,
): ImageSourcePropType | null {
  const raw = packCoverSource(photoModule) ?? motherCardImageSource(photoUri) ?? null;
  if (raw == null) return null;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'object' && raw && 'uri' in raw) {
    const uri = (raw as { uri?: string }).uri;
    if (typeof uri === 'string' && uri.trim()) return { uri };
  }
  return raw;
}

const FIELD_A11Y: Record<VenueSocialEditableField, string> = {
  invitation: 'Modifier l’invitation',
  nom: 'Modifier le nom',
  lieu: 'Modifier le lieu',
  offre: 'Modifier l’offre',
  cta: 'Modifier le bouton',
};

function CardLine({
  value,
  field,
  capture,
  onSelect,
  active,
  style,
  numberOfLines,
}: {
  value: string;
  field: VenueSocialEditableField;
  capture?: boolean;
  onSelect?: (field: VenueSocialEditableField) => void;
  active?: boolean;
  style: object;
  numberOfLines?: number;
}) {
  const text = (
    <Text style={[{ color: VENUE_SOCIAL_FIELD_COLOR[field] }, style]} numberOfLines={numberOfLines}>
      {value || ' '}
    </Text>
  );
  if (capture || !onSelect) return text;
  return (
    <Pressable
      onPress={() => onSelect(field)}
      accessibilityRole="button"
      accessibilityLabel={FIELD_A11Y[field]}
      hitSlop={8}
      style={{
        borderWidth: 1,
        borderColor: active ? VENUE_SOCIAL_FIELD_COLOR[field] : 'transparent',
        borderRadius: 4,
        padding: 2,
      }}
    >
      {text}
    </Pressable>
  );
}

function SocialCardMedallion({
  diameter,
  ring,
  uu,
  children,
  accessibilityLabel,
}: {
  diameter: number;
  ring: number;
  uu: (n: number) => number;
  children: ReactNode;
  accessibilityLabel?: string;
}) {
  const inner = diameter - uu(14);
  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={{
        width: diameter,
        height: diameter,
        borderRadius: diameter / 2,
        backgroundColor: PALETTE.fond,
        borderWidth: ring,
        borderColor: PALETTE.or,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <View
        style={{
          width: inner,
          height: inner,
          borderRadius: inner / 2,
          borderWidth: Math.max(1, uu(1)),
          borderColor: 'rgba(212,175,55,0.35)',
          overflow: 'hidden',
          backgroundColor: PALETTE.fond,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </View>
    </View>
  );
}

function ContactBottomBand({
  live,
  width,
  uu,
}: {
  live: VenueSocialLive;
  width: number;
  uu: (n: number) => number;
}) {
  const items = [
    live.contactPhone ? { key: 'phone', label: live.contactPhone } : null,
    live.contactEmail ? { key: 'email', label: live.contactEmail } : null,
    live.contactWebsite
      ? { key: 'web', label: live.contactWebsite.replace(/^https?:\/\//i, '') }
      : null,
  ].filter((item): item is { key: string; label: string } => Boolean(item));
  if (items.length === 0) return null;

  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
      }}
    >
      <LinearGradient
        colors={['transparent', 'rgba(11,14,19,0.88)', PALETTE.fond]}
        locations={[0, 0.35, 1]}
        style={{
          paddingTop: uu(28),
          paddingBottom: uu(22),
          paddingHorizontal: uu(28),
        }}
      >
        <View
          style={{
            borderTopWidth: Math.max(StyleSheet.hairlineWidth, uu(1)),
            borderTopColor: 'rgba(212,175,55,0.42)',
            paddingTop: uu(14),
            gap: uu(10),
          }}
        >
          <Text
            style={{
              fontFamily: fonts.sansBold,
              fontSize: uu(16),
              letterSpacing: uu(2.4),
              textTransform: 'uppercase',
              color: PALETTE.or,
              textAlign: 'center',
            }}
          >
            Contact
          </Text>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: uu(10),
            }}
          >
            {items.map((item) => (
              <View
                key={item.key}
                style={{
                  maxWidth: width * 0.88,
                  borderWidth: Math.max(1, uu(1)),
                  borderColor: 'rgba(212,175,55,0.32)',
                  borderRadius: 999,
                  paddingVertical: uu(10),
                  paddingHorizontal: uu(18),
                  backgroundColor: 'rgba(11,14,19,0.72)',
                }}
              >
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: uu(18),
                    lineHeight: uu(22),
                    color: PALETTE.ivoire,
                    textAlign: 'center',
                  }}
                  numberOfLines={1}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

/** Carte real-time-card-composer — rendue à la taille passée ; export aux pixels SSOT. */
export function VenueSocialCardFace({
  network,
  live,
  page,
  copy,
  atmosphere,
  width,
  height,
  capture,
  onSelectField,
  activeField,
}: FaceProps) {
  const landscape = venueSocialLayout(network) === 'landscape';
  const uu = (n: number) => (n * width) / 1080;
  const role = page.role;
  const look = atmosphere ?? VENUE_SOCIAL_ATMOSPHERES[0]!;
  const padTop = network.safeTop > 0 ? height * network.safeTop : uu(36);
  const padBottom = network.safeBottom > 0 ? height * network.safeBottom : uu(64);
  const medalD = uu(landscape ? 118 : 148);
  const ring = Math.max(1, uu(2.4));
  const medalInner = medalD - uu(14);
  const wordW = medalD * 2.08;
  const wordH = wordW * (448 / 2400);
  const tagSize = uu(landscape ? 15 : 17);
  const tagRowH = uu(landscape ? 22 : 26);
  const ruleH = Math.max(StyleSheet.hairlineWidth, uu(1));
  const venueMedalD = live.venueLogoUri ? uu(landscape ? 88 : 104) : 0;
  const hasContactBand = Boolean(live.contactPhone || live.contactEmail || live.contactWebsite);
  const contactBandH = hasContactBand ? uu(landscape ? 118 : 132) : 0;
  const stackBelow = uu(12) + wordH + uu(16) + tagRowH;
  const textShadow = readableTextShadow(uu);

  const photoSource = displayPhotoSource(page.photoModule, page.photoUri);
  const photo = photoSource ? (
    <Image
      source={photoSource}
      style={{ position: 'absolute', width: '100%', height: '100%' }}
      resizeMode="cover"
    />
  ) : (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: PALETTE.fond }]} />
  );

  const medallion = (
    <View style={{ alignItems: 'center' }} pointerEvents="none">
      <SocialCardMedallion diameter={medalD} ring={ring} uu={uu} accessibilityLabel="INVORA">
        <Image
          source={INVORA_BRAND.symboleCard}
          style={{ width: medalInner * 0.62, height: medalInner * 0.62 }}
          resizeMode="contain"
        />
      </SocialCardMedallion>
      <Image
        source={INVORA_BRAND.typographie}
        style={{
          width: wordW,
          height: wordH,
          marginTop: uu(12),
          tintColor: PALETTE.or,
        }}
        resizeMode="contain"
        accessible={false}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          width: width * (landscape ? 0.7 : 0.76),
          marginTop: uu(16),
          height: tagRowH,
        }}
      >
        <LinearGradient
          colors={['transparent', PALETTE.or]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ flex: 1, height: ruleH }}
        />
        <Text
          style={{
            flexShrink: 0,
            paddingHorizontal: uu(18),
            fontFamily: fonts.sansMedium,
            fontSize: tagSize,
            lineHeight: tagRowH,
            letterSpacing: uu(3.6),
            color: PALETTE.or,
            textAlign: 'center',
            textTransform: 'uppercase',
          }}
          numberOfLines={1}
        >
          {INVORA_TAGLINE}
        </Text>
        <LinearGradient
          colors={[PALETTE.or, 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={{ flex: 1, height: ruleH }}
        />
      </View>
    </View>
  );

  const EstablishmentMedallion = () => {
    if (!live.venueLogoUri) return null;
    return (
      <View
        style={{
          marginBottom: uu(14),
          alignSelf: landscape ? 'flex-start' : 'center',
        }}
        pointerEvents="none"
      >
        <SocialCardMedallion
          diameter={venueMedalD}
          ring={ring}
          uu={uu}
          accessibilityLabel="Logo de l’établissement"
        >
          <Image
            source={{ uri: live.venueLogoUri }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        </SocialCardMedallion>
      </View>
    );
  };

  const discoveryCodeLine = live.discoveryCode ? (
    <Text
      style={{
        fontFamily: fonts.monoMedium,
        fontSize: uu(landscape ? 22 : 28),
        letterSpacing: uu(2),
        color: PALETTE.or,
        textAlign: landscape ? 'left' : 'center',
        marginTop: uu(10),
        ...textShadow,
      }}
      numberOfLines={1}
    >
      {live.discoveryCode}
    </Text>
  ) : null;

  const copyPanel = (content: ReactNode) => {
    if (landscape) return content;
    const sideW = Math.max(ruleH, uu(1.2));
    return (
      <View
        style={{
          width: '100%',
          flexDirection: 'row',
          alignItems: 'stretch',
          gap: uu(12),
          paddingHorizontal: uu(2),
        }}
      >
        <LinearGradient
          colors={[PALETTE.or, 'rgba(212,175,55,0.12)', 'transparent']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ width: sideW, opacity: 0.9 }}
        />
        <View style={{ flex: 1, gap: uu(10) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
            <LinearGradient
              colors={['transparent', PALETTE.or]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: ruleH }}
            />
            <LinearGradient
              colors={[PALETTE.or, 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: ruleH }}
            />
          </View>
          <View style={{ paddingVertical: uu(6), width: '100%', alignItems: 'center' }}>{content}</View>
          <View style={{ flexDirection: 'row', alignItems: 'center', width: '100%' }}>
            <LinearGradient
              colors={['transparent', PALETTE.or]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: ruleH }}
            />
            <LinearGradient
              colors={[PALETTE.or, 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={{ flex: 1, height: ruleH }}
            />
          </View>
        </View>
        <LinearGradient
          colors={['transparent', 'rgba(212,175,55,0.12)', PALETTE.or]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{ width: sideW, opacity: 0.9 }}
        />
      </View>
    );
  };

  const nameLine = (size: number, extra?: object) => (
    <CardLine
      field="nom"
      value={copy.nom}
      capture={capture}
      onSelect={onSelectField}
      active={activeField === 'nom'}
      numberOfLines={3}
      style={{
        fontFamily: fonts.serif,
        fontSize: size,
        lineHeight: size * 1.02,
        letterSpacing: -uu(0.8),
        color: PALETTE.ivoire,
        textAlign: landscape ? 'left' : 'center',
        ...textShadow,
        ...extra,
      }}
    />
  );
  const invitationLine = (size: number) => (
    <CardLine
      field="invitation"
      value={copy.invitation}
      capture={capture}
      onSelect={onSelectField}
      active={activeField === 'invitation'}
      numberOfLines={3}
      style={{
        fontFamily: fonts.serifItalic,
        fontSize: size,
        lineHeight: size * 1.22,
        color: '#FFE8D4',
        textAlign: landscape ? 'left' : 'center',
        marginTop: uu(14),
        ...textShadow,
      }}
    />
  );
  const roleKicker = (
    <Text
      style={{
        fontFamily: fonts.mono,
        fontSize: uu(landscape ? 18 : 22),
        lineHeight: uu(landscape ? 24 : 28),
        letterSpacing: uu(3.2),
        color: PALETTE.or,
        textAlign: landscape ? 'left' : 'center',
        textTransform: 'uppercase',
        marginBottom: uu(8),
        ...textShadow,
      }}
      numberOfLines={1}
    >
      {VENUE_SOCIAL_ROLE_LABEL[role]}
    </Text>
  );
  const lieuLine = () => (
    <CardLine
      field="lieu"
      value={copy.lieu}
      capture={capture}
      onSelect={onSelectField}
      active={activeField === 'lieu'}
      numberOfLines={2}
      style={{
        fontFamily: fonts.sansSemiBold,
        fontSize: uu(landscape ? 28 : 34),
        lineHeight: uu(landscape ? 34 : 40),
        letterSpacing: uu(1.2),
        color: '#B8DCFF',
        textAlign: landscape ? 'left' : 'center',
        marginTop: uu(18),
        ...textShadow,
      }}
    />
  );
  const accessOffersBlock = () => {
    const lines =
      live.accessOffers.length > 0
        ? live.accessOffers.map((access) => `${access.name} · ${access.priceLabel}`)
        : copy.offre
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean);
    const displayLines = lines.length > 0 ? lines : ['Réservez votre accès'];
    const fontSize =
      displayLines.length > 4
        ? uu(landscape ? 30 : 36)
        : displayLines.length > 2
          ? uu(landscape ? 38 : 48)
          : uu(landscape ? 44 : 58);
    const lineHeight = fontSize * 1.08;

    if (capture || onSelectField) {
      return (
        <CardLine
          field="offre"
          value={displayLines.join('\n')}
          capture={capture}
          onSelect={onSelectField}
          active={activeField === 'offre'}
          numberOfLines={8}
          style={{
            fontFamily: fonts.sansBold,
            fontSize,
            lineHeight,
            letterSpacing: -uu(0.4),
            color: PALETTE.ivoire,
            textAlign: landscape ? 'left' : 'center',
            marginTop: uu(12),
            ...textShadow,
          }}
        />
      );
    }

    return (
      <View style={{ gap: uu(10), marginTop: uu(12), width: '100%' }}>
        {displayLines.map((line, index) => (
          <Text
            key={`${line}-${index}`}
            style={{
              fontFamily: fonts.sansBold,
              fontSize,
              lineHeight,
              letterSpacing: -uu(0.4),
              color: PALETTE.ivoire,
              textAlign: landscape ? 'left' : 'center',
              ...textShadow,
            }}
            numberOfLines={2}
          >
            {line}
          </Text>
        ))}
      </View>
    );
  };
  const linkCta = copy.cta.trim() || publicUrlLabel(live.discoveryUrl);
  const pill = (
    <View
      style={{
        alignSelf: landscape ? 'flex-start' : 'center',
        maxWidth: width * (landscape ? 0.92 : 0.88),
        borderWidth: Math.max(1, uu(2)),
        borderColor: 'rgba(212,175,55,0.55)',
        borderRadius: 999,
        paddingVertical: uu(16),
        paddingHorizontal: uu(28),
        backgroundColor: 'rgba(11,14,19,0.55)',
      }}
    >
      <Text
        style={{
          fontFamily: fonts.mono,
          color: PALETTE.or,
          fontSize: uu(landscape ? 20 : 24),
          lineHeight: uu(landscape ? 26 : 30),
          letterSpacing: uu(0.5),
          textAlign: landscape ? 'left' : 'center',
          ...textShadow,
        }}
        numberOfLines={2}
      >
        {linkCta}
      </Text>
    </View>
  );
  const copyBlock = (
    <>
      {role === 'hero' ? (
        <>
          {roleKicker}
          {EstablishmentMedallion()}
          {nameLine(uu(landscape ? 72 : 96))}
          {invitationLine(uu(landscape ? 48 : 62))}
          {discoveryCodeLine}
          {lieuLine()}
        </>
      ) : null}
      {role === 'offer' ? (
        <>
          {roleKicker}
          {EstablishmentMedallion()}
          {nameLine(uu(44), { opacity: 0.92 })}
          {accessOffersBlock()}
          {lieuLine()}
          <View style={{ marginTop: uu(34) }}>{pill}</View>
        </>
      ) : null}
      {role === 'seal' ? (
        <>
          {roleKicker}
          {invitationLine(uu(46))}
          <View style={{ marginTop: uu(32) }}>{pill}</View>
        </>
      ) : null}
    </>
  );

  return (
    <View style={[styles.root, { width, height }]} collapsable={false}>
      {landscape ? (
        <View style={styles.row}>
          <View style={styles.landPhoto}>
            {photo}
            <LinearGradient
              colors={[...look.landVeil]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          </View>
          <View
            style={{
              flex: 1,
              justifyContent: 'center',
              paddingTop: uu(28) + medalD + stackBelow + uu(28),
              paddingBottom: uu(48) + contactBandH,
              paddingHorizontal: uu(64),
            }}
          >
            {copyPanel(copyBlock)}
          </View>
        </View>
      ) : (
        <>
          {photo}
          <LinearGradient
            colors={[...look.veil]}
            locations={[0, 0.32, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <LinearGradient
            colors={[...look.wash]}
            locations={[0.38, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          {role === 'offer' ? (
            <LinearGradient
              colors={['transparent', 'rgba(212,175,55,0.28)']}
              locations={[0.45, 1]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          ) : null}
          <View
            style={{
              flex: 1,
              width: '100%',
              alignItems: 'center',
              paddingTop: padTop + medalD + stackBelow + uu(28),
              paddingBottom: padBottom + contactBandH,
              paddingHorizontal: uu(80),
            }}
          >
            <View
              style={{
                flex: 1,
                width: '100%',
                alignItems: 'center',
                justifyContent: role === 'seal' ? 'center' : 'flex-end',
              }}
            >
              {copyPanel(copyBlock)}
            </View>
            {role === 'hero' ? <View style={{ marginTop: uu(40) }}>{pill}</View> : null}
          </View>
        </>
      )}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: landscape ? uu(28) : padTop,
          left: 0,
          right: 0,
          alignItems: 'center',
        }}
      >
        {medallion}
      </View>
      <ContactBottomBand live={live} width={width} uu={uu} />
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderWidth: Math.max(1, uu(2)), borderColor: 'rgba(212,175,55,0.14)' }]}
      />
    </View>
  );
}

export const VenueSocialConstellationCard = forwardRef<VenueSocialCardHandle, FaceProps>(
  function VenueSocialConstellationCard(props, ref) {
    const shotRef = useRef<ViewShot>(null);
    const { network, width, height } = props;

    useImperativeHandle(ref, () => ({
      capture: async () => {
        if (!shotRef.current) throw new Error('Capture carte indisponible.');
        await new Promise((r) => setTimeout(r, 240));
        const captureFn = shotRef.current.capture;
        const opts = {
          format: 'png' as const,
          quality: 1,
          result: 'tmpfile' as const,
          width: network.width,
          height: network.height,
        };
        const raw =
          typeof captureFn === 'function'
            ? await captureFn.call(shotRef.current)
            : await captureRef(shotRef, opts);
        const uri = normalizeShareableFileUri(String(raw));
        if (!uri.startsWith('file://') && !uri.startsWith('content://')) {
          throw new Error('Capture carte échouée.');
        }
        return uri;
      },
    }));

    return (
      <ViewShot
        ref={shotRef}
        collapsable={false}
        style={{ width, height }}
        options={{
          format: 'png',
          quality: 1,
          result: 'tmpfile',
          width: network.width,
          height: network.height,
        }}
      >
        <VenueSocialCardFace {...props} capture />
      </ViewShot>
    );
  },
);

const styles = StyleSheet.create({
  root: {
    backgroundColor: PALETTE.fond,
    overflow: 'hidden',
  },
  row: {
    flex: 1,
    flexDirection: 'row',
  },
  landPhoto: {
    width: '48%',
    height: '100%',
    overflow: 'hidden',
  },
});
