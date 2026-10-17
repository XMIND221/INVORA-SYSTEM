// INVORA Glass — référence d'implémentation React Native (Expo).
// Dépendances : expo-linear-gradient, expo-image (déjà courantes dans Expo).
// Rendu hors écran à la taille exacte du format, puis capture via sharePoster() (share-poster.ts).
// Les valeurs viennent de ../cartes-glass.json ; ce fichier les traduit en vues RN.
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import DATA from '../cartes-glass.json';

export type Format = 'story' | 'post' | 'lien';
export type Moment = 'annonce' | 'rebours' | 'jourj' | 'merci';
export type GlassEvent = { titre: string; organisateur: string; date: string; heure: string; lieu: string; slug: string; photo?: string };

// RN ne lit pas les chaînes CSS : équivalents structurés des tokens "glass" du JSON.
const GLASS = {
  nuit: { base: '#0B0E13', wash: ['rgba(11,14,19,0.28)', 'rgba(11,14,19,0.6)'], plate: ['rgba(255,255,255,0.20)', 'rgba(255,255,255,0.07)', 'rgba(255,255,255,0.12)'], gbd: 'rgba(255,255,255,0.32)', hi: 'rgba(255,255,255,0.45)', ink: '#F6F4EF', sub: 'rgba(246,244,239,0.74)', chip: 'rgba(255,255,255,0.08)', chipBd: 'rgba(255,255,255,0.2)', glowA: 0.55, shadow: 'rgba(0,0,0,0.45)', seal: 'brand/symbol-white.svg', word: 'brand/wordmark-white.svg' },
  perle: { base: '#EFE9DF', wash: ['rgba(248,244,236,0.42)', 'rgba(248,244,236,0.7)'], plate: ['rgba(255,255,255,0.78)', 'rgba(255,255,255,0.46)', 'rgba(255,255,255,0.62)'], gbd: 'rgba(255,255,255,0.92)', hi: '#FFFFFF', ink: '#1A1712', sub: '#5E574C', chip: 'rgba(255,255,255,0.55)', chipBd: 'rgba(255,255,255,0.95)', glowA: 0.7, shadow: 'rgba(80,60,30,0.2)', seal: 'brand/symbol-ink.svg', word: 'brand/wordmark-ink.svg' },
} as const;

const SIZE = DATA.formats as Record<Format, [number, number]>;
const K = { story: 1, post: 0.76, lien: 0.5 } as const; // facteur typographique (README « Taille du titre »)
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

export function findType(typeId: string) {
  for (const f of DATA.familles as any[]) {
    const t = f.types.find((x: any) => x.id === typeId);
    if (t) return { fam: f, type: t };
  }
  throw new Error('Type inconnu : ' + typeId);
}

function titleSize(t: string, serif: boolean, upper: boolean) {
  const L = t.length, s = serif ? [128, 110, 96, 84] : [100, 88, 76, 68];
  const v = L <= 16 ? s[0] : L <= 24 ? s[1] : L <= 32 ? s[2] : s[3];
  return upper ? v * 0.8 : v;
}

function badge(m: Moment, ev: GlassEvent) {
  const d = new Date(ev.date + 'T12:00:00');
  const mo: any = (DATA.moments as any)[m];
  if (m === 'annonce') return { big: String(d.getDate()), small: MOIS[d.getMonth()].replace('.', '').toUpperCase(), scale: mo.badgeScale, serif: false };
  if (m === 'jourj') return { big: ev.heure, small: mo.badgeSmall, scale: mo.badgeScale, serif: false };
  return { big: mo.badgeBig, small: mo.badgeSmall, scale: mo.badgeScale, serif: mo.badgeFont === 'serif-italic' };
}

function hexA(hex: string, a: number) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

// assets : résout un chemin du pack ("images/…", "brand/…") vers une source expo-image (voir assets-map.ts).
export function GlassPoster({ typeId, event, moment = 'annonce', format = 'story', verre, signature = true, assets }: {
  typeId: string; event: GlassEvent; moment?: Moment; format?: Format; verre?: 'nuit' | 'perle'; signature?: boolean; assets: (p: string) => any;
}) {
  const { fam, type } = findType(typeId);
  const v = (verre ?? fam.verre) as 'nuit' | 'perle';
  const g = GLASS[v];
  const [W, H] = SIZE[format], k = K[format];
  const mo: any = (DATA.moments as any)[moment];
  const photo = event.photo ? { uri: event.photo } : assets(type.photo ?? fam.photos.large);
  const tt = fam.titre, serif = /Cormorant/.test(tt.police);
  const titre = tt.majuscules ? event.titre.toUpperCase() : event.titre;
  const ts = titleSize(titre, serif, tt.majuscules) * k;
  const d = new Date(event.date + 'T12:00:00');
  const dateLong = JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];
  const dateChip = event.date.split('-').reverse().join('.');
  const b = badge(moment, event);
  const kicker = moment === 'annonce' ? fam.annonce : mo.kicker;
  const cta = String(mo.cta).replace('<heure>', event.heure);
  const center = fam.alignement === 'centre';
  const isLien = format === 'lien';
  const pad = isLien ? 36 : format === 'post' ? 40 : 46;
  const inset = format === 'story' ? { left: 72, right: 72, top: 110, bottom: 158 } : format === 'post' ? { left: 64, right: 64, top: 72, bottom: 112 } : { left: 40, right: 40, top: 40, bottom: 40 };
  const radius = isLien ? 38 : 64;
  const disc = isLien ? 150 : format === 'post' ? 190 : 226;

  return (
    <View style={{ width: W, height: H, backgroundColor: g.base, overflow: 'hidden' }} collapsable={false}>
      {/* 2. Ambiance : photo floutée débordante */}
      <Image source={photo} contentFit="cover" blurRadius={format === 'story' ? 64 : format === 'post' ? 56 : 48} style={{ position: 'absolute', left: -120, top: -120, width: W + 240, height: H + 240, opacity: 0.95 }} />
      {/* 3. Voile */}
      <LinearGradient colors={g.wash as any} style={StyleSheet.absoluteFill} />
      {/* 4. Lueur teintée (approximation RN du radial-gradient) */}
      <LinearGradient colors={[hexA(fam.teinte, g.glowA), hexA(fam.teinte, 0)]} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 0.6 }} style={StyleSheet.absoluteFill} />
      {/* 5. Plaque de verre */}
      <View style={{ position: 'absolute', ...inset, borderRadius: radius, shadowColor: g.shadow, shadowOpacity: 1, shadowRadius: 70, shadowOffset: { width: 0, height: 60 }, elevation: 24 }}>
        <LinearGradient colors={g.plate as any} locations={[0, 0.42, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, borderRadius: radius, borderWidth: 1.5, borderColor: g.gbd, borderTopColor: g.hi, padding: pad, overflow: 'hidden', flexDirection: isLien ? 'row' : 'column', gap: isLien ? 36 : 0 }}>
          {/* Ligne haute : sceau + label du type + date */}
          {!isLien && (
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Image source={assets(g.seal)} style={{ width: 34 * k, height: 34 * k }} contentFit="contain" />
                <Text style={{ fontFamily: 'GeistMono_500Medium', fontSize: 20 * k, letterSpacing: 5.2 * k, color: fam.accent }}>{type.label.toUpperCase()}</Text>
              </View>
              <View style={{ borderRadius: 999, backgroundColor: g.chip, borderWidth: 1, borderColor: g.chipBd, paddingVertical: 10 * k, paddingHorizontal: 22 * k }}>
                <Text style={{ fontFamily: 'GeistMono_500Medium', fontSize: 19 * k, letterSpacing: 2 * k, color: g.ink }}>{dateChip}</Text>
              </View>
            </View>
          )}
          {/* Fenêtre photo + pastille moment */}
          <View style={isLien ? { width: 420 } : { flex: 1, minHeight: 480 * k, marginTop: 34 * k }}>
            <View style={{ flex: 1, borderRadius: 44 * k, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' }}>
              <Image source={photo} contentFit="cover" style={{ position: 'absolute', left: '-5%', top: '-8.5%', width: '110%', height: '110%' }} />
            </View>
            <View style={{ position: 'absolute', right: 30 * k, bottom: 30 * k, width: disc, height: disc, borderRadius: disc / 2, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: b.serif ? 'CormorantGaramond_500Medium_Italic' : 'Geist_800ExtraBold', fontSize: disc * b.scale, color: fam.badgeInk, letterSpacing: -2 }}>{b.big}</Text>
              <Text style={{ fontFamily: 'GeistMono_500Medium', fontSize: 16 * (disc / 226), letterSpacing: 3, color: fam.badgeInk }}>{b.small}</Text>
            </View>
          </View>
          <View style={isLien ? { flex: 1, justifyContent: 'center' } : undefined}>
            {/* Bloc titre */}
            <View style={{ marginTop: isLien ? 0 : 48 * k, alignItems: center ? 'center' : 'flex-start', gap: 14 * k }}>
              <Text style={{ fontFamily: 'GeistMono_500Medium', fontSize: 22 * k, letterSpacing: 6.6 * k, color: fam.accent }}>{kicker}</Text>
              <Text style={{ fontFamily: serif ? 'CormorantGaramond_500Medium_Italic' : 'Geist_700Bold', fontSize: ts, lineHeight: ts * tt.interligne, color: g.ink, textAlign: center ? 'center' : 'left' }}>{titre}</Text>
              <Text style={{ fontFamily: 'Geist_400Regular', fontSize: 28 * k, color: g.sub }}>{event.organisateur}</Text>
            </View>
            {/* DATE / HEURE / LIEU */}
            <View style={{ flexDirection: 'row', gap: 14 * k, marginTop: 40 * k }}>
              {([['DATE', dateLong, 1], ['HEURE', event.heure, 0.62], ['LIEU', event.lieu, 1.45]] as const).map(([l, val, f]) => (
                <View key={l} style={{ flex: f, borderRadius: 28 * k, backgroundColor: g.chip, borderWidth: 1, borderColor: g.chipBd, paddingVertical: 18 * k, paddingHorizontal: 22 * k, gap: 6 * k }}>
                  <Text style={{ fontFamily: 'GeistMono_500Medium', fontSize: 15 * k, letterSpacing: 3 * k, color: g.sub }}>{l}</Text>
                  <Text numberOfLines={1} style={{ fontFamily: 'Geist_600SemiBold', fontSize: 27 * k, color: g.ink }}>{val}</Text>
                </View>
              ))}
            </View>
            {/* CTA + lien */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 34 * k }}>
              <Text style={{ fontFamily: 'Geist_600SemiBold', fontSize: 26 * k, color: g.ink }}>{cta}</Text>
              <Text style={{ fontFamily: 'GeistMono_400Regular', fontSize: 21 * k, color: fam.accent }}>{'invora.app/e/' + event.slug}</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
      {/* 7. Signature */}
      {signature && !isLien && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 62 * k, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14 }}>
          <Text style={{ fontFamily: 'GeistMono_500Medium', fontSize: 15, letterSpacing: 4, color: g.sub }}>VIA</Text>
          <Image source={assets(g.word)} style={{ width: 110, height: 18 }} contentFit="contain" />
        </View>
      )}
    </View>
  );
}
