import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import type { InvoraKitProps } from './meta';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import { layoutPaletteRoles, paletteOn } from '@/lib/studio/palette-contrast';
import {
  ArchPhotoFrame,
  BottomGradientOverlay,
  CoupleTitle,
  CoverImage,
  EyebrowText,
  FooterBlock,
  KitRoot,
  LinearGradient,
  OvalPhotoFrame,
  SERIF,
  SANS,
  SANS_MEDIUM,
} from './kit-primitives';

const BASE_WIDTH = 1080;

function alpha(hex: string, opacity: string): string {
  return `${hex}${opacity}`;
}

function extractAge(title: string): string {
  return title.match(/\d+/)?.[0] ?? '30';
}

type LayoutCtx = {
  props: InvoraKitProps;
  width: number;
  height: number;
  tune: StudioTune;
  sx: number;
  sy: number;
  px: (n: number) => number;
  py: (n: number) => number;
  ts: (n: number) => number;
  ms: (n: number) => number;
  eyebrow: string;
  titleColor: string;
};

function ctx(
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune,
  eyebrow: string,
): LayoutCtx {
  const baseH =
    height <= 520 ? 500 : height <= 680 ? 650 : height <= 1500 ? 1440 : 1920;
  const sx = width / BASE_WIDTH;
  const sy = height / baseH;
  const px = (n: number) => n * sx;
  const py = (n: number) => n * sy;
  const ts = (n: number) => py(n) * tune.textScale;
  const ms = (n: number) => py(n) * tune.metaScale;
  return {
    props,
    width,
    height,
    tune,
    sx,
    sy,
    px,
    py,
    ts,
    ms,
    eyebrow,
    titleColor: paletteOn(props.palette, 'surface', true),
  };
}

/** Alias vers layouts mariage/baptême ou IDs legacy déjà implémentés */
export const ANNIV_CEREMONIE_TEMPLATE_ALIASES: Record<string, string> = {
  // — Anniversaire (ZIP splendeur-v-nementielle)
  'milestone-or-arch': 'anniv-milestone-arch-numeral',
  'disco-sphere-circle': 'anniv-disco-sphere-circle',
  'vintage-vinyl-record': 'anniv-vinyl-label-portrait',
  'ticket-strip-stub': 'anniv-ticket-strip-stub',
  'editorial-age-split': 'anniv-editorial-magazine-spine',
  'polaroid-stack-tilted': 'anniv-polaroid-stack-tilted',
  'neon-festif-storyoverlay': 'story-fullbleed-gradient',
  'garden-oval-botanical': 'palm-oval-arch',
  'afro-kente-bands': 'kente-bands-frame',
  'surprise-seal-pass': 'digital-pass-medallion',
  // — Cérémonie religieuse (ZIP splendeur-v-nementielle)
  'sanctuaire-mihrab-rays': 'ceremonie-sanctuaire-rays-arch',
  'sanctuaire-octogone-hairline': 'ceremonie-mihrab-hairline-rect',
  'veillee-lantern-spine': 'ceremonie-veillee-lantern-overlay',
  'fete-solennelle-banner': 'ceremonie-banner-flag-hero',
  'parchemin-scroll-enluminure': 'parchment-oval-heritage',
  'procession-vertical-fullbleed': 'story-soft-bottom',
  'communaute-boarding-pass': 'family-pass-medallion',
  'zellige-mosaic-star': 'stained-glass-arch',
  // — Legacy (brouillons / anciens meta)
  'anniv-afro-stripes-frame': 'kente-bands-frame',
  'ceremonie-kente-bands-frame': 'kente-bands-frame',
  'anniv-neon-story-fullbleed': 'story-fullbleed-gradient',
  'anniv-garden-oval-botanical': 'palm-oval-arch',
  'ceremonie-procession-vertical-band': 'story-soft-bottom',
  'ceremonie-parchemin-seal': 'parchment-oval-heritage',
  'anniv-surprise-classified-medallion': 'digital-pass-medallion',
  'ceremonie-communaute-program-pass': 'family-pass-medallion',
  'anniv-milestone-arch-numeral': 'anniv-milestone-arch-numeral',
  'anniv-disco-sphere-circle': 'anniv-disco-sphere-circle',
  'anniv-vinyl-label-portrait': 'anniv-vinyl-label-portrait',
  'anniv-ticket-strip-stub': 'anniv-ticket-strip-stub',
  'anniv-editorial-magazine-spine': 'anniv-editorial-magazine-spine',
  'anniv-polaroid-stack-tilted': 'anniv-polaroid-stack-tilted',
};

export function renderAnnivCeremonieLayout(
  templateId: string,
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
  eyebrowText?: string,
): ReactElement | null {
  const eyebrow = eyebrowText ?? `${props.dateLabel} · ${props.location}`;
  const c = ctx(props, width, height, tune, eyebrow);
  const { px, py, ts, ms, titleColor } = c;
  const { on, acc, onInk, onPrimary } = layoutPaletteRoles(props.palette);

  switch (templateId) {
    case 'anniv-milestone-arch-numeral': {
      const age = extractAge(props.title);
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <EyebrowText value={eyebrow} color={titleColor} top={py(60)} size={22} tracking={px(6)} />
          <ArchPhotoFrame uri={props.coverUri} top={py(120)} left={px(90)} width={px(900)} height={py(1180)} ringColor={props.palette.primary} />
          <BottomGradientOverlay height={py(400)} colorBottom={alpha(props.palette.ink, 'CC')} opacity={0.55} />
          <Text
            style={{
              position: 'absolute',
              top: py(940),
              left: 0,
              right: 0,
              textAlign: 'center',
              fontFamily: SERIF,
              fontSize: ts(280),
              lineHeight: ts(260),
              color: props.palette.primary,
            }}
          >
            {age}
          </Text>
          <Text style={{ position: 'absolute', top: py(1400), left: px(60), right: px(60), textAlign: 'center', fontFamily: SERIF, fontSize: ts(78), color: titleColor }}>
            {props.title}
          </Text>
          {props.subtitle ? (
            <Text style={{ position: 'absolute', top: py(1520), left: 0, right: 0, textAlign: 'center', fontFamily: SANS, fontSize: ms(30), color: props.palette.text, fontStyle: 'italic' }}>
              {props.subtitle}
            </Text>
          ) : null}
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(80)} />
        </KitRoot>
      );
    }

    case 'anniv-disco-sphere-circle':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <View style={{ position: 'absolute', top: py(200), left: px(140), width: px(800), height: py(800), borderRadius: 999, backgroundColor: alpha(props.palette.primary, '44') }} />
          <View style={{ position: 'absolute', top: py(280), left: px(220), width: px(640), height: py(640), borderRadius: 999, overflow: 'hidden', borderWidth: 3, borderColor: props.palette.accent }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
          </View>
          <EyebrowText value={eyebrow} color={props.palette.accent} top={py(80)} size={20} tracking={px(8)} />
          <Text style={{ position: 'absolute', bottom: py(200), left: px(60), right: px(60), textAlign: 'center', fontFamily: SERIF, fontSize: ts(72), color: onInk }}>
            {props.title}
          </Text>
          <FooterBlock palette={props.palette} onBg="ink" locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(60)} />
        </KitRoot>
      );

    case 'anniv-vinyl-label-portrait':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <View style={{ position: 'absolute', top: py(320), left: px(60), width: px(960), height: py(960), borderRadius: 999, borderWidth: 2, borderColor: alpha(props.palette.text, '55') }} />
          <View style={{ position: 'absolute', top: py(600), left: px(340), width: px(400), height: py(400), borderRadius: 999, overflow: 'hidden', borderWidth: 4, borderColor: props.palette.surface }}>
            <CoverImage uri={props.coverUri} />
          </View>
          <EyebrowText value={eyebrow} color={props.palette.accent} top={py(100)} size={18} tracking={px(4)} />
          <Text style={{ position: 'absolute', bottom: py(180), left: px(80), right: px(80), textAlign: 'center', fontFamily: SERIF, fontSize: ts(64), color: onInk, fontStyle: 'italic' }}>
            {props.title}
          </Text>
          <FooterBlock palette={props.palette} onBg="ink" locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(50)} />
        </KitRoot>
      );

    case 'anniv-ticket-strip-stub': {
      const age = extractAge(props.title);
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: px(380), overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <LinearGradient colors={[`${props.palette.ink}00`, `${props.palette.ink}CC`]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%' }} />
            <EyebrowText value={eyebrow} color={props.palette.surface} bottom={py(20)} left={px(16)} size={14} tracking={px(3)} align="left" />
          </View>
          <View style={{ position: 'absolute', left: px(400), top: py(40), right: px(200) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(6), color: props.palette.primary }}>ADMIT ONE</Text>
            <Text style={{ marginTop: py(8), fontFamily: SERIF, fontSize: ts(36), color: titleColor }} numberOfLines={2}>
              {props.title}
            </Text>
          </View>
          <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: px(180), backgroundColor: props.palette.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: SERIF, fontSize: ts(56), color: acc('ink') }}>{age}</Text>
            <Text style={{ marginTop: py(8), fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4), color: onInk }}>ANNIV.</Text>
          </View>
        </KitRoot>
      );
    }

    case 'anniv-editorial-magazine-spine': {
      const age = extractAge(props.title);
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: px(430), overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
          </View>
          <View style={{ position: 'absolute', left: px(430), top: 0, bottom: 0, width: 2, backgroundColor: props.palette.primary }} />
          <View style={{ position: 'absolute', left: px(460), right: px(40), top: py(40), bottom: py(30) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(10), letterSpacing: px(4), color: props.palette.primary }}>INVORA · ÉDITION ANNIVERSAIRE</Text>
            <Text style={{ position: 'absolute', top: py(10), right: 0, fontFamily: SERIF, fontSize: ts(48), color: props.palette.primary }}>{age}</Text>
            <Text style={{ marginTop: py(50), fontFamily: SERIF, fontSize: ts(42), color: titleColor, lineHeight: ts(48) }}>{props.title}</Text>
            {props.subtitle ? (
              <Text style={{ marginTop: py(16), paddingLeft: px(12), borderLeftWidth: 3, borderLeftColor: props.palette.accent, fontFamily: SERIF, fontSize: ms(20), color: props.palette.text, fontStyle: 'italic' }}>
                {props.subtitle}
              </Text>
            ) : null}
            <Text style={{ position: 'absolute', bottom: 0, fontFamily: SANS, fontSize: ms(14), color: props.palette.text }}>{eyebrow}</Text>
          </View>
        </KitRoot>
      );
    }

    case 'anniv-polaroid-stack-tilted':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          {[
            { left: px(80), top: py(180), rot: '-8deg', opacity: 0.55 },
            { left: px(320), top: py(140), rot: '4deg', opacity: 1 },
            { left: px(560), top: py(200), rot: '10deg', opacity: 0.55 },
          ].map((p, i) => (
            <View
              key={`pol-${i}`}
              style={{
                position: 'absolute',
                left: p.left,
                top: p.top,
                width: px(280),
                height: py(360),
                backgroundColor: props.palette.surface,
                padding: px(14),
                transform: [{ rotate: p.rot }],
                opacity: p.opacity,
              }}
            >
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: py(260) }} />
            </View>
          ))}
          <Text style={{ position: 'absolute', bottom: py(160), left: px(60), right: px(60), textAlign: 'center', fontFamily: SERIF, fontSize: ts(58), color: titleColor }}>
            {props.title}
          </Text>
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(40)} />
        </KitRoot>
      );

    case 'ceremonie-sanctuaire-rays-arch':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          {Array.from({ length: 24 }).map((_, i) => (
            <View
              key={`ray-${i}`}
              style={{
                position: 'absolute',
                top: 0,
                left: px(540),
                width: 2,
                height: py(700),
                backgroundColor: alpha(props.palette.primary, '55'),
                transform: [{ rotate: `${-60 + i * 5}deg` }, { translateY: py(100) }],
              }}
            />
          ))}
          <ArchPhotoFrame uri={props.coverUri} top={py(200)} left={px(90)} width={px(900)} height={py(1080)} ringColor={props.palette.primary} />
          <EyebrowText value="✦" color={props.palette.primary} top={py(120)} size={28} />
          <CoupleTitle title={props.title} color={titleColor} accentColor={props.palette.primary} top={py(1380)} fontSize={78} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(80)} />
        </KitRoot>
      );

    case 'ceremonie-voute-stone-keystone':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: alpha(props.palette.surface, 'FF') }}>
          <View style={{ position: 'absolute', inset: 0, opacity: 0.15, backgroundColor: props.palette.text }} />
          <ArchPhotoFrame uri={props.coverUri} top={py(280)} left={px(120)} width={px(840)} height={py(960)} ringColor={props.palette.primary} />
          <View style={{ position: 'absolute', top: py(240), left: px(500), width: px(80), height: py(80), transform: [{ rotate: '45deg' }], borderWidth: 2, borderColor: props.palette.accent, backgroundColor: props.palette.surface }} />
          <CoupleTitle title={props.title} color={titleColor} accentColor={props.palette.primary} top={py(1320)} fontSize={72} />
          <EyebrowText value={eyebrow} color={props.palette.primary} bottom={py(120)} size={18} tracking={px(6)} />
        </KitRoot>
      );

    case 'ceremonie-banner-flag-hero':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: py(1100) }} />
          <BottomGradientOverlay height={py(500)} colorBottom={alpha(props.palette.ink, 'DD')} opacity={0.65} />
          <EyebrowText value={eyebrow} color={props.palette.surface} top={py(80)} size={20} tracking={px(6)} />
          <View style={{ position: 'absolute', top: py(880), left: px(60), right: px(60), backgroundColor: props.palette.primary, paddingVertical: py(40), paddingHorizontal: px(40), borderBottomWidth: 4, borderBottomColor: props.palette.accent }}>
            <Text style={{ textAlign: 'center', fontFamily: SERIF, fontSize: ts(64), color: onPrimary }}>{props.title}</Text>
            {props.subtitle ? (
              <Text style={{ marginTop: py(12), textAlign: 'center', fontFamily: SERIF, fontSize: ms(26), color: onPrimary, opacity: 0.92, fontStyle: 'italic' }}>
                {props.subtitle}
              </Text>
            ) : null}
          </View>
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(60)} />
        </KitRoot>
      );

    case 'ceremonie-veillee-lantern-overlay':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <View style={{ position: 'absolute', top: py(-100), left: px(200), width: px(680), height: py(680), borderRadius: 999, backgroundColor: alpha(props.palette.primary, '33') }} />
          <View style={{ position: 'absolute', top: py(420), left: px(140), right: px(140), height: py(520), overflow: 'hidden', opacity: 0.85 }}>
            <CoverImage uri={props.coverUri} />
            <LinearGradient colors={['transparent', props.palette.ink]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '50%' }} />
          </View>
          <CoupleTitle title={props.title} color={onInk} accentColor={acc('ink')} top={py(980)} fontSize={58} />
          <FooterBlock palette={props.palette} onBg="ink" locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(50)} />
        </KitRoot>
      );

    case 'ceremonie-mihrab-hairline-rect':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <View style={{ position: 'absolute', top: py(120), left: px(220), width: px(640), height: py(720), borderTopLeftRadius: px(320), borderTopRightRadius: px(320), borderWidth: 1, borderColor: props.palette.primary }} />
          <View style={{ position: 'absolute', top: py(140), left: px(240), width: px(600), height: py(680), borderTopLeftRadius: px(300), borderTopRightRadius: px(300), borderWidth: 1, borderColor: props.palette.accent }} />
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: py(200), left: px(320), width: px(440), height: py(600) }} />
          <CoupleTitle title={props.title} color={titleColor} accentColor={props.palette.primary} top={py(860)} fontSize={52} />
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(40)} />
        </KitRoot>
      );

    case 'ceremonie-meditation-octagon-gradient':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <LinearGradient
            colors={[props.palette.surface, props.palette.accent, props.palette.primary, props.palette.ink]}
            style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 }}
          />
          <View style={{ position: 'absolute', top: py(360), left: px(140), width: px(800), height: py(800), overflow: 'hidden', borderWidth: 2, borderColor: props.palette.surface, transform: [{ rotate: '45deg' }] }}>
            <CoverImage uri={props.coverUri} style={{ width: '140%', height: '140%', marginLeft: '-20%', marginTop: '-20%', transform: [{ rotate: '-45deg' }] }} />
          </View>
          <CoupleTitle title={props.title} color={onInk} accentColor={acc('ink')} top={py(1220)} fontSize={68} />
          <FooterBlock palette={props.palette} onBg="ink" locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(80)} />
        </KitRoot>
      );

    case 'voute-triptyque-pierre':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface }}>
          <EyebrowText value={eyebrow} color={acc('surface')} top={py(100)} size={22} tracking={px(14)} />
          <View style={{ position: 'absolute', top: py(200), left: px(60), right: px(60), height: py(1200), flexDirection: 'row', gap: px(12) }}>
            <View style={{ flex: 1, borderTopLeftRadius: px(200), borderTopRightRadius: px(200), overflow: 'hidden', borderWidth: 2, borderColor: props.palette.accent, backgroundColor: props.palette.primary }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%', opacity: 0.55 }} />
            </View>
            <View style={{ flex: 1.6, borderTopLeftRadius: px(260), borderTopRightRadius: px(260), overflow: 'hidden', borderWidth: 3, borderColor: props.palette.accent, backgroundColor: props.palette.ink }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            </View>
            <View style={{ flex: 1, borderTopLeftRadius: px(200), borderTopRightRadius: px(200), overflow: 'hidden', borderWidth: 2, borderColor: props.palette.accent, backgroundColor: props.palette.primary }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%', opacity: 0.55 }} />
            </View>
          </View>
          <View style={{ position: 'absolute', top: py(1420), left: px(60), right: px(60), height: py(14), backgroundColor: props.palette.accent }} />
          <Text style={{ position: 'absolute', top: py(1480), left: px(80), right: px(80), textAlign: 'center', fontFamily: SERIF, fontSize: ts(88), lineHeight: ts(92), color: titleColor, fontStyle: 'italic' }}>
            {props.title}
          </Text>
          {props.subtitle ? (
            <Text style={{ position: 'absolute', top: py(1620), left: px(100), right: px(100), textAlign: 'center', fontFamily: SERIF, fontSize: ms(26), color: acc('surface'), fontStyle: 'italic' }}>
              {props.subtitle}
            </Text>
          ) : null}
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(110)} />
        </KitRoot>
      );

    case 'meditation-passport-stamp':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface }}>
          <View style={{ position: 'absolute', top: py(-200), left: px(-200), width: px(900), height: py(900), borderRadius: 999, backgroundColor: props.palette.primary, opacity: 0.5 }} />
          <View style={{ position: 'absolute', top: py(200), right: px(-300), width: px(800), height: py(800), borderRadius: 999, backgroundColor: props.palette.accent, opacity: 0.18 }} />
          <View style={{ position: 'absolute', bottom: py(-300), left: px(-200), width: px(1000), height: py(1000), borderRadius: 999, backgroundColor: props.palette.primary, opacity: 0.4 }} />
          <View style={{ position: 'absolute', top: py(200), right: px(100), padding: px(14), borderWidth: 3, borderColor: props.palette.accent, transform: [{ rotate: '12deg' }] }}>
            <Text style={{ color: acc('surface'), fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(6) }}>SACRÉ · 2025</Text>
          </View>
          <View style={{ position: 'absolute', top: py(480), left: px(180), width: px(720), height: py(720) }}>
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 999, borderWidth: 3, borderColor: props.palette.accent }} />
            <View style={{ position: 'absolute', top: py(30), left: px(30), right: px(30), bottom: py(30), borderRadius: 999, borderWidth: 1, borderColor: props.palette.accent, opacity: 0.5 }} />
            <View style={{ position: 'absolute', top: py(60), left: px(60), right: px(60), bottom: py(60), borderRadius: 999, overflow: 'hidden' }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            </View>
            <Text style={{ position: 'absolute', top: py(6), left: 0, right: 0, textAlign: 'center', color: acc('surface'), fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(8) }}>
              {eyebrow}
            </Text>
          </View>
          <View style={{ position: 'absolute', top: py(1280), left: px(80), padding: px(14), borderWidth: 3, borderColor: props.palette.accent, transform: [{ rotate: '-8deg' }] }}>
            <Text style={{ color: acc('surface'), fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(6) }}>BARAKA</Text>
          </View>
          <Text style={{ position: 'absolute', top: py(1440), left: px(60), right: px(60), textAlign: 'center', fontFamily: SERIF, fontSize: ts(92), lineHeight: ts(100), color: onInk, fontStyle: 'italic' }}>
            {props.title}
          </Text>
          {props.subtitle ? (
            <Text style={{ position: 'absolute', top: py(1590), left: px(100), right: px(100), textAlign: 'center', fontFamily: SERIF, fontSize: ms(28), color: acc('surface'), fontStyle: 'italic' }}>
              {props.subtitle}
            </Text>
          ) : null}
          <FooterBlock palette={props.palette} onBg="ink" locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(110)} />
        </KitRoot>
      );

    default:
      return null;
  }
}
