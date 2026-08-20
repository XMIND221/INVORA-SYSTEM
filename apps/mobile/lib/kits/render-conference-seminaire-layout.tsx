import type { ReactElement } from 'react';
import { Text, View } from 'react-native';
import type { InvoraKitProps } from './meta';
import type { StudioTune } from '@/lib/studio/studio-tune';
import { STUDIO_TUNE_DEFAULT } from '@/lib/studio/studio-tune';
import { accentOn, paletteOn, type PaletteBgRole } from '@/lib/studio/palette-contrast';
import {
  BottomGradientOverlay,
  CoverImage,
  EyebrowText,
  FooterBlock,
  KitRoot,
  LinearGradient,
  OvalPhotoFrame,
  SERIF,
  SANS,
  SANS_MEDIUM,
  formatEyebrow,
} from './kit-primitives';

const BASE_WIDTH = 1080;

const AGENDA_SLOTS = [
  { t: '08:30', l: 'Accueil & café' },
  { t: '09:30', l: 'Keynote d\'ouverture' },
  { t: '11:00', l: 'Panel — IA & Souveraineté' },
  { t: '14:00', l: 'Ateliers parallèles' },
  { t: '17:00', l: 'Cocktail networking' },
];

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
};

function ctx(
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune,
  eyebrow: string,
): LayoutCtx {
  const base = designBase(width, height);
  const sx = width / base.w;
  const sy = height / base.h;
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

/** Réutilise layouts mariage/baptême déjà implémentés dans render-kit-layout */
export const CONF_SEM_TEMPLATE_ALIASES: Record<string, string> = {
  'conf-thought-leader-magsplit': 'magazine-split-55',
  'conf-speaker-card-pass': 'digital-pass-medallion',
  'conf-forum-academique-arch': 'stained-glass-arch',
  'sem-retraite-calme-oval': 'palm-oval-arch',
  'sem-story-cohorte-fullbleed': 'story-soft-bottom',
  'sem-cercle-mentor-medallion': 'family-pass-medallion',
  'sem-certification-octagon': 'ceremonie-meditation-octagon-gradient',
};

function gridLines(c: LayoutCtx, step = 56) {
  const { width, height, px, py, props } = c;
  return (
    <>
      {Array.from({ length: Math.ceil(width / px(step)) }).map((_, i) => (
        <View
          key={`gx-${i}`}
          style={{
            position: 'absolute',
            left: px(i * step),
            top: 0,
            bottom: 0,
            width: 1,
            backgroundColor: alpha(props.palette.primary, '22'),
          }}
        />
      ))}
      {Array.from({ length: Math.ceil(height / py(step)) }).map((_, i) => (
        <View
          key={`gy-${i}`}
          style={{
            position: 'absolute',
            top: py(i * step),
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: alpha(props.palette.primary, '22'),
          }}
        />
      ))}
    </>
  );
}

function parseTitleLines(title: string): { lineA: string; lineB?: string } {
  const m = title.match(/^\s*(.+?)\s+(?:&|et)\s+(.+?)\s*$/i);
  if (m) return { lineA: m[1], lineB: m[2] };
  return { lineA: title };
}

export function renderConferenceSeminaireLayout(
  templateId: string,
  props: InvoraKitProps,
  width: number,
  height: number,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
  eyebrowText?: string,
): ReactElement | null {
  const eyebrow = eyebrowText ?? formatEyebrow(props.dateLabel, props.location);
  const c = ctx(props, width, height, tune, eyebrow);
  const { px, py, ts, ms, titleColor } = c;
  const pal = props.palette;
  const on = (bg: PaletteBgRole, title = false) => paletteOn(pal, bg, title);
  const acc = (bg: PaletteBgRole) => accentOn(pal, bg);
  const t = parseTitleLines(props.title);

  switch (templateId) {
    case 'conf-keynote-stage-bottombar':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: py(1280), opacity: 0.92 }} />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: py(1280), backgroundColor: alpha(props.palette.ink, '2E') }} />
          <View style={{ position: 'absolute', top: py(60), left: px(80), right: px(80), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(4), color: on('ink'), borderWidth: 1, borderColor: on('ink'), paddingHorizontal: px(18), paddingVertical: py(8) }}>
              {props.organizer.toUpperCase()}
            </Text>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(4), color: acc('ink') }}>
              {formatEyebrow(props.dateLabel, props.location, ' · ').toUpperCase()}
            </Text>
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: props.palette.primary, paddingHorizontal: px(80), paddingTop: py(70), paddingBottom: py(90) }}>
            <View style={{ width: px(120), height: 4, backgroundColor: props.palette.accent, marginBottom: py(16) }} />
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6), color: acc('primary') }}>KEYNOTE · MAIN STAGE</Text>
            <Text style={{ marginTop: py(12), fontFamily: SERIF, fontSize: ts(124), lineHeight: ts(124), color: on('primary', true) }}>{t.lineA}</Text>
            {t.lineB ? <Text style={{ fontFamily: SERIF, fontSize: ts(124), lineHeight: ts(124), color: on('primary', true) }}>{t.lineB}</Text> : null}
            {props.subtitle ? <Text style={{ marginTop: py(12), fontFamily: SANS, fontSize: ms(32), color: on('primary'), opacity: 0.92 }}>{props.subtitle}</Text> : null}
            <View style={{ flexDirection: 'row', marginTop: py(40), gap: px(80) }}>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4), color: acc('primary') }}>DATE</Text>
                <Text style={{ marginTop: py(4), fontFamily: SANS, fontSize: ms(32), color: on('primary') }}>{props.dateLabel}</Text>
              </View>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4), color: acc('primary') }}>LIEU</Text>
                <Text style={{ marginTop: py(4), fontFamily: SANS, fontSize: ms(32), color: on('primary') }}>{props.location}</Text>
              </View>
            </View>
          </View>
        </KitRoot>
      );

    case 'conf-agenda-minimal-grid':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: py(380) }} />
          <View style={{ position: 'absolute', top: py(380), left: 0, right: 0, bottom: 0, paddingHorizontal: px(90), paddingTop: py(60), paddingBottom: py(70) }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: py(36) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(5), color: props.palette.primary }}>{props.organizer.toUpperCase()}</Text>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(4), color: props.palette.accent }}>{formatEyebrow(props.dateLabel, props.location, ' | ').toUpperCase()}</Text>
            </View>
            <Text style={{ fontFamily: SERIF, fontSize: ts(84), lineHeight: ts(88), color: titleColor }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(14), fontFamily: SANS, fontSize: ms(24), color: props.palette.primary, opacity: 0.75 }}>{props.subtitle}</Text> : null}
            <View style={{ height: 2, backgroundColor: props.palette.ink, marginVertical: py(36) }} />
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(6), color: props.palette.primary, marginBottom: py(18) }}>PROGRAMME</Text>
            {AGENDA_SLOTS.map((row, i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: py(22), borderTopWidth: 1, borderTopColor: props.palette.ink }}>
                <Text style={{ width: px(160), fontFamily: SANS_MEDIUM, fontSize: ms(28), color: props.palette.accent }}>{row.t}</Text>
                <Text style={{ flex: 1, fontFamily: SANS, fontSize: ms(26), color: titleColor }}>{row.l}</Text>
              </View>
            ))}
            <View style={{ marginTop: py(30) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(26), color: titleColor }}>{props.location}</Text>
              {props.locationAddress ? <Text style={{ marginTop: py(4), fontFamily: SANS, fontSize: ms(18), color: props.palette.primary, opacity: 0.7 }}>{props.locationAddress}</Text> : null}
            </View>
          </View>
        </KitRoot>
      );

    case 'conf-innovation-lab-grid':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.6 }} />
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '73') }} />
          {gridLines(c, 48)}
          <View style={{ position: 'absolute', top: py(80), left: px(80), right: px(80), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: props.palette.accent, paddingHorizontal: px(16), paddingVertical: py(8), gap: px(10) }}>
              <View style={{ width: px(10), height: px(10), borderRadius: 999, backgroundColor: props.palette.accent }} />
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(4), color: acc('ink') }}>LIVE LAB</Text>
            </View>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(20), letterSpacing: px(4), color: on('ink') }}>{props.organizer.toUpperCase()}</Text>
          </View>
          <View style={{ position: 'absolute', left: px(80), right: px(80), bottom: py(110) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6), color: acc('ink'), marginBottom: py(24) }}>{formatEyebrow(props.dateLabel, props.location, ' · ').toUpperCase()}</Text>
            <Text style={{ fontFamily: SERIF, fontSize: ts(132), lineHeight: ts(130), color: on('ink', true) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(22), fontFamily: SANS, fontSize: ms(28), color: on('ink'), opacity: 0.9 }}>{props.subtitle}</Text> : null}
          </View>
        </KitRoot>
      );

    case 'conf-summit-corporate-logozone': {
      const initials = props.organizer.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase();
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.primary }}>
          <View style={{ paddingHorizontal: px(90), paddingTop: py(80), flexDirection: 'row', alignItems: 'center', gap: px(28) }}>
            <View style={{ width: px(110), height: px(110), borderWidth: 2, borderColor: props.palette.accent, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(36), letterSpacing: px(2), color: props.palette.accent }}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(24), color: on('primary') }}>{props.organizer}</Text>
              <Text style={{ marginTop: py(6), fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(5), color: acc('primary') }}>EXECUTIVE SUMMIT</Text>
            </View>
          </View>
          <View style={{ paddingHorizontal: px(90), marginTop: py(110) }}>
            <View style={{ width: px(90), height: 3, backgroundColor: props.palette.accent, marginBottom: py(40) }} />
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(6), color: acc('primary'), marginBottom: py(30) }}>{formatEyebrow(props.dateLabel, props.location, ' · ').toUpperCase()}</Text>
            <Text style={{ fontFamily: SERIF, fontSize: ts(116), lineHeight: ts(118), color: on('primary', true) }}>{t.lineA}</Text>
            {t.lineB ? <Text style={{ fontFamily: SERIF, fontSize: ts(116), lineHeight: ts(118), color: on('primary', true) }}>{t.lineB}</Text> : null}
            {props.subtitle ? <Text style={{ marginTop: py(30), fontFamily: SANS, fontSize: ms(28), color: on('primary'), opacity: 0.88 }}>{props.subtitle}</Text> : null}
          </View>
          <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: py(640) }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '52') }} />
            <View style={{ position: 'absolute', left: px(90), right: px(90), bottom: py(80) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(36), letterSpacing: px(4), color: on('ink', true) }}>{props.location.toUpperCase()}</Text>
              {props.locationAddress ? <Text style={{ marginTop: py(8), fontFamily: SANS, fontSize: ms(20), color: on('ink'), opacity: 0.9 }}>{props.locationAddress}</Text> : null}
            </View>
          </View>
        </KitRoot>
      );
    }

    case 'conf-badge-acces-strip':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ flexDirection: 'row', backgroundColor: props.palette.surface }}>
          <View style={{ width: px(360), height: '100%', position: 'relative' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: py(28), left: px(28), backgroundColor: props.palette.accent, paddingHorizontal: px(14), paddingVertical: py(8) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(3), color: on('accent', true) }}>ACCES</Text>
            </View>
          </View>
          <View style={{ flex: 1, paddingHorizontal: px(50), paddingVertical: py(46), justifyContent: 'center' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(4), color: props.palette.accent }}>BILLET · ENTRÉE GÉNÉRALE</Text>
            <Text style={{ marginTop: py(14), fontFamily: SERIF, fontSize: ts(44), lineHeight: ts(48), color: titleColor }} numberOfLines={2}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(8), fontFamily: SANS, fontSize: ms(16), color: props.palette.primary, opacity: 0.7 }}>{props.subtitle}</Text> : null}
            <View style={{ flexDirection: 'row', marginTop: py(30), gap: px(36) }}>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(3), color: props.palette.accent }}>DATE</Text>
                <Text style={{ marginTop: py(4), fontFamily: SANS, fontSize: ms(18), color: titleColor }}>{props.dateLabel}</Text>
              </View>
              <View>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(3), color: props.palette.accent }}>LIEU</Text>
                <Text style={{ marginTop: py(4), fontFamily: SANS, fontSize: ms(18), color: titleColor }}>{props.location}</Text>
              </View>
            </View>
          </View>
          <View style={{ width: px(4), justifyContent: 'space-around', alignItems: 'center' }}>
            {Array.from({ length: 18 }).map((_, i) => (
              <View key={i} style={{ width: 4, height: py(10), borderRadius: 2, backgroundColor: props.palette.primary, opacity: 0.4 }} />
            ))}
          </View>
          <View style={{ width: px(220), backgroundColor: props.palette.primary, padding: px(32), justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(3), color: acc('primary') }}>N°</Text>
            <Text style={{ fontFamily: SERIF, fontSize: ts(60), color: on('primary', true) }}>428</Text>
            <View style={{ width: px(50), height: 3, backgroundColor: props.palette.accent }} />
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(3), color: on('primary'), opacity: 0.92 }}>SEAT · A·12</Text>
          </View>
        </KitRoot>
      );

    case 'sem-billet-session-strip':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ flexDirection: 'row', backgroundColor: props.palette.surface }}>
          <View style={{ width: px(210), backgroundColor: props.palette.primary, padding: px(32), justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(4), color: acc('primary') }}>SESSION</Text>
            <Text style={{ fontFamily: SERIF, fontSize: ts(70), color: on('primary', true) }}>S·07</Text>
            <View style={{ width: px(50), height: 3, backgroundColor: props.palette.accent }} />
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(3), color: on('primary'), opacity: 0.92 }}>SALLE BAOBAB</Text>
          </View>
          <View style={{ width: px(4), justifyContent: 'space-around' }}>
            {Array.from({ length: 20 }).map((_, i) => (
              <View key={i} style={{ width: 4, height: py(10), borderRadius: 2, backgroundColor: props.palette.primary, opacity: 0.35 }} />
            ))}
          </View>
          <View style={{ flex: 1, padding: px(40), justifyContent: 'center' }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(13), letterSpacing: px(5), color: props.palette.primary }}>{props.organizer.toUpperCase()}</Text>
            <Text style={{ marginTop: py(8), fontFamily: SERIF, fontSize: ts(36), lineHeight: ts(40), color: titleColor }} numberOfLines={2}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(6), fontFamily: SANS, fontSize: ms(15), color: props.palette.primary, fontStyle: 'italic', opacity: 0.78 }}>{props.subtitle}</Text> : null}
            <View style={{ height: 1, backgroundColor: props.palette.primary, opacity: 0.25, marginVertical: py(18) }} />
            <Text style={{ fontFamily: SANS, fontSize: ms(18), color: titleColor }}>{props.dateLabel} · {props.location}</Text>
          </View>
          <View style={{ width: px(340), position: 'relative' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: py(28), right: px(28), borderWidth: 1, borderColor: props.palette.accent, paddingHorizontal: px(12), paddingVertical: py(6) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(12), letterSpacing: px(3), color: props.palette.text }}>ENTRÉE</Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'conf-panel-medallions':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <View style={{ height: py(1180), position: 'relative' }}>
            <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: alpha(props.palette.ink, '38') }} />
            <View style={{ position: 'absolute', top: py(70), left: px(80), right: px(80), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(22), letterSpacing: px(4), color: on('ink') }}>{props.organizer.toUpperCase()}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: props.palette.accent, paddingHorizontal: px(16), paddingVertical: py(8), gap: px(10) }}>
                <View style={{ width: px(10), height: px(10), borderRadius: 999, backgroundColor: props.palette.accent }} />
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(16), letterSpacing: px(4), color: acc('ink') }}>PANEL OUVERT</Text>
              </View>
            </View>
          </View>
          <View style={{ flex: 1, backgroundColor: props.palette.primary, paddingHorizontal: px(80), paddingTop: py(70), paddingBottom: py(90) }}>
            <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(20), letterSpacing: px(6), color: acc('primary'), marginBottom: py(24) }}>{formatEyebrow(props.dateLabel, props.location, ' · ').toUpperCase()}</Text>
            <Text style={{ fontFamily: SERIF, fontSize: ts(96), lineHeight: ts(100), color: on('primary', true) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(22), fontFamily: SANS, fontSize: ms(26), color: on('primary'), opacity: 0.88 }}>{props.subtitle}</Text> : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: py(60) }}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={{ width: px(120), height: px(120), borderRadius: 999, borderWidth: 4, borderColor: props.palette.accent, overflow: 'hidden', marginLeft: i === 0 ? 0 : px(-28) }}>
                  <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
                </View>
              ))}
              <View style={{ marginLeft: px(28) }}>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(4), color: acc('primary') }}>04 VOIX · 01 SCÈNE</Text>
                <Text style={{ marginTop: py(6), fontFamily: SANS, fontSize: ms(22), color: on('primary'), opacity: 0.9 }}>Modéré en direct</Text>
              </View>
            </View>
          </View>
        </KitRoot>
      );

    case 'conf-tech-future-terminal':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ backgroundColor: props.palette.ink }}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.45 }} />
          <LinearGradient colors={['transparent', props.palette.ink]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: py(400) }} />
          <View style={{ position: 'absolute', top: py(80), left: px(60), right: px(60), borderWidth: 1, borderColor: alpha(props.palette.accent, '88'), padding: px(24) }}>
            <Text style={{ fontFamily: SANS, fontSize: ms(14), color: props.palette.accent }}>{'>'} init africa.future</Text>
            <Text style={{ marginTop: py(20), fontFamily: SERIF, fontSize: ts(48), color: on('ink', true) }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(12), fontFamily: SANS, fontSize: ms(20), color: alpha(props.palette.surface, 'AA') }}>{props.subtitle}</Text> : null}
          </View>
          <FooterBlock palette={props.palette} onBg="ink" locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(50)} />
        </KitRoot>
      );

    case 'sem-workshop-focus-modules':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy} style={{ flexDirection: 'row' }}>
          <View style={{ width: px(420), backgroundColor: props.palette.accent, position: 'relative' }}>
            <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.35 }} />
            <OvalPhotoFrame uri={props.coverUri} top={py(170)} left={px(50)} width={px(320)} height={py(320)} ringColor={props.palette.surface} />
          </View>
          <View style={{ flex: 1, paddingHorizontal: px(56), paddingVertical: py(48), justifyContent: 'space-between' }}>
            <View>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(6), color: props.palette.accent }}>ATELIER · 3 MODULES</Text>
              <Text style={{ marginTop: py(16), fontFamily: SERIF, fontSize: ts(54), lineHeight: ts(58), color: titleColor }}>{props.title}</Text>
            </View>
            {['Module 1 · Cadre', 'Module 2 · Outils', 'Module 3 · Scénarios'].map((m, i) => (
              <View key={m} style={{ marginTop: py(16), flexDirection: 'row', alignItems: 'center', gap: px(12) }}>
                <View style={{ width: px(28), height: px(28), borderRadius: 999, backgroundColor: props.palette.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(12), color: on('primary') }}>{i + 1}</Text>
                </View>
                <Text style={{ fontFamily: SANS, fontSize: ms(18), color: props.palette.text }}>{m}</Text>
              </View>
            ))}
            <Text style={{ fontFamily: SANS, fontSize: ms(16), color: props.palette.text, opacity: 0.75 }}>{props.dateLabel} · {props.location}</Text>
          </View>
        </KitRoot>
      );

    case 'sem-exec-board-table':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <View style={{ paddingHorizontal: px(100), paddingTop: py(80), paddingBottom: py(80), flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(18), letterSpacing: px(5), color: props.palette.primary }}>{props.organizer.toUpperCase()}</Text>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), letterSpacing: px(3), color: props.palette.accent }}>N° 014 / 2026</Text>
            </View>
            <View style={{ height: 1, backgroundColor: props.palette.primary, marginVertical: py(30) }} />
            <Text style={{ fontFamily: SERIF, fontSize: ms(22), fontStyle: 'italic', color: props.palette.primary, marginBottom: py(14) }}>Aux membres du cercle,</Text>
            <Text style={{ fontFamily: SERIF, fontSize: ms(20), lineHeight: ms(30), color: props.palette.text, opacity: 0.85 }}>
              Vous êtes convié·e à prendre part à la session restreinte qui se tiendra dans un cadre choisi pour la qualité de ses échanges.
            </Text>
            <View style={{ marginTop: py(36), height: py(360), overflow: 'hidden' }}>
              <CoverImage uri={props.coverUri} style={{ width: '100%', height: '100%' }} />
            </View>
            <Text style={{ marginTop: py(40), fontFamily: SERIF, fontSize: ts(56), lineHeight: ts(58), color: titleColor }}>{props.title}</Text>
            {props.subtitle ? <Text style={{ marginTop: py(10), fontFamily: SERIF, fontSize: ms(18), fontStyle: 'italic', color: props.palette.primary, opacity: 0.75 }}>{props.subtitle}</Text> : null}
            <View style={{ marginTop: py(30) }}>
              <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(4), color: props.palette.accent }}>LE</Text>
              <Text style={{ fontFamily: SANS, fontSize: ms(22), color: titleColor }}>{props.dateLabel}</Text>
              <Text style={{ marginTop: py(12), fontFamily: SANS_MEDIUM, fontSize: ms(11), letterSpacing: px(4), color: props.palette.accent }}>À</Text>
              <Text style={{ fontFamily: SANS, fontSize: ms(22), color: titleColor }}>{props.location}</Text>
            </View>
          </View>
        </KitRoot>
      );

    case 'sem-parcours-learning-timeline':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <View style={{ position: 'absolute', left: px(120), top: py(200), bottom: py(200), width: 2, backgroundColor: props.palette.primary }} />
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={{ position: 'absolute', left: px(108), top: py(220 + i * 140), width: px(24), height: px(24), borderRadius: 999, backgroundColor: props.palette.accent, borderWidth: 3, borderColor: props.palette.primary }} />
          ))}
          <Text style={{ position: 'absolute', top: py(120), left: px(180), right: px(80), fontFamily: SERIF, fontSize: ts(52), color: titleColor }}>{props.title}</Text>
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(50)} />
        </KitRoot>
      );

    case 'sem-strategy-offsite-vertical':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <CoverImage uri={props.coverUri} style={{ position: 'absolute', top: py(120), left: px(80), width: px(720), height: py(720) }} />
          <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: px(160), backgroundColor: props.palette.primary }} />
          <Text style={{ position: 'absolute', bottom: py(180), left: px(80), right: px(200), fontFamily: SERIF, fontSize: ts(48), color: titleColor }}>{props.title}</Text>
          <EyebrowText value={eyebrow} color={props.palette.accent} bottom={py(100)} size={18} tracking={px(6)} />
        </KitRoot>
      );

    case 'sem-semaine-intensive-calendar':
      return (
        <KitRoot width={width} height={height} palette={props.palette} tune={tune} sx={c.sx} sy={c.sy}>
          <EyebrowText value={eyebrow} color={props.palette.primary} top={py(80)} size={18} tracking={px(6)} />
          <Text style={{ position: 'absolute', top: py(160), left: px(80), right: px(80), fontFamily: SERIF, fontSize: ts(48), color: titleColor }}>{props.title}</Text>
          <View style={{ position: 'absolute', top: py(320), left: px(80), right: px(80), flexDirection: 'row', flexWrap: 'wrap', gap: px(12) }}>
            {['LUN', 'MAR', 'MER', 'JEU', 'VEN'].map((d) => (
              <View key={d} style={{ width: px(170), height: py(120), borderWidth: 1, borderColor: props.palette.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: SANS_MEDIUM, fontSize: ms(14), color: props.palette.primary }}>{d}</Text>
              </View>
            ))}
          </View>
          <FooterBlock palette={props.palette} locationAddress={props.locationAddress} organizer={props.organizer} bottom={py(50)} />
        </KitRoot>
      );

    default:
      return null;
  }
}
