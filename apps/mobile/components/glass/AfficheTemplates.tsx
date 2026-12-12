import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { EventMotifMark } from '@/components/create/EventMotifMark';
import type { EventMotif } from '@/lib/event-motif';
import { fonts } from '@/constants/theme';

/**
 * Les 10 styles d’affiche proposés à l’étape « Votre affiche ».
 * Inspirés de vrais imprimés (faire-part, couverture, polaroid, billet…) :
 * aplats, papier, filets fins — pas d’effets numériques.
 * Signature INVORA commune : sceau + « INVORA » en pied d’affiche.
 */

export type PosterStyleId =
  | 'signature'
  | 'faire-part'
  | 'couverture'
  | 'polaroid'
  | 'suisse'
  | 'billet'
  | 'carton'
  | 'grand-chiffre'
  | 'diptyque'
  | 'cadre';

export const POSTER_STYLES: { id: PosterStyleId; label: string }[] = [
  { id: 'signature', label: 'Signature' },
  { id: 'faire-part', label: 'Faire-part' },
  { id: 'couverture', label: 'Couverture' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'suisse', label: 'Éditorial' },
  { id: 'billet', label: 'Billet' },
  { id: 'carton', label: 'Carton' },
  { id: 'grand-chiffre', label: 'Grand chiffre' },
  { id: 'diptyque', label: 'Diptyque' },
  { id: 'cadre', label: 'Cadre or' },
];

export function isPosterStyleId(v: unknown): v is PosterStyleId {
  return typeof v === 'string' && POSTER_STYLES.some((s) => s.id === v);
}

export type TemplateCtx = {
  W: number;
  H: number;
  k: number;
  photoSource: unknown;
  ox: number;
  oy: number;
  titre: string;
  kicker: string;
  motif: EventMotif;
  typeLabel: string;
  organisateur: string;
  dateLong: string;
  day: string;
  month: string;
  year: string;
  heure: string;
  lieu: string;
  cta: string;
  slug: string;
  /** Couleur d’impression de la famille (lisible sur papier clair). */
  print: string;
  /** Couleur claire de la famille (lisible sur fond sombre). */
  bright: string;
  sealInk: unknown;
  sealWhite: unknown;
};

const PAPER = '#F4EFE6';
const PAPER_2 = '#EAE3D6';
const INK = '#1F1B16';
const INK_SOFT = '#5E574D';
const NIGHT = '#14161A';
const SERIF = 'Cormorant_600SemiBold';
const SERIF_IT = 'Cormorant_500Medium_Italic';

function size(t: string, steps: [number, number, number, number]) {
  const L = t.length;
  return L <= 14 ? steps[0] : L <= 22 ? steps[1] : L <= 32 ? steps[2] : steps[3];
}

function Photo({ c, style }: { c: TemplateCtx; style: object }) {
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: '#CFC8BC' }, style]}>
      {c.photoSource ? (
        <Image
          source={c.photoSource as never}
          contentFit="cover"
          style={{ position: 'absolute', left: `${-10 + c.ox * 10}%`, top: `${-10 + c.oy * 10}%`, width: '120%', height: '120%' }}
        />
      ) : null}
    </View>
  );
}

function Motif({ motif, color, scale }: { motif: EventMotif; color: string; scale: number }) {
  return (
    <View style={{ width: 36 * scale, height: 22 * scale, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 36, height: 22, transform: [{ scale }] }}>
        <EventMotifMark motif={motif} color={color} />
      </View>
    </View>
  );
}

/** Signature INVORA en pied d’affiche. */
function Mark({ c, dark, color }: { c: TemplateCtx; dark: boolean; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 * c.k }}>
      <Image source={(dark ? c.sealWhite : c.sealInk) as never} style={{ width: 26 * c.k, height: 26 * c.k }} contentFit="contain" />
      <Text style={{ fontFamily: fonts.display, fontSize: 17 * c.k, letterSpacing: 6 * c.k, color }}>INVORA</Text>
      <Text style={{ fontFamily: fonts.mono, fontSize: 15 * c.k, letterSpacing: 1 * c.k, color, opacity: 0.7 }}>
        {'· invora.app/e/' + c.slug}
      </Text>
    </View>
  );
}

function Mono({ c, children, color, s = 18, ls = 5 }: { c: TemplateCtx; children: ReactNode; color: string; s?: number; ls?: number }) {
  return <Text style={{ fontFamily: fonts.monoMedium, fontSize: s * c.k, letterSpacing: ls * c.k, color }}>{children}</Text>;
}

/* ── 2. Faire-part : papier crème, photo bordée de blanc, serif ─────────── */
function FairePart({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [150, 124, 100, 84]) * k;
  return (
    <View style={{ flex: 1, backgroundColor: PAPER, padding: 54 * k }}>
      <View style={{ flex: 1, borderWidth: 2, borderColor: c.print, padding: 12 * k }}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: c.print, alignItems: 'center', paddingHorizontal: 70 * k, paddingVertical: 80 * k }}>
          <Motif motif={c.motif} color={c.print} scale={2.4 * k} />
          <View style={{ marginTop: 40 * k }}>
            <Mono c={c} color={c.print}>{c.kicker}</Mono>
          </View>
          <Photo c={c} style={{ marginTop: 56 * k, width: '78%', flex: 1, borderWidth: 18 * k, borderColor: '#FFFFFF' }} />
          <Text style={{ marginTop: 60 * k, fontFamily: SERIF_IT, fontSize: ts, lineHeight: ts * 1.02, color: INK, textAlign: 'center' }}>
            {c.titre}
          </Text>
          {c.organisateur ? (
            <Text style={{ marginTop: 18 * k, fontFamily: SERIF, fontSize: 34 * k, color: INK_SOFT, textAlign: 'center' }}>{c.organisateur}</Text>
          ) : null}
          <View style={{ marginTop: 44 * k, width: 120 * k, height: 1.5, backgroundColor: c.print }} />
          <Text style={{ marginTop: 34 * k, fontFamily: SERIF, fontSize: 40 * k, color: INK, textAlign: 'center' }}>
            {c.dateLong} · {c.heure}
          </Text>
          <Text style={{ marginTop: 10 * k, fontFamily: SERIF, fontSize: 32 * k, color: INK_SOFT, textAlign: 'center' }}>{c.lieu}</Text>
        </View>
      </View>
      <View style={{ marginTop: 26 * k }}>
        <Mark c={c} dark={false} color={INK_SOFT} />
      </View>
    </View>
  );
}

/* ── 3. Couverture : photo pleine page, titre en tête façon magazine ───── */
function Couverture({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [168, 132, 106, 88]) * k;
  return (
    <View style={{ flex: 1, backgroundColor: NIGHT }}>
      <Photo c={c} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} />
      <LinearGradient
        colors={['rgba(0,0,0,0.62)', 'rgba(0,0,0,0.05)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.75)']}
        locations={[0, 0.34, 0.55, 1]}
        style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}
      />
      <View style={{ flex: 1, padding: 70 * k, justifyContent: 'space-between' }}>
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 2, borderBottomColor: '#FFFFFF', paddingBottom: 18 * k }}>
            <Mono c={c} color="#FFFFFF">{c.typeLabel.toUpperCase()}</Mono>
            <Mono c={c} color="#FFFFFF">{`${c.day}.${c.month}.${c.year}`}</Mono>
          </View>
          <Text style={{ marginTop: 30 * k, fontFamily: fonts.display, fontSize: ts, lineHeight: ts * 0.98, letterSpacing: -3 * k, color: '#FFFFFF' }}>
            {c.titre}
          </Text>
          <Text style={{ marginTop: 18 * k, fontFamily: fonts.sansSemiBold, fontSize: 30 * k, color: 'rgba(255,255,255,0.9)' }}>{c.kicker}</Text>
        </View>
        <View style={{ gap: 26 * k }}>
          <View style={{ flexDirection: 'row', gap: 40 * k }}>
            {([['Date', c.dateLong], ['Heure', c.heure], ['Lieu', c.lieu]] as const).map(([l, v]) => (
              <View key={l} style={{ flexShrink: 1, gap: 6 * k }}>
                <Mono c={c} color="rgba(255,255,255,0.7)" s={15} ls={3}>{l.toUpperCase()}</Mono>
                <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 30 * k, color: '#FFFFFF' }}>{v}</Text>
              </View>
            ))}
          </View>
          {c.organisateur ? <Text style={{ fontFamily: fonts.sans, fontSize: 26 * k, color: 'rgba(255,255,255,0.8)' }}>Par {c.organisateur}</Text> : null}
          <Mark c={c} dark color="#FFFFFF" />
        </View>
      </View>
    </View>
  );
}

/* ── 4. Polaroid : photo instantanée posée sur papier ──────────────────── */
function Polaroid({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [124, 104, 86, 72]) * k;
  return (
    <View style={{ flex: 1, backgroundColor: PAPER_2, padding: 80 * k, alignItems: 'center' }}>
      <View style={{ marginTop: 20 * k }}>
        <Mono c={c} color={c.print}>{c.kicker}</Mono>
      </View>
      <View
        style={{
          marginTop: 56 * k,
          width: '86%',
          flex: 1,
          backgroundColor: '#FFFFFF',
          padding: 34 * k,
          paddingBottom: 150 * k,
          transform: [{ rotate: '-2.5deg' }],
          shadowColor: '#000000',
          shadowOpacity: 0.22,
          shadowRadius: 26 * k,
          shadowOffset: { width: 0, height: 16 * k },
        }}
      >
        <Photo c={c} style={{ flex: 1 }} />
        <Text style={{ position: 'absolute', left: 40 * k, right: 40 * k, bottom: 46 * k, fontFamily: SERIF_IT, fontSize: 58 * k, color: INK_SOFT, textAlign: 'center' }}>
          {c.dateLong}
        </Text>
        <View style={{ position: 'absolute', top: -26 * k, alignSelf: 'center', width: 200 * k, height: 54 * k, backgroundColor: 'rgba(255,248,225,0.75)', transform: [{ rotate: '3deg' }] }} />
      </View>
      <Text style={{ marginTop: 74 * k, fontFamily: fonts.display, fontSize: ts, lineHeight: ts * 1.02, letterSpacing: -2 * k, color: INK, textAlign: 'center' }}>
        {c.titre}
      </Text>
      <Text style={{ marginTop: 20 * k, fontFamily: fonts.sansSemiBold, fontSize: 30 * k, color: INK_SOFT, textAlign: 'center' }}>
        {c.heure} · {c.lieu}
      </Text>
      <View style={{ marginTop: 40 * k }}>
        <Mark c={c} dark={false} color={INK_SOFT} />
      </View>
    </View>
  );
}

/* ── 5. Éditorial suisse : grille, grande typo, aplat de couleur ───────── */
function Suisse({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [150, 120, 98, 82]) * k;
  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF7', padding: 70 * k }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 4, borderTopColor: INK, paddingTop: 20 * k }}>
        <Mono c={c} color={INK}>{c.typeLabel.toUpperCase()}</Mono>
        <Mono c={c} color={INK}>{`N°${c.day}`}</Mono>
      </View>
      <Text style={{ marginTop: 50 * k, fontFamily: fonts.display, fontSize: ts, lineHeight: ts * 0.96, letterSpacing: -4 * k, color: INK }}>{c.titre}</Text>
      <View style={{ flex: 1, flexDirection: 'row', marginTop: 56 * k, gap: 28 * k }}>
        <View style={{ width: '34%', justifyContent: 'space-between' }}>
          <View style={{ backgroundColor: c.print, aspectRatio: 1, padding: 22 * k, justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: fonts.display, fontSize: 120 * k, lineHeight: 120 * k, color: '#FFFFFF', letterSpacing: -4 * k }}>{c.day}</Text>
            <Mono c={c} color="#FFFFFF" s={20}>{c.month}</Mono>
          </View>
          <View style={{ gap: 26 * k }}>
            {([['HEURE', c.heure], ['LIEU', c.lieu], ['PAR', c.organisateur]] as const)
              .filter(([, v]) => v)
              .map(([l, v]) => (
                <View key={l} style={{ borderTopWidth: 1.5, borderTopColor: INK, paddingTop: 10 * k, gap: 4 * k }}>
                  <Mono c={c} color={INK_SOFT} s={14} ls={3}>{l}</Mono>
                  <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 26 * k, color: INK }}>{v}</Text>
                </View>
              ))}
          </View>
        </View>
        <Photo c={c} style={{ flex: 1 }} />
      </View>
      <View style={{ marginTop: 36 * k, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Mono c={c} color={c.print} s={18} ls={4}>{c.kicker}</Mono>
      </View>
      <View style={{ marginTop: 26 * k }}>
        <Mark c={c} dark={false} color={INK_SOFT} />
      </View>
    </View>
  );
}

/* ── 6. Billet : ticket détachable avec talon ──────────────────────────── */
function Billet({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [120, 100, 84, 70]) * k;
  const notch = 46 * k;
  return (
    <View style={{ flex: 1, backgroundColor: '#23262B', padding: 70 * k, justifyContent: 'center' }}>
      <View style={{ flex: 1, backgroundColor: PAPER, borderRadius: 34 * k, overflow: 'hidden' }}>
        <Photo c={c} style={{ height: '46%' }} />
        <View style={{ flex: 1, padding: 50 * k, gap: 20 * k }}>
          <Mono c={c} color={c.print}>{c.kicker}</Mono>
          <Text style={{ fontFamily: fonts.display, fontSize: ts, lineHeight: ts * 1.02, letterSpacing: -2 * k, color: INK }}>{c.titre}</Text>
          {c.organisateur ? <Text style={{ fontFamily: fonts.sans, fontSize: 28 * k, color: INK_SOFT }}>{c.organisateur}</Text> : null}
        </View>
        {/* Perforation */}
        <View style={{ height: 2, marginHorizontal: notch, borderTopWidth: 3, borderStyle: 'dashed', borderColor: '#B9B0A2' }} />
        <View style={{ position: 'absolute', left: -notch / 2, bottom: 250 * k - notch / 2, width: notch, height: notch, borderRadius: notch, backgroundColor: '#23262B' }} />
        <View style={{ position: 'absolute', right: -notch / 2, bottom: 250 * k - notch / 2, width: notch, height: notch, borderRadius: notch, backgroundColor: '#23262B' }} />
        <View style={{ height: 250 * k, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 50 * k, gap: 34 * k }}>
          {([['DATE', c.dateLong], ['HEURE', c.heure], ['LIEU', c.lieu]] as const).map(([l, v], i) => (
            <View key={l} style={{ flex: i === 2 ? 1.5 : 1, gap: 6 * k }}>
              <Mono c={c} color={INK_SOFT} s={14} ls={3}>{l}</Mono>
              <Text numberOfLines={2} style={{ fontFamily: fonts.sansSemiBold, fontSize: 27 * k, color: INK }}>{v}</Text>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 4 * k, height: 120 * k }}>
            {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2].map((w, i) => (
              <View key={i} style={{ width: w * 3 * k, backgroundColor: INK }} />
            ))}
          </View>
        </View>
      </View>
      <View style={{ marginTop: 30 * k }}>
        <Mark c={c} dark color="#D9D3C7" />
      </View>
    </View>
  );
}

/* ── 7. Carton : photo en haut, texte imprimé en bas ───────────────────── */
function Carton({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [136, 112, 92, 78]) * k;
  return (
    <View style={{ flex: 1, backgroundColor: PAPER }}>
      <Photo c={c} style={{ height: '54%' }} />
      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 80 * k, paddingTop: 60 * k, paddingBottom: 50 * k }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 * k }}>
          <View style={{ width: 70 * k, height: 1.5, backgroundColor: c.print }} />
          <Mono c={c} color={c.print}>{c.kicker}</Mono>
          <View style={{ width: 70 * k, height: 1.5, backgroundColor: c.print }} />
        </View>
        <Text style={{ marginTop: 34 * k, fontFamily: SERIF, fontSize: ts, lineHeight: ts * 1.0, color: INK, textAlign: 'center' }}>{c.titre}</Text>
        {c.organisateur ? <Text style={{ marginTop: 14 * k, fontFamily: SERIF_IT, fontSize: 36 * k, color: INK_SOFT }}>{c.organisateur}</Text> : null}
        <View style={{ flex: 1 }} />
        <View style={{ flexDirection: 'row', alignSelf: 'stretch', borderTopWidth: 1.5, borderBottomWidth: 1.5, borderColor: INK, paddingVertical: 22 * k }}>
          {([c.dateLong, c.heure, c.lieu] as const).map((v, i) => (
            <Text
              key={i}
              numberOfLines={1}
              style={{
                flex: i === 2 ? 1.4 : 1,
                textAlign: 'center',
                fontFamily: fonts.sansSemiBold,
                fontSize: 27 * k,
                color: INK,
                borderLeftWidth: i ? 1.5 : 0,
                borderLeftColor: INK,
              }}
            >
              {v}
            </Text>
          ))}
        </View>
        <View style={{ marginTop: 30 * k }}>
          <Mark c={c} dark={false} color={INK_SOFT} />
        </View>
      </View>
    </View>
  );
}

/* ── 8. Grand chiffre : la date en très grand, photo en vignette ───────── */
function GrandChiffre({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [110, 94, 80, 68]) * k;
  return (
    <View style={{ flex: 1, backgroundColor: c.print, padding: 70 * k }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Mono c={c} color="#FFFFFF">{c.typeLabel.toUpperCase()}</Mono>
        <Mono c={c} color="#FFFFFF">{c.year}</Mono>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', marginTop: 10 * k }}>
        <Text style={{ fontFamily: fonts.display, fontSize: 560 * k, lineHeight: 520 * k, letterSpacing: -30 * k, color: '#FFFFFF' }}>{c.day}</Text>
        <Text style={{ marginLeft: 24 * k, marginBottom: 60 * k, fontFamily: SERIF_IT, fontSize: 96 * k, color: '#FFFFFF' }}>{c.month.toLowerCase()}</Text>
      </View>
      <View style={{ flex: 1, flexDirection: 'row', gap: 30 * k, marginTop: 20 * k }}>
        <Photo c={c} style={{ flex: 1.1, borderRadius: 6 * k }} />
        <View style={{ flex: 1, justifyContent: 'flex-end', gap: 24 * k }}>
          <Mono c={c} color="rgba(255,255,255,0.85)" s={16} ls={3}>{c.kicker}</Mono>
          <Text style={{ fontFamily: fonts.display, fontSize: ts, lineHeight: ts * 1.0, letterSpacing: -2 * k, color: '#FFFFFF' }}>{c.titre}</Text>
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 28 * k, color: '#FFFFFF' }}>{c.heure}</Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 26 * k, color: 'rgba(255,255,255,0.85)' }}>{c.lieu}</Text>
        </View>
      </View>
      <View style={{ marginTop: 40 * k }}>
        <Mark c={c} dark color="#FFFFFF" />
      </View>
    </View>
  );
}

/* ── 9. Diptyque : moitié photo, moitié papier ─────────────────────────── */
function Diptyque({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [104, 88, 74, 64]) * k;
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: PAPER }}>
      <Photo c={c} style={{ width: '50%' }} />
      <View style={{ flex: 1, padding: 54 * k, justifyContent: 'space-between' }}>
        <View style={{ gap: 30 * k }}>
          <Motif motif={c.motif} color={c.print} scale={2.2 * k} />
          <Mono c={c} color={c.print} s={16} ls={3}>{c.kicker}</Mono>
          <Text style={{ fontFamily: SERIF_IT, fontSize: ts, lineHeight: ts * 1.02, color: INK }}>{c.titre}</Text>
          {c.organisateur ? <Text style={{ fontFamily: fonts.sans, fontSize: 26 * k, color: INK_SOFT }}>{c.organisateur}</Text> : null}
        </View>
        <View style={{ gap: 22 * k }}>
          {([['DATE', c.dateLong], ['HEURE', c.heure], ['LIEU', c.lieu]] as const).map(([l, v]) => (
            <View key={l} style={{ borderTopWidth: 1.5, borderTopColor: c.print, paddingTop: 12 * k, gap: 4 * k }}>
              <Mono c={c} color={INK_SOFT} s={14} ls={3}>{l}</Mono>
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 28 * k, color: INK }}>{v}</Text>
            </View>
          ))}
          <View style={{ marginTop: 20 * k, alignItems: 'flex-start' }}>
            <Image source={c.sealInk as never} style={{ width: 30 * k, height: 30 * k }} contentFit="contain" />
            <Text style={{ marginTop: 8 * k, fontFamily: fonts.display, fontSize: 17 * k, letterSpacing: 6 * k, color: INK_SOFT }}>INVORA</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

/* ── 10. Cadre or : photo encadrée, fond sombre, filets dorés ──────────── */
function Cadre({ c }: { c: TemplateCtx }) {
  const k = c.k;
  const ts = size(c.titre, [130, 108, 90, 76]) * k;
  const gold = c.bright;
  return (
    <View style={{ flex: 1, backgroundColor: NIGHT, padding: 60 * k }}>
      <View style={{ flex: 1, borderWidth: 1.5, borderColor: gold, padding: 16 * k }}>
        <View style={{ flex: 1, borderWidth: 1, borderColor: gold, opacity: 1, alignItems: 'center', padding: 60 * k }}>
          <Mono c={c} color={gold}>{c.typeLabel.toUpperCase()}</Mono>
          <View style={{ marginTop: 46 * k, width: '84%', flex: 1, borderWidth: 2, borderColor: gold, padding: 14 * k }}>
            <Photo c={c} style={{ flex: 1 }} />
          </View>
          <View style={{ marginTop: 50 * k }}>
            <Motif motif={c.motif} color={gold} scale={2 * k} />
          </View>
          <Text style={{ marginTop: 26 * k, fontFamily: SERIF, fontSize: ts, lineHeight: ts * 1.02, letterSpacing: 2 * k, color: '#F4EEDF', textAlign: 'center' }}>
            {c.titre}
          </Text>
          <Text style={{ marginTop: 18 * k, fontFamily: SERIF_IT, fontSize: 38 * k, color: gold, textAlign: 'center' }}>
            {c.dateLong} · {c.heure}
          </Text>
          <Text style={{ marginTop: 8 * k, fontFamily: fonts.sans, fontSize: 26 * k, color: 'rgba(244,238,223,0.75)', textAlign: 'center' }}>{c.lieu}</Text>
        </View>
      </View>
      <View style={{ marginTop: 26 * k }}>
        <Mark c={c} dark color="rgba(244,238,223,0.8)" />
      </View>
    </View>
  );
}

export function renderTemplate(id: PosterStyleId, c: TemplateCtx): ReactNode {
  switch (id) {
    case 'faire-part':
      return <FairePart c={c} />;
    case 'couverture':
      return <Couverture c={c} />;
    case 'polaroid':
      return <Polaroid c={c} />;
    case 'suisse':
      return <Suisse c={c} />;
    case 'billet':
      return <Billet c={c} />;
    case 'carton':
      return <Carton c={c} />;
    case 'grand-chiffre':
      return <GrandChiffre c={c} />;
    case 'diptyque':
      return <Diptyque c={c} />;
    case 'cadre':
      return <Cadre c={c} />;
    default:
      return null;
  }
}
