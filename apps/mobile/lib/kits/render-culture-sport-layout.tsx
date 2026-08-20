import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import type { InvoraKitProps } from './meta';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import { accentOn, layoutPaletteRoles, paletteOn } from '@/lib/studio/palette-contrast';
import {
  CoverImage,
  EyebrowText,
  FooterBlock,
  KitRoot,
  SERIF,
  SANS,
  SANS_MEDIUM,
  formatEyebrow,
} from './kit-primitives';

function alpha(hex: string, opacity: string): string {
  return `${hex}${opacity}`;
}

function designBase(width: number, height: number): { w: number; h: number } {
  if (height <= 520) return { w: 1200, h: 500 };
  if (height <= 680) return { w: 1032, h: 650 };
  if (height <= 1500) return { w: 1080, h: 1440 };
  return { w: 1080, h: 1920 };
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
  on: ReturnType<typeof layoutPaletteRoles>['on'];
  acc: ReturnType<typeof layoutPaletteRoles>['acc'];
  onInk: string;
  onPrimary: string;
};

function ctx(
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune,
  eyebrowText?: string,
): LayoutCtx {
  const base = designBase(width, height);
  const sx = width / base.w;
  const sy = height / base.h;
  const px = (n: number) => n * sx;
  const py = (n: number) => n * sy;
  const ts = (n: number) => py(n) * tune.textScale;
  const ms = (n: number) => py(n) * tune.metaScale;
  const roles = layoutPaletteRoles(props.palette);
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
    eyebrow: eyebrowText ?? formatEyebrow(props.dateLabel, props.location),
    titleColor: paletteOn(props.palette, 'surface', true),
    on: roles.on,
    acc: roles.acc,
    onInk: roles.onInk,
    onPrimary: roles.onPrimary,
  };
}

/** Alias vers layouts déjà implémentés (mariage / anniv / conf) */
export const CULTURE_SPORT_TEMPLATE_ALIASES: Record<string, string> = {
  'ticket-strip-photo-stub': 'anniv-ticket-strip-stub',
  'ticket-strip-fanzone': 'anniv-ticket-strip-stub',
  'editorial-cover-finale-gold': 'anniv-ticket-strip-stub',
  'pass-medallion-warm': 'digital-pass-medallion',
  'pass-medallion-vip-gold': 'digital-pass-medallion',
  'magazine-spine-vertical': 'anniv-editorial-magazine-spine',
  'magazine-split-season': 'magazine-split-55',
  'story-overlay-diagonal': 'story-fullbleed-gradient',
  'story-overlay-matchday': 'story-fullbleed-gradient',
  'passport-stamp-saison': 'meditation-passport-stamp',
  'boarding-pass-tribune': 'family-pass-medallion',
};

export function renderCultureSportLayout(
  templateId: string,
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
  eyebrowText?: string,
): ReactElement | null {
  const c = ctx(props, width, height, tune, eyebrowText);
  const { px, py, ts, ms, eyebrow, titleColor, on, acc, onInk, onPrimary } = c;

  switch (templateId) {
    case 'postcard-archive':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(36), flexDirection: 'row', backgroundColor: props.palette.surface }}>
          <View style={{ flex: 1, flexDirection: 'row', borderWidth: 2, borderColor: props.palette.accent, padding: px(26) }}>
            <View style={{ width: px(280), height: '100%', overflow: 'hidden', position: 'relative' }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
              <View style={{ position: 'absolute', top: py(14), left: px(14), paddingHorizontal: px(12), paddingVertical: py(6), borderWidth: 2, borderColor: props.palette.accent, transform: [{ rotate: '-8deg' }] }}>
                <Text style={{ color: acc('surface'), fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(3) }}>RÉTROSPECTIVE</Text>
              </View>
            </View>
            <View style={{ flex: 1, paddingLeft: px(32), paddingVertical: py(8), justifyContent: 'space-between' }}>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(5), color: props.palette.accent }}>{eyebrow}</Text>
                <Text style={{ marginTop: py(6), fontFamily: SERIF, fontSize: ts(52), lineHeight: ts(56), color: titleColor }} numberOfLines={2}>{props.title}</Text>
                {props.subtitle ? <Text style={{ marginTop: py(8), fontFamily: SERIF, fontSize: ms(16), fontStyle: 'italic', color: props.palette.text, opacity: 0.85 }}>{props.subtitle}</Text> : null}
              </View>
              <View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: alpha(props.palette.accent, '55'), paddingBottom: py(6) }}>
                  <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(3), color: props.palette.accent }}>PÉRIODE</Text>
                  <Text style={{ fontFamily: SANS, fontSize: ms(14), color: props.palette.text }}>{props.dateLabel}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: alpha(props.palette.accent, '55'), paddingVertical: py(6) }}>
                  <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(3), color: props.palette.accent }}>LIEU</Text>
                  <Text style={{ fontFamily: SANS, fontSize: ms(14), color: props.palette.text }}>{props.locationAddress || props.location}</Text>
                </View>
                {props.organizer ? <Text style={{ marginTop: py(8), fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(4), color: props.palette.accent }}>— {props.organizer.toUpperCase()}</Text> : null}
              </View>
            </View>
          </View>
        </KitRoot>
      );

    case 'zellige-frame-overlay':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.primary, padding: px(70) }}>
          <View style={{ flex: 1, borderWidth: 6, borderColor: props.palette.accent, padding: px(18), position: 'relative' }}>
            <View style={{ position: 'absolute', top: px(6), left: px(6), right: px(6), bottom: px(6), borderWidth: 2, borderColor: props.palette.accent, opacity: 0.5 }} />
            <View style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%', opacity: 0.95 }} />
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '47') }} />
              <View style={{ position: 'absolute', top: py(60), left: 0, right: 0, alignItems: 'center' }}>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(28), letterSpacing: px(8), color: acc('ink') }}>{formatEyebrow(props.dateLabel, props.location, ' ◆ ')}</Text>
              </View>
              <View style={{ position: 'absolute', bottom: py(220), left: px(60), right: px(60), alignItems: 'center' }}>
                <Text style={{ fontFamily: SERIF, fontSize: ts(130), lineHeight: ts(130), color: onInk, textAlign: 'center' }}>{props.title}</Text>
                {props.subtitle ? <Text style={{ marginTop: py(32), fontFamily: SERIF, fontSize: ms(30), fontStyle: 'italic', color: onInk, textAlign: 'center' }}>{props.subtitle}</Text> : null}
              </View>
              <View style={{ position: 'absolute', bottom: py(70), left: px(60), right: px(60), alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', gap: px(10), marginBottom: py(24) }}>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <View key={i} style={{ width: px(8), height: px(8), backgroundColor: props.palette.accent, transform: [{ rotate: '45deg' }] }} />
                  ))}
                </View>
                {props.organizer ? <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(5), color: acc('ink') }}>{props.organizer.toUpperCase()}</Text> : null}
                {props.locationAddress ? <Text style={{ marginTop: py(10), fontFamily: SANS, fontSize: ms(22), color: onInk, opacity: 0.85 }}>{props.locationAddress}</Text> : null}
              </View>
            </View>
          </View>
        </KitRoot>
      );

    case 'triptych-warm-bands':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface }}>
          <View style={{ height: py(422), backgroundColor: props.palette.primary, padding: px(70), justifyContent: 'center' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(8), color: acc('primary') }}>{eyebrow}</Text>
            <Text style={{ marginTop: py(16), fontFamily: SERIF, fontSize: ts(78), color: onPrimary }} numberOfLines={2}>{props.title}</Text>
          </View>
          <View style={{ height: py(883), position: 'relative', overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '2E') }} />
            <View style={{ position: 'absolute', bottom: py(30), alignSelf: 'center', paddingHorizontal: px(40), paddingVertical: py(14), backgroundColor: props.palette.accent }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(5), color: on('accent', true) }}>MARCHÉ DES MAINS</Text>
            </View>
          </View>
          <View style={{ flex: 1, padding: px(70), justifyContent: 'space-between' }}>
            {props.subtitle ? <Text style={{ fontFamily: SERIF, fontSize: ms(32), fontStyle: 'italic', lineHeight: ms(44), color: props.palette.text }}>{props.subtitle}</Text> : null}
            <View style={{ flexDirection: 'row', gap: px(30) }}>
              <View style={{ flex: 1, borderTopWidth: 2, borderTopColor: props.palette.primary, paddingTop: py(14) }}>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(4), color: props.palette.primary }}>LIEU</Text>
                <Text style={{ marginTop: py(6), fontFamily: SANS, fontSize: ms(24), color: props.palette.text }}>{props.locationAddress || props.location}</Text>
              </View>
              <View style={{ flex: 1, borderTopWidth: 2, borderTopColor: props.palette.primary, paddingTop: py(14) }}>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(4), color: props.palette.primary }}>ACCÈS</Text>
                <Text style={{ marginTop: py(6), fontFamily: SANS, fontSize: ms(24), color: props.palette.text }}>Entrée libre</Text>
              </View>
            </View>
            {props.organizer ? <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(5), color: props.palette.primary }}>— {props.organizer.toUpperCase()}</Text> : null}
          </View>
        </KitRoot>
      );

    case 'cinema-top-serif-band':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: py(1267), overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%', opacity: 0.92 }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '2E') }} />
          </View>
          <View style={{ position: 'absolute', top: py(1267), left: '50%', marginLeft: px(-60), width: px(120), height: py(4), backgroundColor: props.palette.accent }} />
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: py(768), paddingHorizontal: px(90), paddingTop: py(120) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(24), letterSpacing: px(6), color: props.palette.primary }}>{eyebrow}</Text>
            <View style={{ width: px(90), height: 2, backgroundColor: props.palette.accent, marginTop: py(30), marginBottom: py(38) }} />
            <Text style={{ fontFamily: SERIF, fontSize: ts(120), lineHeight: ts(120), color: titleColor }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(30), fontFamily: SERIF, fontSize: ms(30), fontStyle: 'italic', lineHeight: ms(44), color: props.palette.text }}>{props.subtitle}</Text> : null}
            {props.locationAddress ? <Text style={{ marginTop: py(14), fontFamily: SANS, fontSize: ms(26), color: props.palette.text }}>{props.locationAddress}</Text> : null}
            {props.organizer ? <Text style={{ position: 'absolute', bottom: py(70), left: px(90), right: px(90), fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(4), color: props.palette.primary }}>— {props.organizer.toUpperCase()}</Text> : null}
          </View>
        </KitRoot>
      );

    case 'editorial-oval-ornament':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(90), alignItems: 'center', backgroundColor: props.palette.surface }}>
          <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(8), color: props.palette.primary }}>{formatEyebrow(props.dateLabel, props.location, ' ✦ ')}</Text>
          <View style={{ width: px(14), height: px(14), borderRadius: 999, backgroundColor: props.palette.accent, marginTop: py(24) }} />
          <View style={{ width: 1, height: py(30), backgroundColor: props.palette.accent, marginTop: py(4) }} />
          <View style={{ width: px(560), height: py(700), borderRadius: 999, overflow: 'hidden', marginTop: py(30), borderWidth: 3, borderColor: props.palette.accent }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
          </View>
          <Text style={{ marginTop: py(40), fontFamily: SERIF, fontSize: ts(92), lineHeight: ts(96), color: titleColor, textAlign: 'center' }} numberOfLines={2}>{props.title}</Text>
          {props.subtitle ? <Text style={{ marginTop: py(14), fontFamily: SERIF, fontSize: ms(24), fontStyle: 'italic', color: props.palette.text, textAlign: 'center' }}>{props.subtitle}</Text> : null}
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(70)} />
        </KitRoot>
      );

    case 'octagon-punk-typo':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: py(200), left: px(90), width: px(900), height: py(1200), backgroundColor: props.palette.primary, transform: [{ rotate: '45deg' }, { scale: 0.72 }] }} />
          <View style={{ position: 'absolute', top: py(280), left: px(140), width: px(800), height: py(1040), overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%', opacity: 0.95 }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '4D') }} />
          </View>
          <Text style={{ position: 'absolute', top: py(110), left: 0, right: 0, textAlign: 'center', fontFamily: SANS_MEDIUM, fontSize: ms(24), letterSpacing: px(8), color: titleColor }}>{formatEyebrow(props.dateLabel, props.location, ' ★ ')}</Text>
          <View style={{ position: 'absolute', left: 0, right: 0, top: py(740), alignItems: 'center', paddingHorizontal: px(100) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ts(160), lineHeight: ts(150), color: onInk, textAlign: 'center', letterSpacing: px(-3) }}>{props.title.toUpperCase()}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(24), fontFamily: SERIF, fontSize: ms(28), fontStyle: 'italic', color: acc('ink'), textAlign: 'center' }}>{props.subtitle}</Text> : null}
          </View>
          {props.organizer ? (
            <Text style={{ position: 'absolute', bottom: py(90), left: 0, right: 0, textAlign: 'center', fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6), color: titleColor }}>— {props.organizer.toUpperCase()} —</Text>
          ) : null}
        </KitRoot>
      );

    case 'diptych-vs-diamond': {
      const couple = props.title.includes(' vs ') ? props.title.split(' vs ') : props.title.split(' ');
      const left = couple[0] || props.title;
      const right = couple.slice(1).join(' ') || '—';
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ flexDirection: 'row', overflow: 'hidden' }}>
          <View style={{ flex: 1, backgroundColor: props.palette.primary, padding: px(70), justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6), color: onPrimary }}>{props.dateLabel.toUpperCase()}</Text>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ts(78), lineHeight: ts(78), color: onPrimary, letterSpacing: px(-2) }} numberOfLines={3}>{left.toUpperCase()}</Text>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(5), color: onPrimary }}>DOMICILE</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: props.palette.accent, padding: px(70), justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6), color: on('accent') }}>{props.location.toUpperCase()}</Text>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ts(78), lineHeight: ts(78), color: on('accent'), letterSpacing: px(-2) }} numberOfLines={3}>{right.toUpperCase()}</Text>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(5), color: on('accent') }}>EXTÉRIEUR</Text>
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, top: height / 2 - py(120), alignItems: 'center' }}>
            <View style={{ width: px(360), height: px(360), backgroundColor: props.palette.surface, transform: [{ rotate: '45deg' }], overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ position: 'absolute', width: px(360), height: px(360), transform: [{ rotate: '-45deg' }] }}>
                <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
              </View>
            </View>
            <Text style={{ position: 'absolute', color: props.palette.surface, fontFamily: SANS_MEDIUM, fontSize: ts(92), fontStyle: 'italic', letterSpacing: px(-4) }}>VS</Text>
          </View>
          <View style={{ position: 'absolute', bottom: py(90), left: 0, right: 0, alignItems: 'center' }}>
            {props.subtitle ? (
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(24), letterSpacing: px(1), color: onInk, backgroundColor: props.palette.ink, paddingHorizontal: px(30), paddingVertical: py(14) }}>{props.subtitle.toUpperCase()}</Text>
            ) : null}
            {props.organizer ? <Text style={{ marginTop: py(14), fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(5), color: titleColor }}>{props.organizer.toUpperCase()}</Text> : null}
          </View>
        </KitRoot>
      );
    }

    case 'arch-marathon-clock':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ height: py(1344), borderBottomLeftRadius: px(540), borderBottomRightRadius: px(540), overflow: 'hidden', position: 'relative' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '59') }} />
            <View style={{ position: 'absolute', top: py(80), left: px(70), right: px(70), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(26), letterSpacing: px(6), color: acc('ink') }}>{eyebrow}</Text>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), color: onInk }}>42,195 KM</Text>
            </View>
            <View style={{ position: 'absolute', left: px(70), right: px(70), top: py(864) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ts(130), lineHeight: ts(124), color: onInk, letterSpacing: px(-3) }} numberOfLines={2}>{props.title.toUpperCase()}</Text>
              {props.subtitle ? <Text style={{ marginTop: py(14), fontFamily: SANS, fontSize: ms(24), color: onInk, opacity: 0.95 }}>{props.subtitle}</Text> : null}
            </View>
          </View>
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: py(576), padding: px(70) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ts(96), lineHeight: ts(96), color: props.palette.accent, letterSpacing: px(-3) }}>06:00</Text>
            <View style={{ flexDirection: 'row', gap: px(40), marginTop: py(30) }}>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(4), color: props.palette.primary }}>DÉPART</Text>
                <Text style={{ marginTop: py(6), fontFamily: SANS_MEDIUM, fontSize: ms(22), color: props.palette.text }}>{props.locationAddress || props.location}</Text>
              </View>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(4), color: props.palette.primary }}>DOSSARDS</Text>
                <Text style={{ marginTop: py(6), fontFamily: SANS_MEDIUM, fontSize: ms(22), color: props.palette.text }}>05h00</Text>
              </View>
            </View>
            {props.organizer ? <Text style={{ position: 'absolute', bottom: py(60), right: px(70), fontFamily: SANS_MEDIUM, fontSize: ms(20), letterSpacing: px(5), color: props.palette.accent }}>{props.organizer.toUpperCase()}</Text> : null}
          </View>
        </KitRoot>
      );

    case 'fullbleed-diagonal-slash':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '73') }} />
          <View style={{ position: 'absolute', left: px(-100), top: py(1180), width: px(1400), height: py(18), backgroundColor: props.palette.accent, transform: [{ rotate: '-8deg' }] }} />
          <View style={{ position: 'absolute', left: px(-100), top: py(1200), width: px(1400), height: py(220), backgroundColor: props.palette.primary, transform: [{ rotate: '-8deg' }] }} />
          <View style={{ position: 'absolute', top: py(90), left: px(80), right: px(80), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(26), letterSpacing: px(6), color: onInk }}>{eyebrow}</Text>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(26), color: props.palette.accent }}>// 01</Text>
          </View>
          <View style={{ position: 'absolute', left: px(80), top: py(1230), right: px(80), transform: [{ rotate: '-8deg' }] }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ts(170), lineHeight: ts(160), color: onPrimary, fontStyle: 'italic', letterSpacing: px(-4) }} numberOfLines={2}>{props.title.toUpperCase()}</Text>
          </View>
          {props.subtitle ? <Text style={{ position: 'absolute', left: px(80), right: px(80), bottom: py(220), fontFamily: SANS_MEDIUM, fontSize: ms(30), color: onInk }}>{props.subtitle.toUpperCase()}</Text> : null}
          <View style={{ position: 'absolute', left: px(80), right: px(80), bottom: py(100), flexDirection: 'row', justifyContent: 'space-between' }}>
            {props.locationAddress ? <Text style={{ fontFamily: SANS, fontSize: ms(22), color: onInk, opacity: 0.95 }}>{props.locationAddress}</Text> : null}
            {props.organizer ? <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(5), color: acc('ink') }}>{props.organizer.toUpperCase()}</Text> : null}
          </View>
        </KitRoot>
      );

    default:
      return null;
  }
}
