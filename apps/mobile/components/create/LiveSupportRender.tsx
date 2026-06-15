import type { ReactNode } from 'react';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Alert, Image, ImageBackground, Linking, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { PressableClean } from '@/components/PressableClean';
import type { VariantPreset } from '@/lib/creative-variants';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { InvoraDesignIdentity } from '@/lib/design-identity-engine';
import { resolveDesignIdentity } from '@/lib/design-identity-engine';
import { resolveStyleKitIdentity } from '@/lib/style-kit-identity';
import { styleKitForCategory } from '@/lib/style-kits';
import type { StyleKit } from '@/lib/style-kits/types';
import { fontFamilyFromToken } from '@/lib/style-kits/font-registry';
import { StyleKitOrnamentLayer } from '@/components/creative/ornaments/StyleKitOrnaments';
import { formatForKind, SUPPORT_FORMATS, type SupportKind } from '@/lib/support-formats';
import { googleMapsUrl } from '@/lib/location-cities';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export type { SupportKind };

type Props = {
  kind: SupportKind;
  variant: VariantPreset;
  styleKit?: StyleKit;
  categorySlug?: CreativeCategorySlug;
  subStyleId?: string | null;
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  lat?: number | null;
  lng?: number | null;
  mapsUrl?: string;
  coverUri?: string | null;
  roleLabel?: string;
  roleCode?: string;
  organizer?: string;
  compact?: boolean;
  /** Studio identité — rendu à résolution export puis scale */
  studioPreview?: boolean;
  /** Ratio previewSize.width / format.width — passé par StudioLiveCanvas */
  studioScale?: number;
};

function kindAccentColor(kind: SupportKind): string {
  const map: Record<SupportKind, string> = {
    affiche: '#D4AF37',
    invitation: '#A78BFA',
    billet: '#3B82F6',
    badge: '#10B981',
    digital: '#111827',
    qr: '#F59E0B',
    post: '#E1306C',
    story: '#C13584',
    whatsapp: '#25D366',
    banniere: '#6366F1',
    facebook: '#1877F2',
    linkedin: '#0A66C2',
    mediakit: '#64748B',
  };
  return map[kind] ?? '#D4AF37';
}

function roleAccent(code?: string, fallback?: string): string {
  const map: Record<string, string> = {
    vip: '#D4AF37', vvip: '#E11D48', staff: '#3B82F6', security: '#EF4444',
    press: '#8B5CF6', sponsor: '#F59E0B', scanner: '#10B981',
  };
  return code ? map[code] ?? fallback ?? '#F5F5F5' : fallback ?? '#F5F5F5';
}

export type LiveSupportRenderProps = Props;

function fontFamily(
  token: { family: string; weight?: string },
  kit?: StyleKit,
  role: 'display' | 'body' | 'accent' = 'body',
): string {
  if (kit) {
    const t =
      role === 'display'
        ? kit.typography.display
        : role === 'accent'
          ? kit.typography.accent
          : kit.typography.body;
    return fontFamilyFromToken(t);
  }
  if (token.family === 'serif') return fonts.serif;
  return token.weight === 'semibold' || token.weight === 'bold' ? fonts.sansSemiBold : fonts.sans;
}

function qrValue(props: Props, geo = false): string {
  if (geo && props.lat != null && props.lng != null) return `geo:${props.lat},${props.lng}`;
  return `invora://${props.kind}/PREVIEW-${props.roleCode ?? 'std'}`;
}

export function LiveSupportRender(props: Props) {
  const { kind, variant, compact, studioPreview, subStyleId, categorySlug } = props;
  if (!variant?.palette) return null;

  const resolvedKit =
    props.styleKit ??
    (categorySlug ? styleKitForCategory(categorySlug, variant.index) : undefined);

  const identity: InvoraDesignIdentity & { styleKit?: StyleKit } = resolvedKit
    ? resolveStyleKitIdentity(resolvedKit, kind, subStyleId)
    : resolveDesignIdentity(variant, kind, subStyleId);
  const fmt = formatForKind(kind);
  const pad = identity.system.frame.innerPadding * identity.subStyle.modifiers.spacingScale;
  const borderR = Math.max(0, identity.system.frame.borderRadius + identity.subStyle.modifiers.borderRadiusDelta);

  const kindLabel = SUPPORT_FORMATS.find((f) => f.kind === kind)?.label ?? kind;
  const kindAccent = kindAccentColor(kind);

  const frame = (
    <View
      style={[
        styles.frame,
        studioPreview
          ? { width: fmt.width, height: fmt.height }
          : { aspectRatio: fmt.aspectRatio },
        { borderRadius: borderR },
        compact && !studioPreview && styles.frameCompact,
        identity.composition.cardShape === 'terminal' && styles.terminalFrame,
        !studioPreview && { borderColor: `${kindAccent}55` },
        studioPreview && { borderColor: `${identity.palette.accent}44` },
      ]}
    >
      {!compact && !studioPreview ? (
        <View style={[styles.kindRibbon, { backgroundColor: kindAccent }]}>
          <Text style={styles.kindRibbonTxt}>{kindLabel.toUpperCase()}</Text>
        </View>
      ) : null}
      {renderKindBody(props, identity, pad)}
    </View>
  );

  if (studioPreview) {
    const scale = Math.max(0.08, Math.min(1, props.studioScale ?? 1));
    const scaledW = fmt.width * scale;
    const scaledH = fmt.height * scale;
    return (
      <View style={[styles.wrap, styles.wrapStudio]}>
        <View style={[styles.studioClip, { width: scaledW, height: scaledH }]}>
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: fmt.width,
              height: fmt.height,
              transform: [{ scale }],
              transformOrigin: 'top left',
            }}
          >
            {frame}
          </View>
        </View>
      </View>
    );
  }

  return <View style={styles.wrap}>{frame}</View>;
}

function renderKindBody(props: Props, identity: InvoraDesignIdentity & { styleKit?: StyleKit }, pad: number) {
  switch (props.kind) {
    case 'affiche': return <AfficheBody props={props} identity={identity} pad={pad} />;
    case 'invitation': return <InvitationBody props={props} identity={identity} pad={pad} />;
    case 'billet': return <BilletBody props={props} identity={identity} pad={pad} />;
    case 'badge': return <BadgeBody props={props} identity={identity} pad={pad} />;
    case 'digital': return <DigitalPassBody props={props} identity={identity} pad={pad} />;
    case 'qr': return <QRBody props={props} identity={identity} pad={pad} />;
    case 'post': return <PostBody props={props} identity={identity} pad={pad} />;
    case 'story':
    case 'whatsapp': return <StoryBody props={props} identity={identity} pad={pad} platform={props.kind} />;
    case 'banniere':
    case 'facebook':
    case 'linkedin': return <BannerBody props={props} identity={identity} pad={pad} platform={props.kind} />;
    case 'mediakit': return <MediakitBody props={props} identity={identity} pad={pad} />;
    default: return <AfficheBody props={props} identity={identity} pad={pad} />;
  }
}

function Background({
  props,
  identity,
  children,
}: {
  props: Props;
  identity: InvoraDesignIdentity & { styleKit?: StyleKit };
  children: ReactNode;
}) {
  const styleKit = identity.styleKit;
  const { coverUri } = props;
  const { primary, accent } = identity.palette;
  const photo = identity.system.photo;
  const overlay =
    Math.min(0.95, photo.overlayOpacity + identity.subStyle.modifiers.photoOverlayDelta);
  const sys = identity.system.id;

  const gradColors =
    sys === 'royal' ? [accent, primary, '#0A0A0A']
    : sys === 'minimal' ? ['#FAFAFA', '#F0F0F0', primary]
    : sys === 'crystal' ? ['#0F172A', '#1E293B', `${accent}44`]
    : sys === 'luxury' ? ['#000000', primary, '#111']
    : sys === 'future' ? [primary, '#111', accent]
    : [primary, `${primary}CC`, '#0A0A0A'];

  const ornaments = styleKit ? (
    <StyleKitOrnamentLayer kit={styleKit} />
  ) : (
    <>
      {identity.system.ornament.style === 'kente' ? (
        <View style={styles.africanBand}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.bandStripe, { backgroundColor: i % 2 ? accent : primary }]} />
          ))}
        </View>
      ) : null}
      {identity.system.frame.style === 'gold-frame' ? (
        <View style={[styles.goldFrame, { borderColor: accent, opacity: identity.subStyle.modifiers.ornamentScale }]} />
      ) : null}
      {identity.system.frame.style === 'diamond-cut' ? (
        <View style={[styles.diamond, { borderColor: accent }]} />
      ) : null}
      {identity.system.background.glass ? <View style={styles.glassPanel} /> : null}
      {identity.system.frame.style === 'neon-glow' ? (
        <View style={[styles.neonRail, { borderColor: accent }]} />
      ) : null}
      {identity.system.ornament.style === 'circuit' ? (
        <View style={[styles.circuitRail, { backgroundColor: `${accent}33` }]} />
      ) : null}
    </>
  );

  if (coverUri && identity.composition.photoZone !== 'none') {
    return (
      <ImageBackground source={{ uri: coverUri }} style={StyleSheet.absoluteFill} resizeMode="cover">
        <LinearGradient
          colors={[`${photo.overlayColor}${Math.round(overlay * 255).toString(16).padStart(2, '0').slice(-2)}`, `${primary}DD`, '#050505']}
          style={StyleSheet.absoluteFill}
        />
        {ornaments}
        {children}
      </ImageBackground>
    );
  }

  return (
    <LinearGradient colors={gradColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill}>
      {ornaments}
      {children}
    </LinearGradient>
  );
}

function TypographyBlock({
  props,
  identity,
  zone,
}: {
  props: Props;
  identity: InvoraDesignIdentity & { styleKit?: StyleKit };
  zone?: 'title' | 'meta';
}) {
  const { title, subtitle, dateLabel, location } = props;
  const { text, accent } = identity.palette;
  const t = identity.system.typography;
  const kit = identity.styleKit;
  const scale = identity.subStyle.modifiers.titleScale;
  const studio = props.studioPreview;
  const align =
    identity.composition.titleZone === 'left-third' || identity.composition.titleZone === 'right-panel'
      ? 'left'
      : identity.composition.titleZone === 'center'
        ? 'center'
        : identity.system.hierarchy === 'swiss-grid'
          ? 'left'
          : 'center';

  if (zone === 'meta') {
    return (
      <View style={align === 'center' && styles.alignCenter}>
        {dateLabel ? (
          <Text
            style={[
              styles.meta,
              {
                color: text,
                textAlign: align,
                fontFamily: fontFamily(t.meta, kit, 'body'),
                fontSize: t.meta.size,
              },
            ]}
            numberOfLines={studio ? 1 : 2}
            adjustsFontSizeToFit={studio}
            minimumFontScale={0.65}
          >
            {dateLabel}
          </Text>
        ) : null}
        {location ? (
          <Text
            style={[
              styles.meta,
              { color: text, textAlign: align, fontFamily: fontFamily(t.meta), fontSize: t.meta.size },
            ]}
            numberOfLines={studio ? 1 : 2}
            adjustsFontSizeToFit={studio}
            minimumFontScale={0.65}
          >
            {location}
          </Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={align === 'center' && styles.alignCenter}>
      <Text
        style={[
          styles.eyebrow,
          {
            color: accent,
            fontFamily: fontFamily(t.eyebrow, kit, 'accent'),
            fontSize: t.eyebrow.size,
            letterSpacing: t.eyebrow.letterSpacing,
            textTransform: t.eyebrow.transform,
          },
        ]}
        numberOfLines={1}
      >
        INVORA
      </Text>
      <Text
        style={[
          styles.title,
          {
            color: text,
            fontFamily: fontFamily(t.title, kit, 'display'),
            fontSize: t.title.size * scale,
            lineHeight: t.title.lineHeight * scale,
            textAlign: align,
            letterSpacing: t.title.letterSpacing,
          },
        ]}
        numberOfLines={studio ? 2 : 3}
        adjustsFontSizeToFit={studio}
        minimumFontScale={0.55}
      >
        {title}
      </Text>
      {subtitle ? (
        <Text
          style={[
            styles.sub,
            {
              color: text,
              textAlign: align,
              fontFamily: fontFamily(t.subtitle, kit, 'body'),
              fontSize: t.subtitle.size,
              lineHeight: t.subtitle.lineHeight,
            },
          ]}
          numberOfLines={studio ? 1 : 2}
          adjustsFontSizeToFit={studio}
          minimumFontScale={0.65}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

function QrBlock({ props, identity, size = 52 }: { props: Props; identity: InvoraDesignIdentity; size?: number }) {
  if (props.studioPreview) return null;
  const { text } = identity.palette;
  const qrSize = Math.round(size * identity.subStyle.modifiers.qrScale);
  if (identity.composition.qrZone === 'none') return null;
  return (
    <View style={styles.qrWrap}>
      <QRCode value={qrValue(props)} size={qrSize} backgroundColor="transparent" color={text} />
    </View>
  );
}

function MapActions({ props, identity }: { props: Props; identity: InvoraDesignIdentity }) {
  if (props.studioPreview) return null;
  if (!identity.composition.showMapActions) return null;
  const { lat, lng, location, locationAddress, mapsUrl } = props;
  const maps = mapsUrl || (lat != null && lng != null ? googleMapsUrl(lat, lng, location) : null);
  const text = identity.palette.text;
  if (!maps) return null;

  return (
    <View style={styles.mapRow}>
      <PressableClean style={styles.mapBtn} onPress={() => void Linking.openURL(maps)}>
        <Ionicons name="map-outline" size={12} color={text} />
        <Text style={[styles.mapTxt, { color: text }]}>Maps</Text>
      </PressableClean>
      <PressableClean
        style={styles.mapBtn}
        onPress={() =>
          void Clipboard.setStringAsync(locationAddress || location || '').then(() => Alert.alert('Copié', 'Adresse copiée'))
        }
      >
        <Ionicons name="copy-outline" size={12} color={text} />
        <Text style={[styles.mapTxt, { color: text }]}>Copier</Text>
      </PressableClean>
    </View>
  );
}

function AfficheBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { structure, contentFlow } = identity.composition;
  const { accent, text } = identity.palette;
  const hideTag = props.studioPreview;

  if (structure === 'affiche-editorial' || contentFlow === 'row' || contentFlow === 'split') {
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.rowLayout, { padding: pad }]}>
          <View style={styles.colLeft}>
            {props.coverUri ? <Image source={{ uri: props.coverUri }} style={styles.editorialPhoto} /> : null}
          </View>
          <View style={styles.colRight}>
            <TypographyBlock props={props} identity={identity} />
            <TypographyBlock props={props} identity={identity} zone="meta" />
            <MapActions props={props} identity={identity} />
            <QrBlock props={props} identity={identity} size={40} />
          </View>
        </View>
      </Background>
    );
  }

  if (contentFlow === 'card-in-card') {
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.pad, { padding: pad }, styles.centered]}>
          <View style={[styles.glassCard, { borderColor: `${accent}55` }]}>
            <TypographyBlock props={props} identity={identity} />
            <QrBlock props={props} identity={identity} />
          </View>
          <MapActions props={props} identity={identity} />
        </View>
      </Background>
    );
  }

  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }, styles.afficheLayout, contentFlow === 'overlay' && styles.overlayBottom]}>
        <TypographyBlock props={props} identity={identity} />
        <TypographyBlock props={props} identity={identity} zone="meta" />
        <MapActions props={props} identity={identity} />
        {!hideTag ? (
          <Text style={[styles.formatTag, { color: accent }]}>AFFICHE · {identity.system.label.toUpperCase()}</Text>
        ) : null}
      </View>
    </Background>
  );
}

function InvitationBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { accent, text } = identity.palette;
  const isLetter = identity.composition.structure === 'invite-letter';

  if (identity.composition.contentFlow === 'row' || identity.composition.contentFlow === 'split') {
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.rowLayout, { padding: pad }]}>
          <View style={styles.colLeft}>
            <Text style={[styles.inviteDear, { color: accent, fontFamily: fontFamily(identity.system.typography.accent) }]}>
              {isLetter ? 'Cher invité' : 'Vous êtes convié(e)'}
            </Text>
            <TypographyBlock props={props} identity={identity} />
          </View>
          <View style={styles.colRight}>
            <QrBlock props={props} identity={identity} size={48} />
            {identity.composition.showRoleChip ? (
              <Text style={[styles.inviteGuest, { color: text }]}>{props.roleLabel ?? 'Standard'}</Text>
            ) : null}
          </View>
        </View>
      </Background>
    );
  }

  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }, styles.inviteLayout]}>
        <Text style={[styles.inviteDear, { color: accent }]}>
          {isLetter ? 'Vous êtes invité(e)' : 'Invitation officielle'}
        </Text>
        <TypographyBlock props={props} identity={identity} />
        <View style={[styles.inviteLine, { backgroundColor: accent, width: isLetter ? '50%' : '35%' }]} />
        {identity.composition.showRoleChip ? (
          <Text style={[styles.inviteGuest, { color: text }]}>Accès {props.roleLabel ?? 'Standard'}</Text>
        ) : null}
        <QrBlock props={props} identity={identity} />
        <MapActions props={props} identity={identity} />
      </View>
    </Background>
  );
}

function BilletBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { text, accent, primary } = identity.palette;
  const isFuture = identity.composition.structure === 'ticket-future';
  const isModern = identity.composition.structure === 'ticket-modern';

  if (isFuture) {
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.futureTicket, { padding: pad }]}>
          <View style={styles.futureTicketHeader}>
            <Text style={[styles.billetType, { color: accent }]}>ACCESS · {props.roleLabel ?? 'STD'}</Text>
            <QrBlock props={props} identity={identity} size={36} />
          </View>
          <TypographyBlock props={props} identity={identity} />
          <TypographyBlock props={props} identity={identity} zone="meta" />
        </View>
      </Background>
    );
  }

  if (isModern) {
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.pad, { padding: pad }]}>
          <Text style={[styles.billetType, { color: accent }]}>BILLET · {props.roleLabel ?? 'STANDARD'}</Text>
          <TypographyBlock props={props} identity={identity} />
          <View style={styles.modernTicketFooter}>
            <TypographyBlock props={props} identity={identity} zone="meta" />
            <QrBlock props={props} identity={identity} size={44} />
          </View>
        </View>
      </Background>
    );
  }

  return (
    <Background props={props} identity={identity}>
      <View style={styles.billetRow}>
        <View style={[styles.billetMain, { padding: pad }]}>
          <Text style={[styles.billetType, { color: accent }]}>BILLET · {props.roleLabel ?? 'STANDARD'}</Text>
          <Text style={[styles.billetTitle, { color: text, fontFamily: fontFamily(identity.system.typography.title) }]} numberOfLines={2}>
            {props.title}
          </Text>
          <TypographyBlock props={props} identity={identity} zone="meta" />
        </View>
        <View style={[styles.billetStub, { backgroundColor: primary, borderLeftColor: accent }]}>
          <QrBlock props={props} identity={identity} size={52} />
          <Text style={[styles.stubTxt, { color: accent }]}>ADMIT ONE</Text>
        </View>
      </View>
    </Background>
  );
}

function BadgeBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { text, accent } = identity.palette;
  const isHex = identity.composition.structure === 'badge-hex';
  const roleColor = roleAccent(props.roleCode, accent);

  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }, styles.badgeLayout]}>
        <View
          style={[
            styles.badgePhoto,
            isHex && styles.badgeHex,
            { borderColor: accent, borderRadius: identity.composition.cardShape === 'circle' ? 32 : 8 },
          ]}
        >
          {props.coverUri ? (
            <Image source={{ uri: props.coverUri }} style={styles.badgeImg} />
          ) : (
            <Ionicons name="person" size={32} color={text} />
          )}
        </View>
        <Text style={[styles.badgeRole, { color: roleColor }]}>{props.roleLabel ?? 'STAFF'}</Text>
        <Text style={[styles.badgeEvent, { color: text, fontFamily: fontFamily(identity.system.typography.title) }]} numberOfLines={2}>
          {props.title}
        </Text>
        <View style={[styles.badgeBar, { backgroundColor: accent, width: isHex ? 64 : 48 }]} />
        <QrBlock props={props} identity={identity} size={36} />
        <Text style={[styles.badgeOrg, { color: text }]}>{props.organizer ?? 'INVORA'}</Text>
      </View>
    </Background>
  );
}

function DigitalPassBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { text, accent, primary } = identity.palette;
  const isSplit = identity.composition.contentFlow === 'split' || identity.composition.contentFlow === 'row';

  if (isSplit) {
    return (
      <View style={[StyleSheet.absoluteFill, { backgroundColor: primary }]}>
        <View style={[styles.walletSplit, { padding: pad }]}>
          <View style={styles.walletSplitLeft}>
            <Text style={[styles.walletBrand, { color: accent }]}>INVORA PASS</Text>
            <TypographyBlock props={props} identity={identity} />
          </View>
          <View style={styles.walletSplitRight}>
            <QrBlock props={props} identity={identity} size={64} />
            <Text style={[styles.walletValue, { color: text }]}>{props.roleLabel ?? 'Standard'}</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000' }]}>
      <LinearGradient colors={[primary, '#111']} style={[styles.walletHeader, { padding: pad }]}>
        <Text style={[styles.walletBrand, { color: accent, fontFamily: fontFamily(identity.system.typography.eyebrow) }]}>
          INVORA WALLET
        </Text>
        <Text style={[styles.walletTitle, { color: text, fontFamily: fontFamily(identity.system.typography.title) }]} numberOfLines={1}>
          {props.title}
        </Text>
      </LinearGradient>
      <View style={[styles.walletBody, identity.system.background.glass && styles.walletGlass]}>
        <Text style={styles.walletLabel}>ACCÈS</Text>
        <Text style={styles.walletValue}>{props.roleLabel ?? 'Standard'}</Text>
        <Text style={styles.walletLabel}>DATE</Text>
        <Text style={styles.walletValue}>{props.dateLabel ?? '—'}</Text>
        <View style={styles.walletQr}>
          <QRCode value={qrValue(props)} size={Math.round(72 * identity.subStyle.modifiers.qrScale)} backgroundColor="#FFF" color="#000" />
        </View>
      </View>
    </View>
  );
}

function QRBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { text, accent, primary } = identity.palette;
  const geo = props.lat != null && props.lng != null;
  const isSplit = identity.composition.contentFlow === 'split' || identity.composition.contentFlow === 'row';

  if (isSplit) {
    return (
      <View style={[StyleSheet.absoluteFill, { backgroundColor: primary }]}>
        <View style={[styles.rowLayout, { padding: pad }]}>
          <View style={styles.colLeft}>
            <TypographyBlock props={props} identity={identity} />
            <MapActions props={props} identity={identity} />
          </View>
          <View style={[styles.colRight, styles.qrCenter]}>
            <QRCode value={qrValue(props, geo)} size={100} backgroundColor="#FFF" color="#000" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={[StyleSheet.absoluteFill, styles.qrBg, { backgroundColor: primary }]}>
      <QRCode value={qrValue(props, geo)} size={120} backgroundColor="#FFF" color="#000" />
      <Text style={[styles.qrLabel, { color: text, fontFamily: fontFamily(identity.system.typography.title) }]}>{props.title}</Text>
      <Text style={[styles.qrSub, { color: accent }]}>Scanner · {props.roleLabel ?? 'Entrée'}</Text>
      <MapActions props={props} identity={identity} />
    </View>
  );
}

function PostBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { accent } = identity.palette;
  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }, identity.composition.contentFlow === 'overlay' ? styles.overlayBottom : styles.postLayout]}>
        <TypographyBlock props={props} identity={identity} />
        <View style={styles.postFooter}>
          <Text style={[styles.postTag, { color: accent }]}>POST · {identity.subStyle.label}</Text>
        </View>
      </View>
    </Background>
  );
}

function StoryBody({
  props,
  identity,
  pad,
  platform,
}: {
  props: Props;
  identity: InvoraDesignIdentity;
  pad: number;
  platform: 'story' | 'whatsapp';
}) {
  const { accent } = identity.palette;
  const label = platform === 'whatsapp' ? 'WHATSAPP STATUS' : 'INSTAGRAM STORY';

  if (identity.composition.structure === 'social-split') {
    if (props.studioPreview) {
      return (
        <Background props={props} identity={identity}>
          <View style={[styles.storyLayout, { padding: pad }]}>
            <Text style={[styles.storyPlatform, { color: accent }]} numberOfLines={1}>
              {label}
            </Text>
            <TypographyBlock props={props} identity={identity} />
            <TypographyBlock props={props} identity={identity} zone="meta" />
          </View>
        </Background>
      );
    }
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.rowLayout, { padding: pad }]}>
          <View style={styles.colLeft}>
            <Text style={[styles.storyPlatform, { color: accent }]}>{label}</Text>
            <TypographyBlock props={props} identity={identity} />
          </View>
          <View style={styles.colRight}>
            <TypographyBlock props={props} identity={identity} zone="meta" />
            <MapActions props={props} identity={identity} />
          </View>
        </View>
      </Background>
    );
  }

  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }, styles.storyLayout]}>
        <Text style={[styles.storyPlatform, { color: accent }]} numberOfLines={1}>
          {label}
        </Text>
        <TypographyBlock props={props} identity={identity} />
        <MapActions props={props} identity={identity} />
        <QrBlock props={props} identity={identity} size={40} />
      </View>
    </Background>
  );
}

function MediakitBody({ props, identity, pad }: { props: Props; identity: InvoraDesignIdentity; pad: number }) {
  const { accent } = identity.palette;
  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }]}>
        <Text style={[styles.eyebrow, { color: accent, fontFamily: fonts.sansMedium }]}>MEDIA KIT · INVORA</Text>
        <TypographyBlock props={props} identity={identity} />
        <View style={styles.metaRow}>
          <TypographyBlock props={props} identity={identity} zone="meta" />
        </View>
        <View style={[styles.kitFooter, { borderTopColor: `${accent}44` }]}>
          <QrBlock props={props} identity={identity} size={40} />
          <Text style={[styles.bannerCta, { color: accent }]}>invora.app</Text>
        </View>
      </View>
    </Background>
  );
}

function BannerBody({
  props,
  identity,
  pad,
  platform = 'banniere',
}: {
  props: Props;
  identity: InvoraDesignIdentity;
  pad: number;
  platform?: 'banniere' | 'facebook' | 'linkedin';
}) {
  const { accent } = identity.palette;
  const isSplit = identity.composition.contentFlow === 'split' || identity.composition.contentFlow === 'row';

  const platformLabel =
    platform === 'facebook' ? 'Facebook Cover'
    : platform === 'linkedin' ? 'LinkedIn Event'
    : 'Bannière';

  if (isSplit) {
    return (
      <Background props={props} identity={identity}>
        <View style={[styles.rowLayout, { padding: pad }]}>
          <View style={styles.colLeft}>
            <Text style={[styles.eyebrow, { color: accent, fontFamily: fonts.sansMedium }]}>{platformLabel}</Text>
            <TypographyBlock props={props} identity={identity} />
          </View>
          <View style={styles.colRight}>
            <Text style={[styles.bannerCta, { color: accent }]}>Réserver · INVORA</Text>
            {platform !== 'linkedin' ? <QrBlock props={props} identity={identity} size={32} /> : null}
          </View>
        </View>
      </Background>
    );
  }

  return (
    <Background props={props} identity={identity}>
      <View style={[styles.pad, { padding: pad }, styles.bannerLayout]}>
        <Text style={[styles.eyebrow, { color: accent, fontFamily: fonts.sansMedium }]}>{platformLabel}</Text>
        <TypographyBlock props={props} identity={identity} />
        <Text style={[styles.bannerCta, { color: accent }]}>Réserver · INVORA</Text>
      </View>
    </Background>
  );
}

const styles = StyleSheet.create({
  wrap: { width: '100%' },
  wrapStudio: { flex: 1, width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  studioClip: { overflow: 'hidden', position: 'relative' },
  frame: { width: '100%', overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  kindRibbon: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    zIndex: 2,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  kindRibbonTxt: {
    fontSize: 7,
    letterSpacing: 1.4,
    fontFamily: fonts.sansSemiBold,
    color: '#FFF',
  },
  frameCompact: { transform: [{ scale: 0.96 }] },
  terminalFrame: { borderWidth: 2 },
  pad: { flex: 1 },
  alignCenter: { alignItems: 'center' },
  centered: { justifyContent: 'center' },
  eyebrow: { fontSize: 8, letterSpacing: 2, textTransform: 'uppercase' },
  title: { marginTop: 6 },
  sub: { marginTop: 4, fontSize: 12, opacity: 0.9 },
  meta: { marginTop: 4, fontSize: 11, opacity: 0.85 },
  formatTag: { fontSize: 8, letterSpacing: 1.4, marginTop: spacing.sm },
  afficheLayout: { justifyContent: 'space-between' },
  overlayBottom: { justifyContent: 'flex-end' },
  rowLayout: { flex: 1, flexDirection: 'row', gap: spacing.sm },
  colLeft: { flex: 0.9 },
  colRight: { flex: 1.1, justifyContent: 'center' },
  editorialPhoto: { width: '100%', height: '100%', minHeight: 120, borderRadius: radius.sm },
  glassCard: { padding: spacing.md, borderWidth: 1, borderRadius: radius.lg, backgroundColor: 'rgba(255,255,255,0.08)' },
  inviteLayout: { justifyContent: 'center', gap: spacing.sm },
  inviteDear: { fontFamily: fonts.serif, fontSize: 14, letterSpacing: 1 },
  inviteLine: { height: 1, alignSelf: 'center', marginVertical: spacing.sm },
  inviteGuest: { fontFamily: fonts.sans, fontSize: 11, textAlign: 'center' },
  billetRow: { flex: 1, flexDirection: 'row' },
  billetMain: { flex: 1, justifyContent: 'center' },
  billetStub: { width: 88, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 2, gap: 6 },
  billetType: { fontSize: 9, letterSpacing: 1.6, fontFamily: fonts.sansMedium },
  billetTitle: { fontSize: 18, marginTop: 4 },
  stubTxt: { fontSize: 8, letterSpacing: 1.2, fontFamily: fonts.sansMedium },
  modernTicketFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: spacing.sm },
  futureTicket: { flex: 1, justifyContent: 'space-between' },
  futureTicketHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badgeLayout: { alignItems: 'center', justifyContent: 'center' },
  badgePhoto: { width: 64, height: 64, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.sm, overflow: 'hidden' },
  badgeHex: { transform: [{ rotate: '0deg' }], borderRadius: 4 },
  badgeImg: { width: '100%', height: '100%' },
  badgeRole: { fontSize: 10, letterSpacing: 2, fontFamily: fonts.sansMedium, textTransform: 'uppercase' },
  badgeEvent: { fontSize: 16, textAlign: 'center', marginTop: 4 },
  badgeBar: { height: 3, marginTop: spacing.sm },
  badgeOrg: { fontSize: 10, marginTop: spacing.xs, opacity: 0.8 },
  walletHeader: { paddingBottom: spacing.lg },
  walletBrand: { fontSize: 9, letterSpacing: 2 },
  walletTitle: { fontSize: 18, marginTop: 4 },
  walletBody: { flex: 1, backgroundColor: '#FFF', padding: spacing.md, borderTopLeftRadius: 16, borderTopRightRadius: 16 },
  walletGlass: { backgroundColor: 'rgba(255,255,255,0.92)' },
  walletSplit: { flex: 1, flexDirection: 'row' },
  walletSplitLeft: { flex: 1, justifyContent: 'center' },
  walletSplitRight: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  walletLabel: { fontSize: 9, color: '#888', letterSpacing: 1, fontFamily: fonts.sansMedium },
  walletValue: { fontSize: 15, color: '#111', fontFamily: fonts.sansSemiBold, marginBottom: spacing.sm },
  walletQr: { alignSelf: 'center', marginTop: spacing.sm },
  qrBg: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  qrCenter: { alignItems: 'center', justifyContent: 'center' },
  qrWrap: { marginTop: spacing.sm, alignItems: 'center' },
  qrLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14 },
  qrSub: { fontFamily: fonts.sans, fontSize: 11 },
  postLayout: { justifyContent: 'space-between' },
  postFooter: { alignItems: 'flex-end' },
  postTag: { fontSize: 8, letterSpacing: 1.2, fontFamily: fonts.sansMedium },
  storyLayout: { justifyContent: 'space-between' },
  storyPlatform: { fontSize: 9, letterSpacing: 1.8, fontFamily: fonts.sansMedium },
  bannerLayout: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bannerCta: { fontFamily: fonts.sansSemiBold, fontSize: 12 },
  metaRow: { marginTop: spacing.sm },
  kitFooter: { marginTop: spacing.md, paddingTop: spacing.sm, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  mapRow: { flexDirection: 'row', gap: 8, marginTop: spacing.sm },
  mapBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  mapTxt: { fontFamily: fonts.sansMedium, fontSize: 10 },
  africanBand: { position: 'absolute', top: 0, left: 0, right: 0, height: 12, flexDirection: 'row' },
  bandStripe: { flex: 1 },
  goldFrame: { position: 'absolute', top: 8, left: 8, right: 8, bottom: 8, borderWidth: 1, borderRadius: 4 },
  diamond: { position: 'absolute', top: 16, right: 16, width: 24, height: 24, borderWidth: 1, transform: [{ rotate: '45deg' }] },
  glassPanel: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.06)' },
  neonRail: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, borderLeftWidth: 2 },
  circuitRail: { position: 'absolute', right: 0, top: 0, bottom: 0, width: 28 },
});
