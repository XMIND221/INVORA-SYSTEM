import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import type { InvoraKitProps } from './meta';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import { layoutPaletteRoles, paletteOn } from '@/lib/studio/palette-contrast';
import {
  CoverImage,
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

function splitTags(text: string): string[] {
  return text.split(/[·•|]/).map((s) => s.trim()).filter(Boolean);
}

/** Alias vers layouts déjà implémentés (anniv / mariage) */
export const FESTIVAL_SPECTACLE_TEMPLATE_ALIASES: Record<string, string> = {
  'billet-jour-j-2x4': 'anniv-ticket-strip-stub',
  'billet-vip-camp': 'digital-pass-medallion',
  'pass-3-jours-digital': 'digital-pass-medallion',
  'wristband-digital': 'digital-pass-medallion',
  'map-zone': 'magazine-split-55',
  'story-vibes-9x16': 'story-fullbleed-gradient',
  'story-coulisses': 'story-fullbleed-gradient',
  'billet-orchestre': 'anniv-ticket-strip-stub',
};

export function renderFestivalSpectacleLayout(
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
    case 'affiche-sunset':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          {[0.55, 0.42, 0.28, 0.16].map((ratio, i) => (
            <View key={i} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * ratio, backgroundColor: alpha(props.palette.ink, ['0D', '40', '8C', 'C7'][i]) }} />
          ))}
          <View style={{ position: 'absolute', top: py(200), right: px(80), width: px(360), height: px(360), borderRadius: px(180), borderWidth: 2, borderColor: props.palette.accent, opacity: 0.7 }} />
          <View style={{ position: 'absolute', top: py(240), right: px(120), width: px(280), height: px(280), borderRadius: px(140), borderWidth: 1, borderColor: props.palette.accent, opacity: 0.4 }} />
          <View style={{ position: 'absolute', bottom: py(110), left: px(60), right: px(60) }}>
            <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6) }}>{formatEyebrow(props.dateLabel, props.location).toUpperCase()}</Text>
            <Text style={{ marginTop: py(14), color: onInk, fontFamily: SANS_MEDIUM, fontSize: ts(180), lineHeight: ts(168), letterSpacing: px(-7) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(20), color: onInk, fontFamily: SANS, fontSize: ms(22), opacity: 0.92, lineHeight: ms(30) }}>{props.subtitle}</Text> : null}
          </View>
          <View style={{ position: 'absolute', bottom: py(40), left: px(60), right: px(60), flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: onInk, fontFamily: SANS, fontSize: ms(18), letterSpacing: px(2), opacity: 0.85 }}>{props.locationAddress}</Text>
            <Text style={{ color: onInk, fontFamily: SANS, fontSize: ms(18), letterSpacing: px(2), opacity: 0.85 }}>{props.organizer}</Text>
          </View>
        </KitRoot>
      );

    case 'lineup-monument-affiche': {
      const artists = splitTags(props.subtitle || '');
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.62, overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '47') }} />
          </View>
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: height * 0.38, backgroundColor: props.palette.primary }} />
          <View style={{ position: 'absolute', top: py(80), left: px(80), right: px(80), flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: px(60), height: 2, backgroundColor: props.palette.accent, marginRight: px(24) }} />
            <Text style={{ color: props.palette.accent, fontFamily: SANS_MEDIUM, fontSize: ms(26), letterSpacing: px(6) }}>{eyebrow}</Text>
          </View>
          <View style={{ position: 'absolute', top: py(200), left: px(60), right: px(60) }}>
            <Text style={{ color: onPrimary, fontFamily: SANS_MEDIUM, fontSize: ts(168), lineHeight: ts(156), letterSpacing: px(-4) }}>{props.title}</Text>
          </View>
          <View style={{ position: 'absolute', left: px(80), right: px(80), top: height * 0.42, padding: px(40), backgroundColor: props.palette.surface, borderWidth: 3, borderColor: props.palette.ink }}>
            <Text style={{ color: props.palette.ink, fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(4), marginBottom: py(20) }}>LINEUP OFFICIEL</Text>
            {artists.map((a, i) => (
              <Text key={i} style={{ color: i === 0 ? props.palette.accent : props.palette.ink, fontFamily: SANS_MEDIUM, fontSize: i === 0 ? ts(64) : ts(44), lineHeight: i === 0 ? ts(70) : ts(52), letterSpacing: px(-1) }}>{a}</Text>
            ))}
          </View>
          <View style={{ position: 'absolute', bottom: py(60), left: px(80), right: px(80), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <Text style={{ color: onInk, fontFamily: SANS, fontSize: ms(24), letterSpacing: px(2) }}>{props.organizer}</Text>
            <Text style={{ color: onInk, fontFamily: SANS, fontSize: ms(20), letterSpacing: px(1), textAlign: 'right' }}>{props.locationAddress}</Text>
          </View>
        </KitRoot>
      );
    }

    case 'collage-artists-affiche': {
      const tags = splitTags(props.subtitle || '').slice(0, 6);
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(60), backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ width: '100%', height: height * 0.55, position: 'relative', overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, padding: px(28), flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: onInk, fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4) }}>COLLAGE / SCÈNE PRINCIPALE</Text>
              <Text style={{ color: onInk, fontFamily: SANS, fontSize: ms(18), letterSpacing: px(4) }}>{props.dateLabel}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', marginTop: py(24), gap: px(18), height: py(220) }}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={{ flex: 1, position: 'relative', borderWidth: 2, borderColor: props.palette.ink, overflow: 'hidden' }}>
                <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
                <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: i === 1 ? alpha(props.palette.accent, '73') : alpha(props.palette.ink, '73') }} />
                <View style={{ position: 'absolute', bottom: py(12), left: px(12), right: px(12) }}>
                  <Text style={{ color: onInk, fontFamily: SANS_MEDIUM, fontSize: ms(20), lineHeight: ms(22) }}>{['SCENE A', 'SCENE B', 'SCENE C'][i]}</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={{ marginTop: py(32) }}>
            <Text style={{ color: props.palette.ink, fontFamily: SANS_MEDIUM, fontSize: ts(130), lineHeight: ts(120), letterSpacing: px(-5) }}>{props.title}</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: px(10), marginTop: py(24) }}>
              {tags.map((t, i) => (
                <View key={i} style={{ borderWidth: 1, borderColor: props.palette.ink, paddingHorizontal: px(14), paddingVertical: py(8) }}>
                  <Text style={{ color: props.palette.ink, fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(2) }}>{t.toUpperCase()}</Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{ position: 'absolute', bottom: py(50), left: px(60), right: px(60), flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: props.palette.ink, fontFamily: SANS, fontSize: ms(18), letterSpacing: px(2) }}>{props.location.toUpperCase()} · {props.locationAddress}</Text>
            <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(18), letterSpacing: px(2) }}>{props.organizer}</Text>
          </View>
        </KitRoot>
      );
    }

    case 'editorial-edition': {
      const artists = splitTags(props.subtitle || '');
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ paddingTop: py(50), paddingHorizontal: px(60), paddingBottom: py(24), borderBottomWidth: 4, borderBottomColor: props.palette.ink }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: props.palette.ink, fontFamily: SERIF, fontSize: ms(28), letterSpacing: px(4), fontStyle: 'italic' }}>Édition</Text>
              <Text style={{ color: props.palette.ink, fontFamily: SANS, fontSize: ms(16), letterSpacing: px(3) }}>VOL. 07 — {props.dateLabel.toUpperCase()}</Text>
            </View>
            <Text style={{ color: props.palette.ink, fontFamily: SERIF, fontSize: ts(160), lineHeight: ts(150), letterSpacing: px(-6), marginTop: py(8) }}>{props.title}</Text>
          </View>
          <View style={{ width: '100%', height: height * 0.5, position: 'relative', overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', bottom: py(20), left: px(30), paddingHorizontal: px(14), paddingVertical: py(6), backgroundColor: props.palette.surface }}>
              <Text style={{ color: props.palette.ink, fontFamily: SANS, fontSize: ms(12), letterSpacing: px(3) }}>FOTO — {props.location.toUpperCase()}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flex: 1, paddingHorizontal: px(60), paddingTop: py(28) }}>
            <View style={{ flex: 1, paddingRight: px(24) }}>
              <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(4) }}>AU SOMMAIRE</Text>
              <Text style={{ color: props.palette.ink, fontFamily: SERIF, fontSize: ms(26), lineHeight: ms(32), fontStyle: 'italic', marginTop: py(8) }}>
                Un édito photo de la nouvelle scène afro, signé par l'équipe de {props.organizer}.
              </Text>
            </View>
            <View style={{ flex: 1, borderLeftWidth: 1, borderLeftColor: props.palette.ink, paddingLeft: px(24) }}>
              <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(4) }}>LINEUP</Text>
              {artists.slice(0, 6).map((a, i) => (
                <Text key={i} style={{ color: props.palette.ink, fontSize: ms(18), letterSpacing: px(1), marginTop: py(8), fontFamily: i === 0 ? SANS_MEDIUM : SANS }}>{a}</Text>
              ))}
            </View>
          </View>
          <View style={{ paddingHorizontal: px(60), paddingBottom: py(40), flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 2, borderTopColor: props.palette.ink, paddingTop: py(18), marginHorizontal: px(60) }}>
            <Text style={{ color: props.palette.ink, fontFamily: SANS, fontSize: ms(14), letterSpacing: px(2) }}>{props.locationAddress}</Text>
            <Text style={{ color: props.palette.ink, fontFamily: SANS, fontSize: ms(14), letterSpacing: px(2) }}>{props.organizer}</Text>
          </View>
        </KitRoot>
      );
    }

    case 'affiche-art-deco':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(50), backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ flex: 1, borderWidth: 3, borderColor: props.palette.accent, padding: px(32) }}>
            <View style={{ alignItems: 'center', marginBottom: py(24) }}>
              <View style={{ width: px(280), height: py(140), borderTopLeftRadius: px(140), borderTopRightRadius: px(140), borderWidth: 2, borderColor: props.palette.accent, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(22), letterSpacing: px(8) }}>EST 1928</Text>
              </View>
            </View>
            <View style={{ width: '100%', height: py(620), position: 'relative', overflow: 'hidden' }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
              <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 2, borderColor: props.palette.accent, opacity: 0.35 }} />
            </View>
            <View style={{ alignItems: 'center', marginTop: py(32) }}>
              <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(18), letterSpacing: px(10) }}>{props.dateLabel.toUpperCase()}</Text>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ts(78), lineHeight: ts(86), textAlign: 'center', marginTop: py(16), letterSpacing: px(4) }}>{props.title.toUpperCase()}</Text>
              {props.subtitle ? <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(22), fontStyle: 'italic', textAlign: 'center', marginTop: py(12), opacity: 0.8 }}>{props.subtitle}</Text> : null}
            </View>
            <View style={{ alignItems: 'center', marginTop: 'auto' as const }}>
              <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(16), letterSpacing: px(6) }}>{props.location.toUpperCase()}</Text>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(18), fontStyle: 'italic', marginTop: py(4) }}>{props.locationAddress} · {props.organizer}</Text>
              <View style={{ width: px(240), height: py(80), borderBottomLeftRadius: px(120), borderBottomRightRadius: px(120), borderWidth: 2, borderColor: props.palette.accent, marginTop: py(16) }} />
            </View>
          </View>
        </KitRoot>
      );

    case 'affiche-tournee': {
      const cities = splitTags(props.subtitle || props.locationAddress || 'DAKAR · ABIDJAN · LAGOS · PARIS');
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.55 }} />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: props.palette.primary, opacity: 0.55 }} />
          <View style={{ position: 'absolute', top: py(110), left: px(60), right: px(60) }}>
            <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(22), letterSpacing: px(8) }}>TOURNÉE 2026</Text>
          </View>
          <View style={{ position: 'absolute', top: py(180), left: px(30), right: px(30) }}>
            {props.title.split(' ').map((w, i) => (
              <Text key={i} style={{ color: onPrimary, fontFamily: SERIF, fontSize: i === 0 ? ts(220) : ts(170), lineHeight: i === 0 ? ts(210) : ts(160), letterSpacing: px(-4), textAlign: i % 2 === 0 ? 'left' : 'right' }}>{w}</Text>
            ))}
          </View>
          <View style={{ position: 'absolute', bottom: py(200), left: px(60), right: px(60) }}>
            <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(14), letterSpacing: px(4), marginBottom: py(14) }}>ESCALES</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: px(16) }}>
              {cities.map((city, i) => (
                <Text key={i} style={{ color: city.toUpperCase() === props.location.toUpperCase() ? props.palette.accent : onPrimary, fontFamily: SERIF, fontSize: ms(28), letterSpacing: px(4) }}>{city.toUpperCase()}</Text>
              ))}
            </View>
          </View>
          <View style={{ position: 'absolute', bottom: py(70), left: px(60), right: px(60), flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: onPrimary, fontFamily: SERIF, fontSize: ms(22), fontStyle: 'italic' }}>{props.dateLabel} — {props.locationAddress}</Text>
            <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(16), letterSpacing: px(4) }}>{props.organizer.toUpperCase()}</Text>
          </View>
        </KitRoot>
      );
    }

    case 'rideau-rouge-affiche':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(60), backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: px(90), backgroundColor: props.palette.primary }} />
          <View style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: px(90), backgroundColor: props.palette.primary }} />
          <View style={{ position: 'absolute', top: 0, left: px(60), right: px(60), height: py(90), flexDirection: 'row' }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <View key={i} style={{ flex: 1, height: py(90), backgroundColor: props.palette.primary, borderBottomLeftRadius: px(45), borderBottomRightRadius: px(45), marginHorizontal: px(2) }} />
            ))}
          </View>
          <View style={{ position: 'absolute', top: py(220), left: px(130), right: px(130), bottom: py(520), overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '26') }} />
          </View>
          <View style={{ position: 'absolute', top: py(130), left: px(130), right: px(130), alignItems: 'center' }}>
            <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(30), letterSpacing: px(8), fontStyle: 'italic' }}>— LEVER DE RIDEAU —</Text>
          </View>
          <View style={{ position: 'absolute', bottom: py(240), left: px(130), right: px(130), alignItems: 'center' }}>
            <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(22), letterSpacing: px(6), marginBottom: py(12) }}>{props.dateLabel.toUpperCase()}</Text>
            <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ts(96), lineHeight: ts(92), textAlign: 'center', letterSpacing: px(-1) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(26), fontStyle: 'italic', textAlign: 'center', marginTop: py(16), opacity: 0.85 }}>{props.subtitle}</Text> : null}
          </View>
          <View style={{ position: 'absolute', bottom: 0, left: px(60), right: px(60), height: py(150), backgroundColor: props.palette.primary, opacity: 0.92 }} />
          <View style={{ position: 'absolute', bottom: py(60), left: px(130), right: px(130), alignItems: 'center' }}>
            <Text style={{ color: on('primary'), fontFamily: SERIF, fontSize: ms(22), fontStyle: 'italic' }}>{props.location} — {props.locationAddress}</Text>
            <Text style={{ color: acc('primary'), fontFamily: SANS, fontSize: ms(14), letterSpacing: px(4), marginTop: py(8) }}>{props.organizer.toUpperCase()}</Text>
          </View>
        </KitRoot>
      );

    case 'split-acte-i':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ flexDirection: 'row', backgroundColor: props.palette.surface }}>
          <View style={{ width: width / 2, height, position: 'relative', overflow: 'hidden' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '2E') }} />
            <View style={{ position: 'absolute', top: py(50), left: px(50) }}>
              <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(22), letterSpacing: px(8) }}>ACTE I</Text>
            </View>
            <View style={{ position: 'absolute', bottom: py(50), left: px(50), right: px(50) }}>
              <Text style={{ color: onInk, fontFamily: SERIF, fontSize: ms(22), fontStyle: 'italic', opacity: 0.9 }}>« Quand la scène s'ouvre, le monde retient son souffle. »</Text>
            </View>
          </View>
          <View style={{ width: width / 2, height, padding: px(60), backgroundColor: props.palette.primary, justifyContent: 'space-between' }}>
            <View>
              <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(22), letterSpacing: px(5), fontStyle: 'italic' }}>— DIPTYQUE —</Text>
              <Text style={{ color: onPrimary, fontFamily: SERIF, fontSize: ts(84), lineHeight: ts(86), marginTop: py(20), letterSpacing: px(-1) }}>{props.title}</Text>
              {props.subtitle ? <Text style={{ color: onPrimary, fontFamily: SERIF, fontSize: ms(24), fontStyle: 'italic', marginTop: py(18), opacity: 0.85 }}>{props.subtitle}</Text> : null}
            </View>
            <View>
              <View style={{ borderTopWidth: 1, borderTopColor: props.palette.accent, paddingTop: py(18) }}>
                <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(12), letterSpacing: px(4) }}>SOIRÉE D'OUVERTURE</Text>
                <Text style={{ color: onPrimary, fontFamily: SERIF, fontSize: ms(28), marginTop: py(6) }}>{props.dateLabel}</Text>
              </View>
              <View style={{ borderTopWidth: 1, borderTopColor: props.palette.accent, paddingTop: py(18), marginTop: py(18) }}>
                <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(12), letterSpacing: px(4) }}>SCÈNE</Text>
                <Text style={{ color: onPrimary, fontFamily: SERIF, fontSize: ms(28), marginTop: py(6) }}>{props.location}</Text>
                <Text style={{ color: onPrimary, fontFamily: SERIF, fontSize: ms(16), fontStyle: 'italic', marginTop: py(4), opacity: 0.7 }}>{props.locationAddress}</Text>
              </View>
              <Text style={{ color: onPrimary, fontFamily: SANS, fontSize: ms(12), letterSpacing: px(3), marginTop: py(24), opacity: 0.55 }}>{props.organizer.toUpperCase()}</Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'spotlight-circle':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.surface, overflow: 'hidden', justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ position: 'absolute', top: py(-200), left: width / 2 - px(800), width: px(1600), height: px(1600), borderRadius: px(800), backgroundColor: props.palette.accent, opacity: 0.06 }} />
          <View style={{ position: 'absolute', top: py(-100), left: width / 2 - px(600), width: px(1200), height: px(1200), borderRadius: px(600), backgroundColor: props.palette.accent, opacity: 0.08 }} />
          <View style={{ position: 'absolute', top: py(90), left: px(60), right: px(60), alignItems: 'center' }}>
            <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(20), letterSpacing: px(10) }}>{props.dateLabel.toUpperCase()}</Text>
          </View>
          <View style={{ width: px(760), height: px(760), borderRadius: px(380), overflow: 'hidden', borderWidth: 6, borderColor: props.palette.accent }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '2E') }} />
          </View>
          <View style={{ position: 'absolute', width: px(880), height: px(880), borderRadius: px(440), borderWidth: 1, borderColor: props.palette.accent, opacity: 0.45 }} />
          <View style={{ position: 'absolute', width: px(1000), height: px(1000), borderRadius: px(500), borderWidth: 1, borderColor: props.palette.accent, opacity: 0.2 }} />
          <View style={{ position: 'absolute', bottom: py(200), left: px(60), right: px(60), alignItems: 'center' }}>
            <Text style={{ color: on('ink'), fontFamily: SERIF, fontSize: ts(96), lineHeight: ts(96), textAlign: 'center', letterSpacing: px(-1) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ color: on('ink'), fontFamily: SERIF, fontSize: ms(24), fontStyle: 'italic', textAlign: 'center', marginTop: py(14), opacity: 0.85 }}>{props.subtitle}</Text> : null}
          </View>
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(80)} />
        </KitRoot>
      );

    case 'billet-premium':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.accent, padding: px(8) }}>
          <View style={{ flex: 1, backgroundColor: props.palette.surface, flexDirection: 'row' }}>
            <View style={{ width: px(380), padding: px(24), justifyContent: 'center', alignItems: 'center' }}>
              <View style={{ width: px(280), height: py(380), borderTopLeftRadius: px(140), borderTopRightRadius: px(140), overflow: 'hidden', borderWidth: 2, borderColor: props.palette.accent }}>
                <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
              </View>
            </View>
            <View style={{ width: 1, height: height - py(60), backgroundColor: props.palette.accent, marginTop: py(30), opacity: 0.5 }} />
            <View style={{ flex: 1, padding: px(32) }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(22), letterSpacing: px(5), fontStyle: 'italic' }}>— PREMIUM —</Text>
                <View style={{ paddingHorizontal: px(12), paddingVertical: py(4), borderWidth: 1, borderColor: props.palette.accent }}>
                  <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(3) }}>LOGE 04</Text>
                </View>
              </View>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ts(38), lineHeight: ts(40), marginTop: py(14), letterSpacing: px(-0.5) }}>{props.title}</Text>
              {props.subtitle ? <Text style={{ color: props.palette.text, fontFamily: SERIF, fontSize: ms(16), fontStyle: 'italic', marginTop: py(6), opacity: 0.8 }}>{props.subtitle}</Text> : null}
              <View style={{ flexDirection: 'row', marginTop: py(22), gap: px(24) }}>
                {[
                  { l: 'SOIRÉE', v: props.dateLabel },
                  { l: 'SALLE', v: props.location },
                  { l: 'FAUTEUIL', v: 'L · 12' },
                ].map((col, i) => (
                  <View key={i} style={{ flex: 1, borderTopWidth: 1, borderTopColor: props.palette.accent, paddingTop: py(8) }}>
                    <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(10), letterSpacing: px(3) }}>{col.l}</Text>
                    <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(18), marginTop: py(4) }}>{col.v}</Text>
                  </View>
                ))}
              </View>
              <Text style={{ position: 'absolute', bottom: py(32), left: px(32), right: px(32), color: props.palette.text, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(2), opacity: 0.55 }}>{props.organizer.toUpperCase()} · {props.locationAddress?.toUpperCase()}</Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'invitation-premiere':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(70), backgroundColor: props.palette.surface, overflow: 'hidden' }}>
          <View style={{ width: '100%', height: py(720), position: 'relative' }}>
            <View style={{ width: '100%', height: py(720), borderTopLeftRadius: px(470), borderTopRightRadius: px(470), overflow: 'hidden', borderWidth: 3, borderColor: props.palette.accent }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            </View>
            <View style={{ position: 'absolute', top: py(-20), alignSelf: 'center', width: px(84), height: px(84), borderRadius: px(42), backgroundColor: props.palette.surface, borderWidth: 2, borderColor: props.palette.accent, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(38), fontStyle: 'italic' }}>P</Text>
            </View>
          </View>
          <View style={{ alignItems: 'center', marginTop: py(32) }}>
            <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(22), letterSpacing: px(6), fontStyle: 'italic' }}>— INVITATION DE PREMIÈRE —</Text>
            <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ts(78), lineHeight: ts(80), textAlign: 'center', marginTop: py(14), letterSpacing: px(-1) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(24), fontStyle: 'italic', textAlign: 'center', marginTop: py(14), opacity: 0.8 }}>{props.subtitle}</Text> : null}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 'auto' as const, borderTopWidth: 1, borderTopColor: props.palette.accent, paddingTop: py(22) }}>
            <View>
              <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(3) }}>DATE</Text>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(22), marginTop: py(4) }}>{props.dateLabel}</Text>
            </View>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(3) }}>LIEU</Text>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(22), marginTop: py(4) }}>{props.location}</Text>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(16), fontStyle: 'italic', marginTop: py(2), opacity: 0.7 }}>{props.locationAddress}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(11), letterSpacing: px(3) }}>PRODUIT PAR</Text>
              <Text style={{ color: titleColor, fontFamily: SERIF, fontSize: ms(18), marginTop: py(4), textAlign: 'right' }}>{props.organizer}</Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'pass-maillon':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ padding: px(50), flexDirection: 'row', alignItems: 'center', backgroundColor: props.palette.surface }}>
          <View style={{ width: px(60), height: px(60), borderRadius: px(30), borderWidth: 4, borderColor: props.palette.accent }} />
          <View style={{ width: px(30), height: 4, backgroundColor: props.palette.accent }} />
          <View style={{ width: px(180), height: px(180), borderRadius: px(90), overflow: 'hidden', borderWidth: 4, borderColor: props.palette.accent }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '33') }} />
          </View>
          <View style={{ width: px(30), height: 4, backgroundColor: props.palette.accent }} />
          <View style={{ flex: 1, paddingHorizontal: px(36) }}>
            <Text style={{ color: props.palette.accent, fontFamily: SERIF, fontSize: ms(18), letterSpacing: px(5), fontStyle: 'italic' }}>— PASS MAILLON —</Text>
            <Text style={{ color: on('ink'), fontFamily: SERIF, fontSize: ts(42), lineHeight: ts(44), marginTop: py(10), letterSpacing: px(-0.5) }}>{props.title}</Text>
            <View style={{ height: 1, backgroundColor: props.palette.accent, marginVertical: py(16), opacity: 0.5 }} />
            <View style={{ flexDirection: 'row', gap: px(24) }}>
              {[
                { l: 'DATE', v: props.dateLabel },
                { l: 'SALLE', v: props.location },
                { l: 'PASS', v: 'SAISON' },
              ].map((col, i) => (
                <View key={i} style={{ flex: 1 }}>
                  <Text style={{ color: props.palette.accent, fontFamily: SANS, fontSize: ms(10), letterSpacing: px(3) }}>{col.l}</Text>
                  <Text style={{ color: on('ink'), fontFamily: SERIF, fontSize: ms(18), marginTop: py(4) }}>{col.v}</Text>
                </View>
              ))}
            </View>
            <Text style={{ color: on('ink'), fontFamily: SERIF, fontSize: ms(14), fontStyle: 'italic', marginTop: py(14), opacity: 0.65 }}>{props.organizer} — {props.locationAddress}</Text>
          </View>
          <View style={{ width: px(30), height: 4, backgroundColor: props.palette.accent }} />
          <View style={{ width: px(60), height: px(60), borderRadius: px(30), borderWidth: 4, borderColor: props.palette.accent }} />
        </KitRoot>
      );

    default:
      return null;
  }
}
