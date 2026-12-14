import { memo, type ReactNode } from 'react';
import { View, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { SocialCardAuras } from '@/components/glass/SocialCardAuras';
import DATA from '@/lib/glass/cartes-glass.json';
import { glassAsset } from '@/lib/glass/assets-map';
import { findGlassType } from '@/lib/glass/resolve-type';
import { paintSocialCard, type SocialCardPaint, type SocialPaletteId } from '@/lib/glass/social-palette';
import { fonts } from '@/constants/theme';
import { AffichePoster } from '@/components/glass/AffichePoster';
import type { PosterStyleId } from '@/components/glass/AfficheTemplates';
import { InvoraWordmark } from '@/components/ux/InvoraWordmark';

export type Format = 'story' | 'post' | 'lien';
export type Moment = 'annonce' | 'rebours' | 'jourj' | 'merci';
export type GlassEvent = {
  titre: string;
  organisateur: string;
  date: string;
  heure: string;
  lieu: string;
  slug: string;
  photo?: string;
  photoOffsetX?: number;
  photoOffsetY?: number;
};

const SIZE = DATA.formats as Record<Format, [number, number]>;
const K = { story: 1, post: 0.76, lien: 0.5 } as const;
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

function titleSize(t: string, serif: boolean, upper: boolean) {
  const L = t.length;
  const s = serif ? [128, 110, 96, 84] : [100, 88, 76, 68];
  const v = L <= 16 ? s[0] : L <= 24 ? s[1] : L <= 32 ? s[2] : s[3];
  return upper ? v * 0.8 : v;
}

function badge(m: Moment, ev: GlassEvent) {
  const d = new Date(ev.date + 'T12:00:00');
  const mo = (DATA.moments as Record<string, { badgeScale: number; badgeSmall?: string; badgeBig?: string; badgeFont?: string }>)[m];
  if (m === 'annonce') {
    return {
      big: Number.isNaN(d.getTime()) ? '' : String(d.getDate()),
      small: Number.isNaN(d.getTime()) ? '' : MOIS[d.getMonth()]!.replace('.', '').toUpperCase(),
      scale: mo.badgeScale,
      serif: false,
    };
  }
  if (m === 'jourj') return { big: ev.heure, small: mo.badgeSmall ?? '', scale: mo.badgeScale, serif: false };
  return { big: mo.badgeBig ?? '', small: mo.badgeSmall ?? '', scale: mo.badgeScale, serif: mo.badgeFont === 'serif-italic' };
}

const PosterPhoto = memo(function PosterPhoto({
  uri,
  assetPath,
  assets,
  blur,
  bleed,
  width,
  height,
  offsetX = 0,
  offsetY = 0,
}: {
  uri?: string;
  assetPath?: string;
  assets: (path: string) => unknown;
  blur?: number;
  bleed?: boolean;
  width: number;
  height: number;
  offsetX?: number;
  offsetY?: number;
}) {
  const source = uri ? { uri } : assetPath ? assets(assetPath) : null;
  if (!source) return null;
  const cx = Math.max(-1, Math.min(1, offsetX));
  const cy = Math.max(-1, Math.min(1, offsetY));
  return (
    <Image
      source={source as never}
      contentFit="cover"
      blurRadius={blur}
      style={
        bleed
          ? {
              position: 'absolute',
              left: -120,
              top: -120,
              width: width + 240,
              height: height + 240,
              opacity: 0.95,
            }
          : {
              position: 'absolute',
              left: `${-12 + cx * 12}%`,
              top: `${-12 + cy * 12}%`,
              width: '124%',
              height: '124%',
            }
      }
    />
  );
});

function asColors(colors: string[]): [string, string, ...string[]] {
  return colors as [string, string, ...string[]];
}

function asLocations(locations: number[]): [number, number, ...number[]] {
  return locations as [number, number, ...number[]];
}

function GlassPlate({
  paint,
  radius,
  pad,
  isLien,
  children,
}: {
  paint: SocialCardPaint;
  radius: number;
  pad: number;
  isLien: boolean;
  children: ReactNode;
}) {
  const inner = {
    flex: 1,
    padding: pad,
    overflow: 'hidden' as const,
    flexDirection: isLien ? ('row' as const) : ('column' as const),
    gap: isLien ? 36 : 0,
  };
  if (!paint.rim) {
    return (
      <LinearGradient
        colors={asColors(paint.plate.colors)}
        locations={asLocations(paint.plate.locations)}
        start={paint.plate.start}
        end={paint.plate.end}
        style={{
          ...inner,
          borderRadius: radius,
          borderWidth: 1.5,
          borderColor: paint.border,
          borderTopColor: paint.highlight,
        }}
      >
        {children}
      </LinearGradient>
    );
  }
  return (
    <LinearGradient
      colors={asColors(paint.rim.colors)}
      locations={asLocations(paint.rim.locations)}
      start={paint.rim.start}
      end={paint.rim.end}
      style={{ flex: 1, borderRadius: radius, padding: 1.5 }}
    >
      <LinearGradient
        colors={asColors(paint.plate.colors)}
        locations={asLocations(paint.plate.locations)}
        start={paint.plate.start}
        end={paint.plate.end}
        style={{ ...inner, borderRadius: Math.max(0, radius - 1.5) }}
      >
        {children}
      </LinearGradient>
    </LinearGradient>
  );
}

export function glassPosterSize(format: Format): [number, number] {
  return SIZE[format];
}

export function GlassPoster({
  typeId,
  event,
  moment = 'annonce',
  format = 'story',
  paletteId = 'auto',
  signature = true,
  assets = glassAsset,
  posterStyle,
}: {
  typeId: string;
  event: GlassEvent;
  moment?: Moment;
  format?: Format;
  paletteId?: SocialPaletteId;
  signature?: boolean;
  assets?: (p: string) => unknown;
  posterStyle?: PosterStyleId;
}) {
  if ((format as string) !== 'lien') {
    const [aw, ah] = SIZE[format];
    return (
      <AffichePoster
        typeId={typeId}
        event={event}
        moment={moment}
        width={aw}
        height={ah}
        paletteId={paletteId}
        signature={signature}
        assets={assets}
        posterStyle={posterStyle}
      />
    );
  }
  const { fam, type } = findGlassType(typeId);
  const paint = paintSocialCard((fam as { id: string }).id, paletteId);
  const seal = paint.logo === 'ink' ? 'brand/symbol-ink.svg' : 'brand/symbol-white.svg';
  const [W, H] = SIZE[format];
  const k = K[format];
  const mo = (DATA.moments as Record<string, { kicker: string; cta: string }>)[moment];
  const photoUri = event.photo?.trim() || undefined;
  const photoAsset = photoUri ? undefined : (type.photo ?? (fam as { photos: { large: string } }).photos.large);
  const tt = (fam as { titre: { police: string; majuscules: boolean; interligne: number }; accent: string; badgeInk: string; alignement: string; annonce: string }).titre;
  const serif = /Cormorant/.test(tt.police);
  const titre = tt.majuscules ? event.titre.toUpperCase() : event.titre;
  const ts = titleSize(titre, serif, tt.majuscules) * k;
  const d = new Date(event.date + 'T12:00:00');
  const dateLong = Number.isNaN(d.getTime())
    ? event.date
    : JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
  const dateChip = event.date.includes('-') ? event.date.split('-').reverse().join('.') : event.date;
  const b = badge(moment, event);
  const kicker = moment === 'annonce' ? (fam as { annonce: string }).annonce : mo.kicker;
  const cta = String(mo.cta).replace('<heure>', event.heure);
  const center = (fam as { alignement: string }).alignement === 'centre';
  const isLien = format === 'lien';
  const pad = isLien ? 36 : format === 'post' ? 40 : 46;
  const inset =
    format === 'story'
      ? { left: 72, right: 72, top: 110, bottom: 158 }
      : format === 'post'
        ? { left: 64, right: 64, top: 72, bottom: 112 }
        : { left: 40, right: 40, top: 40, bottom: 40 };
  const radius = isLien ? 38 : 64;
  const disc = isLien ? 150 : format === 'post' ? 190 : 226;
  return (
    <View style={{ width: W, height: H, backgroundColor: paint.base, overflow: 'hidden' }} collapsable={false}>
      <PosterPhoto
        uri={photoUri}
        assetPath={photoAsset}
        assets={assets}
        blur={format === 'story' ? 64 : format === 'post' ? 56 : 48}
        bleed
        width={W}
        height={H}
      />
      <SocialCardAuras paint={paint} width={W} height={H} />
      <View
        style={{
          position: 'absolute',
          ...inset,
          borderRadius: radius,
          shadowColor: paint.shadow,
          shadowOpacity: 1,
          shadowRadius: 70,
          shadowOffset: { width: 0, height: 60 },
          elevation: 24,
        }}
      >
        <GlassPlate paint={paint} radius={radius} pad={pad} isLien={isLien}>
          <Image
            source={assets(seal) as never}
            contentFit="contain"
            style={{
              position: 'absolute',
              width: 920,
              height: 920,
              right: -190,
              bottom: -150,
              opacity: paint.sealOpacity,
            }}
          />
          {!isLien && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Image source={assets(seal) as never} style={{ width: 34 * k, height: 34 * k }} contentFit="contain" />
                <Text
                  style={{
                    fontFamily: fonts.monoMedium,
                    fontSize: 20 * k,
                    letterSpacing: 5.2 * k,
                    color: paint.accent,
                  }}
                >
                  {type.label.toUpperCase()}
                </Text>
              </View>
              {dateChip ? (
                <View
                  style={{
                    borderRadius: 999,
                    backgroundColor: paint.chip,
                    borderWidth: 1,
                    borderColor: paint.chipBorder,
                    paddingVertical: 10 * k,
                    paddingHorizontal: 22 * k,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.monoMedium,
                      fontSize: 19 * k,
                      letterSpacing: 2 * k,
                      color: paint.ink,
                    }}
                  >
                    {dateChip}
                  </Text>
                </View>
              ) : null}
            </View>
          )}
          <View style={isLien ? { width: 420 } : { flex: 1, minHeight: 480 * k, marginTop: 34 * k }}>
            <View
              style={{
                flex: 1,
                borderRadius: 44 * k,
                overflow: 'hidden',
                borderWidth: 1.5,
                borderColor: 'rgba(255,255,255,0.35)',
              }}
            >
              <PosterPhoto
                uri={photoUri}
                assetPath={photoAsset}
                assets={assets}
                width={W}
                height={H}
                offsetX={event.photoOffsetX}
                offsetY={event.photoOffsetY}
              />
            </View>
            <LinearGradient
              colors={asColors(paint.disc.colors)}
              locations={asLocations(paint.disc.locations)}
              start={paint.disc.start}
              end={paint.disc.end}
              style={{
                position: 'absolute',
                right: 30 * k,
                bottom: 30 * k,
                width: disc,
                height: disc,
                borderRadius: disc / 2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  fontFamily: b.serif ? 'Cormorant_500Medium_Italic' : fonts.sansBold,
                  fontSize: disc * b.scale,
                  color: paint.badgeInk,
                  letterSpacing: -2,
                }}
              >
                {b.big}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.monoMedium,
                  fontSize: 16 * (disc / 226),
                  letterSpacing: 3,
                  color: paint.badgeInk,
                }}
              >
                {b.small}
              </Text>
            </LinearGradient>
          </View>
          <View style={isLien ? { flex: 1, justifyContent: 'center' } : undefined}>
            <View style={{ marginTop: isLien ? 0 : 48 * k, alignItems: center ? 'center' : 'flex-start', gap: 14 * k }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 * k }}>
                {center ? <View style={{ width: 56 * k, height: 1, backgroundColor: paint.accent, opacity: 0.85 }} /> : null}
                <Text
                  style={{
                    fontFamily: fonts.monoMedium,
                    fontSize: 22 * k,
                    letterSpacing: 6.6 * k,
                    color: paint.accent,
                  }}
                >
                  {kicker}
                </Text>
                <View style={{ width: 56 * k, height: 1, backgroundColor: paint.accent, opacity: 0.85 }} />
              </View>
              <Text
                style={{
                  fontFamily: serif ? 'Cormorant_500Medium_Italic' : fonts.display,
                  fontSize: ts,
                  lineHeight: ts * tt.interligne,
                  color: paint.ink,
                  textAlign: center ? 'center' : 'left',
                }}
              >
                {titre}
              </Text>
              {event.organisateur ? (
                <Text style={{ fontFamily: fonts.sans, fontSize: 28 * k, color: paint.sub }}>{event.organisateur}</Text>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', gap: 14 * k, marginTop: 40 * k }}>
              {([['DATE', dateLong, 1], ['HEURE', event.heure || '—', 0.62], ['LIEU', event.lieu || '—', 1.45]] as const).map(
                ([l, val, f]) => (
                  <View
                    key={l}
                    style={{
                      flex: f,
                      borderRadius: 28 * k,
                      backgroundColor: paint.chip,
                      borderWidth: 1,
                      borderColor: paint.chipBorder,
                      paddingVertical: 18 * k,
                      paddingHorizontal: 22 * k,
                      gap: 6 * k,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.monoMedium,
                        fontSize: 15 * k,
                        letterSpacing: 3 * k,
                        color: paint.sub,
                      }}
                    >
                      {l}
                    </Text>
                    <Text numberOfLines={1} style={{ fontFamily: fonts.sansSemiBold, fontSize: 27 * k, color: paint.ink }}>
                      {val}
                    </Text>
                  </View>
                ),
              )}
            </View>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 34 * k,
              }}
            >
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 26 * k, color: paint.ink }}>{cta}</Text>
              <Text style={{ fontFamily: fonts.mono, fontSize: 21 * k, color: paint.accent }}>
                {'invora.app/e/' + event.slug}
              </Text>
            </View>
          </View>
        </GlassPlate>
      </View>
      {signature && !isLien ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 62 * k,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <Text style={{ fontFamily: fonts.monoMedium, fontSize: 15, letterSpacing: 4, color: paint.sub }}>VIA</Text>
          <InvoraWordmark height={18} tint={paint.ink} />
        </View>
      ) : null}
    </View>
  );
}
