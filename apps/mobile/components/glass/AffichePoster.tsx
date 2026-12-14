import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { SocialCardAuras } from '@/components/glass/SocialCardAuras';
import { EventMotifMark } from '@/components/create/EventMotifMark';
import { AfficheDecor } from '@/components/glass/AfficheDecor';
import { FoilSeal, FoilTitle, foilFor } from '@/components/glass/AfficheFoil';
import { renderTemplate, type PosterStyleId } from '@/components/glass/AfficheTemplates';
import DATA from '@/lib/glass/cartes-glass.json';
import { glassAsset } from '@/lib/glass/assets-map';
import { findGlassType } from '@/lib/glass/resolve-type';
import { paintSocialCard, type SocialPaletteId } from '@/lib/glass/social-palette';
import type { EventMotif } from '@/lib/event-motif';
import { fonts } from '@/constants/theme';
import type { GlassEvent, Moment } from '@/components/glass/GlassPoster';
import { InvoraWordmark } from '@/components/ux/InvoraWordmark';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';

/**
 * Affiche INVORA — une direction artistique par famille (composition),
 * un motif et une accroche par type d’événement, une signature commune
 * (sceau, cadre fin, plaque de verre des infos, « VIA INVORA »).
 */

type Layout = 'arche' | 'medaillon' | 'editorial' | 'decale' | 'ecrin' | 'cercle' | 'immersif' | 'officiel';

const LAYOUT_BY_FAMILY: Record<string, Layout> = {
  famille: 'arche',
  religion: 'medaillon',
  business: 'editorial',
  education: 'decale',
  prestige: 'ecrin',
  associations: 'cercle',
  culture: 'immersif',
  institution: 'officiel',
};

/** Motif + accroche propres à chaque type d’événement. */
const TYPE_ART: Record<string, { motif: EventMotif; kicker: string }> = {
  mariage: { motif: 'rings', kicker: 'NOUS NOUS DISONS OUI' },
  bapteme: { motif: 'dove', kicker: 'BIENVENUE PARMI NOUS' },
  anniversaire: { motif: 'cake', kicker: 'ON FÊTE ÇA ENSEMBLE' },
  'baby-shower': { motif: 'feet', kicker: 'BÉBÉ ARRIVE BIENTÔT' },
  communion: { motif: 'laurel', kicker: 'UN JOUR DE GRÂCE' },
  'ceremonie-religieuse': { motif: 'dome', kicker: 'VOUS ÊTES CONVIÉS' },
  'conference-religieuse': { motif: 'conference', kicker: 'UNE PAROLE À PARTAGER' },
  'veillee-de-prieres': { motif: 'star', kicker: 'UNE NUIT DE PRIÈRES' },
  'retraite-spirituelle': { motif: 'laurel', kicker: 'UN TEMPS POUR SOI' },
  mawlid: { motif: 'crescent', kicker: 'CÉLÉBRONS ENSEMBLE' },
  iftar: { motif: 'crescent', kicker: 'ROMPONS LE JEÛNE ENSEMBLE' },
  'journee-religieuse': { motif: 'dome', kicker: 'UNE JOURNÉE DE FOI' },
  'rencontre-communautaire': { motif: 'handshake', kicker: 'TOUS ENSEMBLE' },
  'evenement-d-entreprise': { motif: 'star', kicker: 'À VOS AGENDAS' },
  seminaire: { motif: 'conference', kicker: 'APPRENDRE ET AVANCER' },
  'conference-professionnelle': { motif: 'conference', kicker: 'LES IDÉES QUI COMPTENT' },
  formation: { motif: 'cap', kicker: 'MONTEZ EN COMPÉTENCES' },
  'atelier-professionnel': { motif: 'diamond', kicker: 'ATELIER PRATIQUE' },
  networking: { motif: 'handshake', kicker: 'CONNECTONS-NOUS' },
  'reunion-vip': { motif: 'crown', kicker: 'SUR INVITATION' },
  'assemblee-generale': { motif: 'columns', kicker: 'VOTRE VOIX COMPTE' },
  'journee-culturelle-scolaire': { motif: 'music', kicker: 'LA CULTURE À L’ÉCOLE' },
  concours: { motif: 'trophy', kicker: 'QUE LE MEILLEUR GAGNE' },
  'remise-de-prix': { motif: 'trophy', kicker: 'L’EXCELLENCE RÉCOMPENSÉE' },
  'forum-etudiant': { motif: 'conference', kicker: 'VOTRE AVENIR COMMENCE ICI' },
  soutenance: { motif: 'cap', kicker: 'SOUTENANCE PUBLIQUE' },
  'conference-universitaire': { motif: 'conference', kicker: 'SAVOIRS PARTAGÉS' },
  'journee-portes-ouvertes': { motif: 'columns', kicker: 'VENEZ NOUS DÉCOUVRIR' },
  'gala-prive': { motif: 'crown', kicker: 'SAVE THE DATE' },
  'diner-prive': { motif: 'glass', kicker: 'UNE TABLE D’EXCEPTION' },
  'soiree-vip': { motif: 'star', kicker: 'ACCÈS PRIVILÉGIÉ' },
  'reception-privee': { motif: 'glass', kicker: 'VOUS ÊTES ATTENDUS' },
  'cocktail-prive': { motif: 'glass', kicker: 'LEVONS NOS VERRES' },
  'club-prive': { motif: 'diamond', kicker: 'MEMBRES & INVITÉS' },
  'rencontre-exclusive': { motif: 'diamond', kicker: 'EN PETIT COMITÉ' },
  'reunion-associative': { motif: 'handshake', kicker: 'REJOIGNEZ-NOUS' },
  'assemblee-communautaire': { motif: 'columns', kicker: 'LA PAROLE AUX HABITANTS' },
  'rencontre-de-quartier': { motif: 'music', kicker: 'LE QUARTIER EN FÊTE' },
  ong: { motif: 'laurel', kicker: 'AGIR ENSEMBLE' },
  cooperative: { motif: 'handshake', kicker: 'PRODUIRE ENSEMBLE' },
  'reunion-de-membres': { motif: 'handshake', kicker: 'ENTRE MEMBRES' },
  'evenement-caritatif': { motif: 'star', kicker: 'POUR LA BONNE CAUSE' },
  'ceremonie-traditionnelle': { motif: 'laurel', kicker: 'HONORER LA TRADITION' },
  'soiree-culturelle': { motif: 'music', kicker: 'UNE NUIT DE CULTURE' },
  'rencontre-des-ressortissants': { motif: 'handshake', kicker: 'RETROUVONS-NOUS' },
  'journee-du-patrimoine': { motif: 'columns', kicker: 'NOTRE MÉMOIRE VIVANTE' },
  'evenement-coutumier': { motif: 'laurel', kicker: 'SELON LA COUTUME' },
  'ceremonie-officielle': { motif: 'columns', kicker: 'ANNONCE OFFICIELLE' },
  inauguration: { motif: 'bow', kicker: 'OUVERTURE OFFICIELLE' },
  'rencontre-diplomatique': { motif: 'handshake', kicker: 'RENCONTRE BILATÉRALE' },
  'reunion-administrative': { motif: 'columns', kicker: 'ORDRE DU JOUR' },
  'forum-institutionnel': { motif: 'conference', kicker: 'DÉBATTRE, DÉCIDER' },
  'reception-officielle': { motif: 'glass', kicker: 'SUR INVITATION OFFICIELLE' },
};

const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const JOURS = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
const SERIF_ITALIC = 'Cormorant_500Medium_Italic';
const SERIF = 'Cormorant_600SemiBold';

function alpha(color: string, a: number): string {
  if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
    const n = parseInt(color.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  return color;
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

export function AffichePoster({
  typeId,
  event,
  moment = 'annonce',
  width: W,
  height: H,
  paletteId = 'auto',
  signature = true,
  assets = glassAsset,
  posterStyle = 'signature',
}: {
  typeId: string;
  event: GlassEvent;
  moment?: Moment;
  width: number;
  height: number;
  paletteId?: SocialPaletteId;
  signature?: boolean;
  assets?: (p: string) => unknown;
  posterStyle?: PosterStyleId;
}) {
  const { fam, type } = findGlassType(typeId);
  const famId = (fam as { id: string }).id;
  const layout = LAYOUT_BY_FAMILY[famId] ?? 'arche';
  const art = TYPE_ART[type.id] ?? { motif: 'laurel' as EventMotif, kicker: (fam as { annonce: string }).annonce };
  const paint = paintSocialCard(famId, paletteId);
  const light = paint.mode === 'light';
  const k = H >= 1800 ? 1 : 0.8;
  const seal = assets(paint.logo === 'ink' ? 'brand/symbol-ink.svg' : 'brand/symbol-white.svg');

  const photoUri = event.photo?.trim() || undefined;
  const photoAsset = photoUri ? undefined : (type.photo ?? (fam as { photos: { large: string } }).photos.large);
  const photoSource = (photoUri ? { uri: photoUri } : photoAsset ? assets(photoAsset) : null) as never;
  const ox = Math.max(-1, Math.min(1, event.photoOffsetX ?? 0));
  const oy = Math.max(-1, Math.min(1, event.photoOffsetY ?? 0));

  const tt = (fam as { titre: { police: string; majuscules: boolean; interligne: number } }).titre;
  const serif = /Cormorant/.test(tt.police);
  const upper = tt.majuscules;
  const titre = upper ? event.titre.toUpperCase() : event.titre;
  const L = titre.length;
  const base = serif ? (L <= 14 ? 168 : L <= 22 ? 136 : L <= 32 ? 112 : 92) : L <= 14 ? 132 : L <= 22 ? 108 : L <= 32 ? 88 : 74;
  const ts = (upper ? base * 0.78 : base) * k;
  const titleFont = serif ? (upper ? SERIF : SERIF_ITALIC) : fonts.display;

  const d = new Date(event.date + 'T12:00:00');
  const valid = !Number.isNaN(d.getTime());
  const dateLong = valid ? `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}` : event.date;
  const dateChip = event.date.includes('-') ? event.date.split('-').reverse().join('.') : event.date;
  const mo = (DATA.moments as Record<string, { kicker: string; cta: string; badgeSmall?: string; badgeBig?: string }>)[moment]!;
  const kicker = moment === 'annonce' ? art.kicker : mo.kicker;
  const cta = String(mo.cta).replace('<heure>', event.heure);
  const badgeBig =
    moment === 'annonce' ? (valid ? String(d.getDate()) : '') : moment === 'jourj' ? event.heure : (mo.badgeBig ?? '');
  const badgeSmall =
    moment === 'annonce' ? (valid ? MOIS[d.getMonth()]!.replace('.', '').toUpperCase() : '') : (mo.badgeSmall ?? '');

  const center = layout === 'arche' || layout === 'medaillon' || layout === 'ecrin' || layout === 'officiel';
  const fullPhoto = layout === 'editorial' || layout === 'immersif';
  const ink = paint.ink;
  const gold = paint.accent;
  const pad = 86 * k;

  if (posterStyle !== 'signature') {
    return (
      <View style={{ width: W, height: H, overflow: 'hidden' }} collapsable={false}>
        {renderTemplate(posterStyle, {
          W,
          H,
          k,
          photoSource,
          ox,
          oy,
          titre: event.titre,
          kicker,
          motif: art.motif,
          typeLabel: type.label,
          organisateur: event.organisateur,
          dateLong,
          day: valid ? String(d.getDate()).padStart(2, '0') : '',
          month: valid ? MOIS[d.getMonth()]!.replace('.', '').toUpperCase() : '',
          year: valid ? String(d.getFullYear()) : '',
          heure: event.heure || '—',
          lieu: event.lieu || '—',
          cta,
          slug: event.slug,
          print: foilFor(famId, true).stops[1]!,
          bright: foilFor(famId, false).stops[1]!,
          sealInk: INVORA_BRAND.symboleNoir,
          sealWhite: INVORA_BRAND.symboleBlanc,
        })}
      </View>
    );
  }

  /* ── Disque de date (signature) ────────────────────────────── */
  const discSize = 210 * k;
  const uid = `${type.id}-${W}-${H}-${moment}`;
  const foil = foilFor(famId, light);
  const sealFoil = foilFor(famId, false);
  const disc = (
    <View style={{ width: discSize, height: discSize, borderRadius: discSize / 2, shadowColor: '#000000', shadowOpacity: 0.35, shadowRadius: 24 * k, shadowOffset: { width: 0, height: 12 * k } }}>
      <FoilSeal
        id={`seal-${uid}`}
        size={discSize}
        big={badgeBig}
        small={badgeSmall}
        foil={sealFoil}
        fontBig={fonts.display}
        fontSmall={fonts.monoMedium}
      />
    </View>
  );

  const photo = (radius: number | object, extra?: object) => (
    <View
      style={[
        {
          overflow: 'hidden',
          backgroundColor: alpha(ink, 0.08),
          shadowColor: light ? '#000000' : gold,
          shadowOpacity: light ? 0.28 : 0.55,
          shadowRadius: 80 * k,
          shadowOffset: { width: 0, height: light ? 40 * k : 0 },
        },
        typeof radius === 'number' ? { borderRadius: radius } : radius,
        extra,
      ]}
    >
      {photoSource ? (
        <Image
          source={photoSource}
          contentFit="cover"
          style={{ position: 'absolute', left: `${-10 + ox * 10}%`, top: `${-10 + oy * 10}%`, width: '120%', height: '120%' }}
        />
      ) : null}
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0.32)', 'rgba(255,255,255,0)', 'rgba(255,255,255,0)']}
        locations={[0, 0.38, 0.47, 0.56, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.28)']}
        locations={[0.55, 1]}
        style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}
      />
    </View>
  );

  /* ── Bloc titre ────────────────────────────────────────────── */
  const titleBlock = (
    <View style={{ alignItems: center ? 'center' : 'flex-start', gap: 18 * k }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 * k }}>
        {center ? <View style={{ width: 54 * k, height: 1.5, backgroundColor: gold, opacity: 0.8 }} /> : null}
        <Text style={{ fontFamily: fonts.monoMedium, fontSize: 21 * k, letterSpacing: 6 * k, color: gold }}>{kicker}</Text>
        <View style={{ width: 54 * k, height: 1.5, backgroundColor: gold, opacity: 0.8 }} />
      </View>
      <FoilTitle
        id={`title-${uid}`}
        text={titre}
        width={W - pad * 2}
        fontSize={ts}
        lineHeight={ts * (serif ? 1 : 1.04)}
        fontFamily={titleFont}
        letterSpacing={upper ? 4 * k : serif ? 0 : -2.5 * k}
        charWidth={serif ? (upper ? 0.62 : 0.4) : 0.56}
        center={center}
        foil={foil}
      />
      {event.organisateur ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: 28 * k, color: paint.sub, textAlign: center ? 'center' : 'left' }}>
          {event.organisateur}
        </Text>
      ) : null}
    </View>
  );

  /* ── Héros selon la direction artistique de la famille ─────── */
  let hero: ReactNode;
  if (layout === 'arche') {
    const aw = W * 0.66;
    hero = (
      <View style={{ flex: 1, alignItems: 'center', gap: 46 * k }}>
        <View style={{ flex: 1, width: aw, marginTop: 20 * k }}>
          <View
            style={{
              position: 'absolute',
              left: -22 * k,
              right: -22 * k,
              top: -22 * k,
              bottom: -22 * k,
              borderTopLeftRadius: aw,
              borderTopRightRadius: aw,
              borderBottomLeftRadius: 30 * k,
              borderBottomRightRadius: 30 * k,
              borderWidth: 1.5,
              borderColor: alpha(gold, 0.55),
            }}
          />
          {photo({ borderTopLeftRadius: aw / 2, borderTopRightRadius: aw / 2, borderBottomLeftRadius: 18 * k, borderBottomRightRadius: 18 * k }, { flex: 1 })}
          <View style={{ position: 'absolute', right: -70 * k, bottom: 40 * k }}>{disc}</View>
          <View style={{ position: 'absolute', top: -70 * k, alignSelf: 'center' }}>
            <Motif motif={art.motif} color={gold} scale={3 * k} />
          </View>
        </View>
        {titleBlock}
      </View>
    );
  } else if (layout === 'medaillon') {
    const size = Math.min(W * 0.62, 660) * k;
    hero = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 54 * k }}>
        <Motif motif={art.motif} color={gold} scale={3.2 * k} />
        <View style={{ width: size, height: size }}>
          <View
            style={{
              position: 'absolute',
              left: -34 * k,
              top: -34 * k,
              width: size + 68 * k,
              height: size + 68 * k,
              borderRadius: size,
              borderWidth: 1.5,
              borderColor: alpha(gold, 0.45),
            }}
          />
          {photo(size / 2, { width: size, height: size, borderWidth: 3, borderColor: gold })}
          <View style={{ position: 'absolute', right: -40 * k, bottom: -10 * k }}>{disc}</View>
        </View>
        {titleBlock}
      </View>
    );
  } else if (layout === 'decale') {
    hero = (
      <View style={{ flex: 1, gap: 54 * k }}>
        <View style={{ flex: 1, marginRight: 34 * k, marginTop: 10 * k }}>
          <View
            style={{
              position: 'absolute',
              left: 34 * k,
              top: 34 * k,
              right: -34 * k,
              bottom: -34 * k,
              borderRadius: 56 * k,
              backgroundColor: alpha(gold, 0.22),
            }}
          />
          {photo(56 * k, { flex: 1 })}
          <View style={{ position: 'absolute', left: 36 * k, top: 36 * k, padding: 18 * k, borderRadius: 999, backgroundColor: alpha('#FFFFFF', 0.88) }}>
            <Motif motif={art.motif} color={gold} scale={2 * k} />
          </View>
          <View style={{ position: 'absolute', right: 30 * k, bottom: 30 * k }}>{disc}</View>
        </View>
        {titleBlock}
      </View>
    );
  } else if (layout === 'ecrin') {
    const ow = W * 0.5;
    hero = (
      <View style={{ flex: 1, alignItems: 'center', gap: 46 * k }}>
        <View style={{ flex: 1, width: ow, marginTop: 30 * k }}>
          <View
            style={{
              position: 'absolute',
              left: -26 * k,
              right: -26 * k,
              top: -26 * k,
              bottom: -26 * k,
              borderRadius: ow,
              borderWidth: 1.5,
              borderColor: alpha(gold, 0.6),
            }}
          />
          {photo(ow / 2, { flex: 1, borderWidth: 2, borderColor: gold })}
          <View style={{ position: 'absolute', right: -150 * k, bottom: 20 * k }}>{disc}</View>
        </View>
        <Motif motif={art.motif} color={gold} scale={2.4 * k} />
        {titleBlock}
      </View>
    );
  } else if (layout === 'cercle') {
    const size = W * 0.78;
    hero = (
      <View style={{ flex: 1, justifyContent: 'flex-end', gap: 40 * k }}>
        <View style={{ position: 'absolute', right: -W * 0.2, top: -40 * k, width: size, height: size }}>
          {photo(size / 2, { width: size, height: size, borderWidth: 3, borderColor: alpha('#FFFFFF', 0.9) })}
          <View style={{ position: 'absolute', left: -20 * k, bottom: 60 * k }}>{disc}</View>
        </View>
        <View style={{ flexDirection: 'row', gap: 14 * k, marginBottom: 10 * k }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={{ width: 16 * k, height: 16 * k, borderRadius: 8 * k, backgroundColor: gold, opacity: 0.25 + i * 0.15 }} />
          ))}
        </View>
        <Motif motif={art.motif} color={gold} scale={2.6 * k} />
        {titleBlock}
      </View>
    );
  } else if (layout === 'officiel') {
    hero = (
      <View style={{ flex: 1, alignItems: 'center', gap: 44 * k }}>
        <View
          style={{
            width: 170 * k,
            height: 170 * k,
            borderRadius: 85 * k,
            borderWidth: 2,
            borderColor: alpha(gold, 0.7),
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Motif motif={art.motif} color={gold} scale={2.6 * k} />
        </View>
        <View style={{ flex: 1, alignSelf: 'stretch' }}>
          {photo(20 * k, { flex: 1, borderWidth: 1.5, borderColor: alpha(gold, 0.6) })}
          <View style={{ position: 'absolute', right: 28 * k, bottom: 28 * k }}>{disc}</View>
        </View>
        <View style={{ width: 140 * k, height: 2, backgroundColor: gold, opacity: 0.7 }} />
        {titleBlock}
      </View>
    );
  } else {
    // editorial / immersif : la photo est le fond, le titre est posé dessus.
    hero = (
      <View style={{ flex: 1, justifyContent: 'flex-end', gap: 34 * k }}>
        {layout === 'editorial' && valid ? (
          <Text
            style={{
              position: 'absolute',
              right: -10 * k,
              top: 0,
              fontFamily: fonts.display,
              fontSize: 340 * k,
              lineHeight: 340 * k,
              letterSpacing: -14 * k,
              color: alpha(ink === '#FFFFFF' ? ink : '#FFFFFF', 0.16),
            }}
          >
            {String(d.getDate()).padStart(2, '0')}
          </Text>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Motif motif={art.motif} color={gold} scale={2.8 * k} />
          {disc}
        </View>
        {titleBlock}
      </View>
    );
  }

  /* ── Infos (plaque de verre signature) ─────────────────────── */
  const infos: [string, string, number][] = [
    ['DATE', dateLong, 1],
    ['HEURE', event.heure || '—', 0.62],
    ['LIEU', event.lieu || '—', 1.45],
  ];

  return (
    <View style={{ width: W, height: H, backgroundColor: paint.base, overflow: 'hidden' }} collapsable={false}>
      {/* Fond */}
      {photoSource ? (
        fullPhoto ? (
          <Image
            source={photoSource}
            contentFit="cover"
            style={{ position: 'absolute', left: `${-8 + ox * 8}%`, top: `${-8 + oy * 8}%`, width: '116%', height: layout === 'editorial' ? '74%' : '116%' }}
          />
        ) : (
          <Image source={photoSource} contentFit="cover" blurRadius={70} style={{ position: 'absolute', left: -140, top: -140, width: W + 280, height: H + 280, opacity: 0.9 }} />
        )
      ) : null}
      {fullPhoto ? (
        <LinearGradient
          colors={[alpha(paint.base, light ? 0.25 : 0.15), alpha(paint.base, light ? 0.55 : 0.35), alpha(paint.base, 0.96), paint.base]}
          locations={layout === 'editorial' ? [0, 0.3, 0.62, 0.75] : [0, 0.35, 0.72, 1]}
          style={{ position: 'absolute', left: 0, top: 0, width: W, height: H }}
        />
      ) : (
        <>
          <SocialCardAuras paint={paint} width={W} height={H} />
          <View style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, backgroundColor: alpha(paint.base, light ? 0.42 : 0.5) }} />
        </>
      )}

      <AfficheDecor layout={layout} width={W} height={H} accent={gold} ink={ink} light={light} word={type.label.split(/[\s’']/)[0]!.toUpperCase()} uid={uid} />

      {/* Motif géant en filigrane */}
      <View pointerEvents="none" style={{ position: 'absolute', right: -90 * k, top: H * 0.5, opacity: light ? 0.09 : 0.08 }}>
        <Motif motif={art.motif} color={gold} scale={15 * k} />
      </View>

      {/* Cadre fin signature */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: 34 * k,
          right: 34 * k,
          top: 34 * k,
          bottom: 34 * k,
          borderRadius: 52 * k,
          borderWidth: 1.5,
          borderColor: alpha(gold, 0.42),
        }}
      />
      {layout === 'ecrin' ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 50 * k,
            right: 50 * k,
            top: 50 * k,
            bottom: 50 * k,
            borderRadius: 40 * k,
            borderWidth: 1,
            borderColor: alpha(gold, 0.3),
          }}
        />
      ) : null}

      <View style={{ flex: 1, paddingHorizontal: pad, paddingTop: pad, paddingBottom: (signature ? 120 : 80) * k }}>
        {/* En-tête : sceau + type + date */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 70 * k }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 * k }}>
            <Image source={seal as never} style={{ width: 38 * k, height: 38 * k }} contentFit="contain" />
            <Text style={{ fontFamily: fonts.monoMedium, fontSize: 19 * k, letterSpacing: 5 * k, color: ink }}>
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
              <Text style={{ fontFamily: fonts.monoMedium, fontSize: 18 * k, letterSpacing: 2 * k, color: ink }}>{dateChip}</Text>
            </View>
          ) : null}
        </View>

        {hero}

        {/* Plaque de verre : infos pratiques */}
        <LinearGradient
          colors={paint.plate.colors as [string, string, ...string[]]}
          locations={paint.plate.locations as [number, number, ...number[]]}
          start={paint.plate.start}
          end={paint.plate.end}
          style={{
            marginTop: 54 * k,
            borderRadius: 34 * k,
            borderWidth: 1.5,
            borderColor: paint.border,
            borderTopColor: paint.highlight,
            padding: 28 * k,
            gap: 24 * k,
          }}
        >
          <View style={{ flexDirection: 'row' }}>
            {infos.map(([label, value, flex], i) => (
              <View
                key={label}
                style={{
                  flex,
                  paddingHorizontal: 16 * k,
                  borderLeftWidth: i === 0 ? 0 : 1,
                  borderLeftColor: paint.chipBorder,
                  gap: 6 * k,
                }}
              >
                <Text style={{ fontFamily: fonts.monoMedium, fontSize: 14 * k, letterSpacing: 3 * k, color: paint.sub }}>{label}</Text>
                <Text numberOfLines={1} style={{ fontFamily: fonts.sansSemiBold, fontSize: 26 * k, color: ink }}>
                  {value}
                </Text>
              </View>
            ))}
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 16 * k,
              paddingTop: 20 * k,
              borderTopWidth: 1,
              borderTopColor: paint.chipBorder,
            }}
          >
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 24 * k, color: ink }}>{cta}</Text>
            <Text style={{ fontFamily: fonts.mono, fontSize: 20 * k, color: gold }}>{'invora.app/e/' + event.slug}</Text>
          </View>
        </LinearGradient>
      </View>

      {signature ? (
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 60 * k,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <View style={{ width: 40 * k, height: 1, backgroundColor: gold, opacity: 0.6 }} />
          <Text style={{ fontFamily: fonts.monoMedium, fontSize: 15 * k, letterSpacing: 4, color: paint.sub }}>VIA</Text>
          <InvoraWordmark height={20 * k} tint={ink} />
          <View style={{ width: 40 * k, height: 1, backgroundColor: gold, opacity: 0.6 }} />
        </View>
      ) : null}
    </View>
  );
}
