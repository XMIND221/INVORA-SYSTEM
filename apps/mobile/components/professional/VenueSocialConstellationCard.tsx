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
import {
  GLASS_THEME,
  glassCoverForCategorySlug,
  glassCoverForFamily,
  glassDateParts,
  glassFormatForSize,
  glassTitleSize,
} from '@/lib/venue-social-glass';
import { SocialCardAuras } from '@/components/glass/SocialCardAuras';
import { paintSocialCard, type SocialPaletteId } from '@/lib/glass/social-palette';
import { fonts } from '@/constants/theme';

export type VenueSocialCardHandle = {
  capture: () => Promise<string>;
};

export type VenueSocialEditableField = keyof VenueSocialCopy;

const PALETTE = {
  fond: '#0B0E13',
  or: '#B9A6F7', // améthyste (plus d'or)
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
  paletteId?: SocialPaletteId;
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
          borderColor: 'rgba(185,166,247,0.35)',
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
            borderTopColor: 'rgba(185,166,247,0.42)',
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
                  borderColor: 'rgba(185,166,247,0.32)',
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

/** Carte Glass officielle — story / post / lien, même logique. */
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
  paletteId = 'auto',
}: FaceProps) {
  const landscape = venueSocialLayout(network) === 'landscape';
  const uu = (n: number) => (n * width) / (landscape ? 1200 : 1080);
  const look = atmosphere ?? VENUE_SOCIAL_ATMOSPHERES[0]!;
  const family = glassCoverForFamily(live.familyId ?? '') ?? glassCoverForCategorySlug(live.typeLabel);
  const verre = family?.verre ?? 'perle';
  const paint = paintSocialCard(family?.familyId ?? live.familyId, paletteId);
  const signature = paint.id !== 'auto';
  const theme = signature
    ? {
        base: paint.base,
        ink: paint.ink,
        sub: paint.sub,
        chip: paint.chip,
        chipBd: paint.chipBorder,
        plaque: paint.plate.colors as [string, string, ...string[]],
        gbd: paint.border,
      }
    : GLASS_THEME[verre];
  const format = glassFormatForSize(width, height);
  const serif = family?.serif ?? true;
  const accent = signature ? paint.accent : (family?.accent ?? paint.accent);
  const badgeInk = signature ? paint.badgeInk : (family?.badgeInk ?? paint.badgeInk);
  const dates = glassDateParts(live.startsAt, live.timeLabel);
  const typeLabel = (live.typeLabel || VENUE_SOCIAL_ROLE_LABEL[page.role] || 'Événement').toUpperCase();
  const kicker = (live.kicker || family?.annonce || copy.invitation || '').trim();
  const title = copy.nom.trim() || live.title;
  const titleSize = glassTitleSize(title.length, format, serif);
  const photoSource = displayPhotoSource(page.photoModule, page.photoUri);
  const link = publicUrlLabel(live.discoveryUrl);
  const lieu = copy.lieu.trim() || live.place || '';
  const padTop = format === 'story' ? uu(110) : format === 'lien' ? uu(36) : uu(72);
  const padSide = format === 'story' ? uu(72) : format === 'lien' ? uu(40) : uu(56);
  const padBottom = format === 'story' ? uu(158) : format === 'lien' ? uu(36) : uu(72);

  const photo = photoSource ? (
    <Image
      source={photoSource}
      style={{ position: 'absolute', width: '100%', height: '100%' }}
      resizeMode="cover"
    />
  ) : (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.base }]} />
  );

  const EstablishmentMedallion = () => {
    if (!live.venueLogoUri) return null;
    return (
      <SocialCardMedallion
        diameter={uu(44)}
        ring={Math.max(1, uu(1.5))}
        uu={uu}
        accessibilityLabel="Logo de l’établissement"
      >
        <Image source={{ uri: live.venueLogoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      </SocialCardMedallion>
    );
  };

  const seal = (
    <Image
      source={INVORA_BRAND.symboleCard}
      style={{ width: uu(34), height: uu(34) }}
      resizeMode="contain"
      accessibilityLabel="INVORA"
    />
  );

  const header = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: uu(12) }}>
      {live.venueLogoUri ? EstablishmentMedallion() : seal}
      <Text
        style={{
          flex: 1,
          fontFamily: fonts.mono,
          fontSize: uu(format === 'lien' ? 16 : 20),
          letterSpacing: uu(5.2),
          color: accent,
        }}
        numberOfLines={1}
      >
        {typeLabel}
      </Text>
      {dates?.chip ? (
        <View
          style={{
            paddingHorizontal: uu(16),
            paddingVertical: uu(8),
            borderRadius: 999,
            backgroundColor: theme.chip,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: theme.chipBd,
          }}
        >
          <Text style={{ fontFamily: fonts.mono, fontSize: uu(16), color: theme.ink }}>{dates.chip}</Text>
        </View>
      ) : null}
    </View>
  );

  const badge =
    dates?.badgeBig ? (
      <View
        style={{
          position: 'absolute',
          right: uu(30),
          bottom: uu(30),
          width: uu(format === 'lien' ? 150 : 226),
          height: uu(format === 'lien' ? 150 : 226),
          borderRadius: 999,
          backgroundColor: signature ? 'transparent' : 'rgba(255,255,255,0.90)',
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {signature ? (
          <LinearGradient
            colors={paint.disc.colors as [string, string, ...string[]]}
            locations={paint.disc.locations as [number, number, ...number[]]}
            start={paint.disc.start}
            end={paint.disc.end}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <Text
          style={{
            fontFamily: fonts.sansBold,
            fontSize: uu((format === 'lien' ? 150 : 226) * (family?.annonce === 'MERCI' ? 0.29 : 0.44)),
            lineHeight: uu((format === 'lien' ? 150 : 226) * 0.46),
            color: badgeInk,
          }}
        >
          {dates.badgeBig}
        </Text>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: uu(16),
            letterSpacing: uu(2),
            color: badgeInk,
            marginTop: uu(2),
          }}
        >
          {dates.badgeSmall}
        </Text>
      </View>
    ) : null;

  const photoWindow = (
    <View
      style={{
        flex: format === 'lien' ? 1 : format === 'story' ? 1 : 0.9,
        minHeight: uu(format === 'lien' ? 200 : 280),
        borderRadius: uu(44),
        overflow: 'hidden',
        borderWidth: Math.max(1, uu(1.5)),
        borderColor: 'rgba(255,255,255,0.35)',
      }}
    >
      {photo}
      {badge}
    </View>
  );

  const titleBlock = (
    <View style={{ marginTop: uu(format === 'lien' ? 12 : 24), gap: uu(10) }}>
      {kicker ? (
        <View style={{ gap: uu(8) }}>
          <CardLine
            field="invitation"
            value={kicker}
            capture={capture}
            onSelect={onSelectField}
            active={activeField === 'invitation'}
            numberOfLines={1}
            style={{
              fontFamily: fonts.mono,
              fontSize: uu(format === 'lien' ? 14 : 22),
              letterSpacing: uu(6),
              color: accent,
              textTransform: 'uppercase' as const,
            }}
          />
          <View style={{ width: uu(56), height: Math.max(1, uu(2)), backgroundColor: accent }} />
        </View>
      ) : null}
      <CardLine
        field="nom"
        value={title}
        capture={capture}
        onSelect={onSelectField}
        active={activeField === 'nom'}
        numberOfLines={3}
        style={{
          fontFamily: serif ? fonts.serifItalic : fonts.sansBold,
          fontSize: uu(titleSize),
          lineHeight: uu(titleSize * 0.95),
          color: theme.ink,
        }}
      />
      {live.organizer ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: uu(format === 'lien' ? 18 : 28), color: theme.sub }} numberOfLines={1}>
          {live.organizer}
        </Text>
      ) : null}
    </View>
  );

  const chips = (
    <View style={{ flexDirection: 'row', gap: uu(10), marginTop: uu(16) }}>
      {[
        dates?.dateFr ? { k: 'DATE', v: dates.dateFr, f: null as VenueSocialEditableField | null } : null,
        dates?.time ? { k: 'HEURE', v: dates.time, f: null } : null,
        lieu ? { k: 'LIEU', v: lieu, f: 'lieu' as VenueSocialEditableField } : null,
      ]
        .filter((c): c is { k: string; v: string; f: VenueSocialEditableField | null } => Boolean(c))
        .map((c) => (
          <View
            key={c.k}
            style={{
              flex: c.k === 'LIEU' ? 1.45 : c.k === 'HEURE' ? 0.62 : 1,
              borderRadius: uu(28),
              paddingVertical: uu(14),
              paddingHorizontal: uu(16),
              backgroundColor: theme.chip,
              borderWidth: StyleSheet.hairlineWidth,
              borderColor: theme.chipBd,
            }}
          >
            <Text style={{ fontFamily: fonts.mono, fontSize: uu(12), letterSpacing: uu(1.6), color: theme.sub }}>{c.k}</Text>
            {c.f ? (
              <CardLine
                field={c.f}
                value={c.v}
                capture={capture}
                onSelect={onSelectField}
                active={activeField === c.f}
                numberOfLines={2}
                style={{ fontFamily: fonts.sansSemiBold, fontSize: uu(format === 'lien' ? 16 : 22), color: theme.ink, marginTop: uu(4) }}
              />
            ) : (
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: uu(format === 'lien' ? 16 : 22), color: theme.ink, marginTop: uu(4) }} numberOfLines={2}>
                {c.v}
              </Text>
            )}
          </View>
        ))}
    </View>
  );

  const footer = (
    <View style={{ marginTop: uu(18), gap: uu(6) }}>
      <Text style={{ fontFamily: fonts.sansMedium, fontSize: uu(format === 'lien' ? 16 : 22), color: theme.ink }}>
        Programme et infos
      </Text>
      <CardLine
        field="cta"
        value={link}
        capture={capture}
        onSelect={onSelectField}
        active={activeField === 'cta'}
        numberOfLines={1}
        style={{ fontFamily: fonts.mono, fontSize: uu(format === 'lien' ? 14 : 21), color: accent }}
      />
    </View>
  );

  const plaqueInner = landscape ? (
    <View style={{ flex: 1, flexDirection: 'row', gap: uu(28), padding: uu(36) }}>
      <View style={{ flex: 1.05, justifyContent: 'center' }}>
        {header}
        {titleBlock}
        {chips}
        {footer}
      </View>
      {photoWindow}
    </View>
  ) : (
    <View style={{ flex: 1, padding: uu(46), gap: uu(16) }}>
      {header}
      {photoWindow}
      {titleBlock}
      {chips}
      {footer}
    </View>
  );

  return (
    <View style={[styles.root, { width, height, backgroundColor: theme.base }]} collapsable={false}>
      <View
        style={{
          position: 'absolute',
          top: format === 'story' ? uu(-120) : format === 'post' ? uu(-56) : uu(-48),
          left: format === 'story' ? uu(-120) : format === 'post' ? uu(-56) : uu(-48),
          right: format === 'story' ? uu(-120) : format === 'post' ? uu(-56) : uu(-48),
          bottom: format === 'story' ? uu(-120) : format === 'post' ? uu(-56) : uu(-48),
          opacity: 0.55,
        }}
      >
        {photo}
      </View>
      {signature ? (
        <SocialCardAuras paint={paint} width={width} height={height} />
      ) : (
        <>
          <LinearGradient
            colors={[...look.veil]}
            locations={[0, 0.32, 1]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <LinearGradient
            colors={[`${family?.teinte ?? paint.accent}99`, 'transparent']}
            locations={[0, 0.72]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
        </>
      )}
      <View
        style={{
          flex: 1,
          marginTop: padTop,
          marginBottom: padBottom,
          marginHorizontal: padSide,
          borderRadius: uu(64),
          overflow: 'hidden',
          borderWidth: Math.max(1, uu(1.5)),
          borderColor: theme.gbd,
        }}
      >
        <LinearGradient
          colors={paint.plate.colors as [string, string, ...string[]]}
          locations={paint.plate.locations as [number, number, ...number[]]}
          start={paint.plate.start}
          end={paint.plate.end}
          style={StyleSheet.absoluteFill}
        />
        {plaqueInner}
      </View>
      <View
        pointerEvents="none"
        style={{ position: 'absolute', left: 0, right: 0, bottom: uu(format === 'lien' ? 18 : 40), alignItems: 'center', gap: uu(6) }}
        accessibilityLabel={INVORA_TAGLINE}
      >
        <Text style={{ fontFamily: fonts.mono, fontSize: uu(12), letterSpacing: uu(3), color: theme.sub }}>VIA</Text>
        <Image source={INVORA_BRAND.typographie} style={{ width: uu(110), height: uu(20) }} resizeMode="contain" />
      </View>
      <View style={{ height: 0, overflow: 'hidden' }} collapsable={false}>
        <ContactBottomBand live={live} width={width} uu={uu} />
      </View>
    </View>
  );
}

export const VenueSocialConstellationCard = forwardRef<VenueSocialCardHandle, FaceProps>(
  function VenueSocialConstellationCard(props, ref) {
    const shotRef = useRef<React.ComponentRef<typeof ViewShot>>(null);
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
});
