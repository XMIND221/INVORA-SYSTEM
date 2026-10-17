import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { INVORA_BRAND, INVORA_TAGLINE } from '@/lib/invora-brand-assets';
import { venueVisitorControlKey } from '@/lib/venue-visitor-pass/live';
import { ZIP_PASS_DEMO, ZIP_PASS_STYLE } from '@/lib/venue-visitor-pass/zip-demo';
import type { EstablishmentType } from '@/types/professional-application';
import { fonts } from '@/constants/theme';
import { VENUE_PASS_WIDTH, venuePassHeight, type VenueVisitorPassSize } from '@/components/venue-visitor-pass/VenueVisitorPass';

const N = {
  bg: '#161826',
  surface: '#232532',
  text: '#e9e9ed',
  accent: '#9184d9',
  accent300: '#d2cefd',
  paper: '#f3f5fe',
  paper2: '#e4e7f5',
  ink: '#292b31',
  muted: '#75798c',
  mute2: '#9397ab',
  section: '#262a60',
  glow: '#353b80',
  line: 'rgba(233,233,237,0.16)',
};

const REF_W = 360;

type FaceProps = {
  type: EstablishmentType;
  s: (n: number) => number;
  width: number;
  height: number;
};

function rails(s: (n: number) => number, height: number, hole: string) {
  const n = Math.max(18, Math.floor(height / s(14)));
  return (
    <>
      <View style={[styles.rail, { height, left: 0 }]} pointerEvents="none">
        {Array.from({ length: n }, (_, i) => (
          <View
            key={`l${i}`}
            style={{
              width: s(7),
              height: s(7),
              borderRadius: s(4),
              backgroundColor: hole,
              marginLeft: -s(3),
              marginTop: i === 0 ? s(8) : s(7),
            }}
          />
        ))}
      </View>
      <View style={[styles.rail, { height, right: 0, alignItems: 'flex-end' }]} pointerEvents="none">
        {Array.from({ length: n }, (_, i) => (
          <View
            key={`r${i}`}
            style={{
              width: s(7),
              height: s(7),
              borderRadius: s(4),
              backgroundColor: hole,
              marginRight: -s(3),
              marginTop: i === 0 ? s(8) : s(7),
            }}
          />
        ))}
      </View>
    </>
  );
}

function Diamond({ s, color }: { s: (n: number) => number; color: string }) {
  return (
    <View
      style={{
        width: s(15),
        height: s(15),
        borderWidth: 1.5,
        borderColor: color,
        borderTopColor: 'transparent',
        borderRadius: 2,
        transform: [{ rotate: '45deg' }],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ width: s(3), height: s(3), backgroundColor: color }} />
    </View>
  );
}

function Lockup({ s, h = 16 }: { s: (n: number) => number; h?: number }) {
  const width = s(86);
  const height = s(h);
  return (
    <Image
      source={INVORA_BRAND.venueLockup}
      style={{ width, height }}
      resizeMode="contain"
      accessible
      accessibilityLabel="INVORA"
    />
  );
}

function Hatch({ s, label, h, light }: { s: (n: number) => number; label?: string; h: number; light?: boolean }) {
  return (
    <View
      style={{
        height: h,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: light ? N.paper2 : 'rgba(233,233,237,0.06)',
      }}
    >
      <Text
        style={{
          fontFamily: fonts.monoMedium,
          fontSize: s(7),
          letterSpacing: 1.2,
          color: light ? N.muted : N.mute2,
          textTransform: 'uppercase',
        }}
      >
        {label ?? 'Zone image établissement'}
      </Text>
    </View>
  );
}

function K({ s, c, children }: { s: (n: number) => number; c: string; children: string }) {
  return (
    <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(7), letterSpacing: 1.6, color: c, textTransform: 'uppercase' }}>
      {children}
    </Text>
  );
}

function ZipQr({ s, n = 82 }: { s: (n: number) => number; n?: number }) {
  return <InvoraSealQr value="INVORA:PREVIEW:OFFER" size={s(n)} accent={N.accent} variant="pass" label={false} />;
}

function Musee({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.musee;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.paper }]}>
      {rails(s, height, N.bg)}
      <View style={{ padding: s(30), paddingBottom: 0, flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(9) }}>
          <Diamond s={s} color={N.ink} />
          <Lockup s={s} />
        </View>
        <View style={{ width: s(52), height: s(52), alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: N.paper2 }}>
          <K s={s} c={N.muted}>
            Logo
          </K>
        </View>
      </View>
      <View style={{ paddingHorizontal: s(30), paddingTop: s(16) }}>
        <Hatch s={s} h={s(174)} light />
        <Text style={{ marginTop: s(7), fontFamily: fonts.mono, fontSize: s(8), letterSpacing: 1, color: N.muted }}>{d.extra}</Text>
      </View>
      <View style={{ paddingHorizontal: s(30), paddingTop: s(22) }}>
        <K s={s} c={N.muted}>
          {d.eyebrow}
        </K>
        <Text style={{ marginTop: s(11), fontFamily: fonts.display, fontSize: s(22), lineHeight: s(24), color: N.ink }}>{d.venue}</Text>
      </View>
      <View style={{ marginTop: 'auto', padding: s(28), paddingTop: s(16) }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: s(12), paddingTop: s(16), borderTopWidth: 1, borderTopColor: N.paper2 }}>
          {[
            ['Titulaire', d.holder],
            ['Date', d.date],
            ['Heure', d.time],
            ['Accès', d.access],
            ['Personnes', d.people],
            ['Prix', d.price],
          ].map(([l, v]) => (
            <View key={l} style={{ width: '47%' }}>
              <K s={s} c={N.muted}>
                {l}
              </K>
              <Text style={{ marginTop: 4, fontFamily: fonts.sansMedium, fontSize: s(12), color: N.ink }}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: s(16) }}>
          <View>
            <K s={s} c={N.muted}>
              Réservation
            </K>
            <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.ink }}>{d.serial}</Text>
            <Text style={{ marginTop: s(12), fontFamily: fonts.mono, fontSize: s(7), letterSpacing: 2, color: N.muted }}>{INVORA_TAGLINE}</Text>
          </View>
          <ZipQr s={s} />
        </View>
      </View>
    </View>
  );
}

function Institution({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.institution_culturelle;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.section }]}>
      {rails(s, height, N.bg)}
      <View style={{ position: 'absolute', top: s(-70), right: s(-70), width: s(280), height: s(280), borderRadius: s(140), borderWidth: 1, borderColor: 'rgba(233,233,237,0.09)' }} />
      <View style={{ padding: s(32), paddingTop: s(34) }}>
        <K s={s} c={N.accent300}>
          {d.eyebrow}
        </K>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(9), marginTop: s(9) }}>
          <Diamond s={s} color={N.accent} />
          <Lockup s={s} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', paddingHorizontal: s(32), gap: s(18) }}>
        <View style={{ width: s(104) }}>
          <Hatch s={s} h={s(132)} />
        </View>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <K s={s} c={N.accent300}>
            Établissement
          </K>
          <Text style={{ marginTop: s(8), fontFamily: fonts.display, fontSize: s(18), lineHeight: s(21), color: N.text }}>{d.venue}</Text>
          <Text style={{ marginTop: s(10), fontFamily: fonts.sans, fontSize: s(10), color: N.mute2 }}>{d.extra}</Text>
        </View>
      </View>
      <View style={{ paddingHorizontal: s(32), paddingTop: s(28), flexDirection: 'row', flexWrap: 'wrap', gap: s(14) }}>
        {[
          ['Titulaire / holder', d.holder],
          ["Type d'accès", d.access],
          ['Date / heure', `${d.date} · ${d.time}`],
          ['Personnes', d.people],
          ['Prix', d.price],
          ['Validité', 'Journée'],
        ].map(([l, v]) => (
          <View key={l} style={{ width: '47%' }}>
            <K s={s} c={N.mute2}>
              {l}
            </K>
            <Text style={{ marginTop: 4, fontFamily: fonts.sansMedium, fontSize: s(12), color: N.text }}>{v}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 'auto', padding: s(30), flexDirection: 'row', alignItems: 'flex-end', gap: s(16) }}>
        <View style={{ flex: 1 }}>
          <K s={s} c={N.mute2}>
            Zone lisible par machine
          </K>
          <Text style={{ marginTop: 8, fontFamily: fonts.mono, fontSize: s(9), color: N.accent300 }}>{d.serial}</Text>
        </View>
        <View style={{ backgroundColor: N.paper, borderRadius: 8, padding: 6 }}>
          <ZipQr s={s} n={72} />
        </View>
      </View>
    </View>
  );
}

function Galerie({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.galerie;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.paper }]}>
      {rails(s, height, N.bg)}
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: N.ink, zIndex: 8 }} />
      <View style={{ padding: s(34), paddingBottom: 0, flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.mono, fontSize: s(8), lineHeight: s(15), letterSpacing: 2, color: N.muted }}>
          ACCÈS{'\n'}VERNISSAGE
        </Text>
        <View style={{ width: s(38), height: s(38), backgroundColor: N.paper2, alignItems: 'center', justifyContent: 'center' }}>
          <K s={s} c={N.muted}>
            Logo
          </K>
        </View>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Hatch s={s} h={s(190)} light label="Zone image" />
        <Text style={{ marginTop: s(11), fontFamily: fonts.mono, fontSize: s(8), color: N.muted, textAlign: 'center' }}>
          {d.venue}
          {'\n'}
          {d.extra}
        </Text>
      </View>
      <View style={{ padding: s(34) }}>
        <Text style={{ fontFamily: fonts.display, fontSize: s(28), lineHeight: s(30), color: N.ink }}>{d.venue.replace(' ', '\n')}</Text>
        <View style={{ flexDirection: 'row', marginTop: s(20), justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <View>
            <K s={s} c={N.muted}>
              {d.date} · {d.time}
            </K>
            <Text style={{ marginTop: 8, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.ink }}>{d.serial}</Text>
          </View>
          <ZipQr s={s} n={68} />
        </View>
      </View>
    </View>
  );
}

function HeroNight({
  s,
  width,
  height,
  type,
  photoH,
  grommet,
  festoon,
  metalTitle,
}: FaceProps & { photoH: number; grommet?: boolean; festoon?: boolean; metalTitle?: boolean }) {
  const d = ZIP_PASS_DEMO[type];
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.bg }]}>
      {rails(s, height, N.bg)}
      <View style={{ height: photoH }}>
        <Hatch s={s} h={photoH} />
        {grommet ? (
          <View
            style={{
              position: 'absolute',
              top: s(26),
              alignSelf: 'center',
              left: (width - s(74)) / 2,
              width: s(74),
              height: s(11),
              borderRadius: 99,
              backgroundColor: N.bg,
            }}
          />
        ) : null}
        <View style={{ position: 'absolute', left: s(26), right: s(26), bottom: s(18) }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8), marginBottom: s(10) }}>
            <Diamond s={s} color={N.accent} />
            <Lockup s={s} />
          </View>
          <K s={s} c={N.accent300}>
            {d.eyebrow}
          </K>
          <Text
            style={{
              marginTop: s(8),
              fontFamily: fonts.display,
              fontSize: s(type === 'exposition' ? 36 : 26),
              lineHeight: s(type === 'exposition' ? 34 : 28),
              color: metalTitle ? N.mute2 : N.text,
            }}
          >
            {d.venue}
          </Text>
        </View>
        {festoon ? (
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: s(13),
              backgroundColor: N.bg,
              borderTopLeftRadius: s(10),
              borderTopRightRadius: s(10),
            }}
          />
        ) : null}
      </View>
      {grommet ? <View style={{ height: s(14), backgroundColor: N.bg }} /> : null}
      <View style={{ padding: s(26), flexDirection: 'row', flexWrap: 'wrap', gap: s(12) }}>
        {[
          ['Titulaire', d.holder],
          ['Date', d.date],
          ['Heure', d.time],
          ['Accès', d.access],
          ['Prix', d.price],
        ].map(([l, v]) => (
          <View key={l} style={{ width: '47%' }}>
            <K s={s} c={N.mute2}>
              {l}
            </K>
            <Text style={{ marginTop: 4, fontFamily: fonts.sansMedium, fontSize: s(12), color: N.text }}>{v}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 'auto', padding: s(26), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <K s={s} c={N.mute2}>
            Réservation
          </K>
          <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.text }}>{d.serial}</Text>
          <Text style={{ marginTop: s(12), fontFamily: fonts.mono, fontSize: s(7), letterSpacing: 2, color: N.mute2 }}>{INVORA_TAGLINE}</Text>
        </View>
        <ZipQr s={s} />
      </View>
    </View>
  );
}

function Theatre({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.salle_theatre;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.section }]}>
      {rails(s, height, N.bg)}
      <View style={{ position: 'absolute', left: s(14), right: s(14), top: s(486), height: 1, borderStyle: 'dashed', borderWidth: 1, borderColor: 'rgba(233,233,237,0.45)', zIndex: 4 }} />
      <View style={{ paddingTop: s(34), alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(9), marginBottom: s(22) }}>
          <Diamond s={s} color={N.accent} />
          <Lockup s={s} />
        </View>
        <View style={{ width: s(96), height: s(96), borderRadius: s(48), overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(233,233,237,0.26)' }}>
          <Hatch s={s} h={s(96)} />
        </View>
        <K s={s} c={N.accent300}>
          {d.eyebrow}
        </K>
        <Text style={{ marginTop: s(12), fontFamily: fonts.display, fontSize: s(26), lineHeight: s(28), color: N.text, textAlign: 'center' }}>
          {d.venue.replace(' ', '\n')}
        </Text>
        <Text style={{ marginTop: s(12), fontFamily: fonts.sans, fontSize: s(11), color: N.mute2, textAlign: 'center' }}>{d.extra}</Text>
      </View>
      <View style={{ marginTop: 'auto', padding: s(30) }}>
        <View style={{ flexDirection: 'row', borderWidth: 1, borderColor: 'rgba(233,233,237,0.22)' }}>
          {[
            ['Catégorie', '1'],
            ['Rang', 'F'],
            ['Siège', '12'],
          ].map(([l, v], i) => (
            <View key={l} style={{ flex: 1, padding: s(12), alignItems: 'center', borderRightWidth: i < 2 ? 1 : 0, borderRightColor: 'rgba(233,233,237,0.22)' }}>
              <K s={s} c={N.mute2}>
                {l}
              </K>
              <Text style={{ marginTop: 6, fontFamily: fonts.display, fontSize: s(18), color: N.text }}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: s(18) }}>
          <View>
            <K s={s} c={N.mute2}>
              {d.holder}
            </K>
            <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.text }}>{d.serial}</Text>
          </View>
          <ZipQr s={s} n={76} />
        </View>
      </View>
    </View>
  );
}

function Hotel({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.hotel;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.paper2 }]}>
      {rails(s, height, N.bg)}
      <View style={{ position: 'absolute', top: 0, left: (width - s(64)) / 2, width: s(64), height: s(9), borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: N.bg, zIndex: 5 }} />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, backgroundColor: N.muted }} />
      <View style={{ padding: s(32), paddingTop: s(44), flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(9) }}>
          <Diamond s={s} color={N.ink} />
          <Lockup s={s} />
        </View>
        <View style={{ width: s(56), height: s(32), alignItems: 'center', justifyContent: 'center' }}>
          <K s={s} c={N.muted}>
            Logo
          </K>
        </View>
      </View>
      <View style={{ paddingHorizontal: s(32) }}>
        <K s={s} c={N.muted}>
          {d.eyebrow}
        </K>
        <Text style={{ marginTop: s(14), fontFamily: fonts.display, fontSize: s(22), color: N.ink }}>{d.venue}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: s(20), marginTop: s(36) }}>
          <View>
            <K s={s} c={N.muted}>
              Chambre
            </K>
            <Text style={{ fontFamily: fonts.display, fontSize: s(56), color: N.ink, letterSpacing: -2 }}>{d.extra}</Text>
          </View>
          <View style={{ paddingBottom: s(8) }}>
            <K s={s} c={N.muted}>
              Étage · aile
            </K>
            <Text style={{ marginTop: 8, fontFamily: fonts.sansMedium, fontSize: s(16), color: N.ink }}>4 · Océan</Text>
          </View>
        </View>
      </View>
      <View style={{ paddingHorizontal: s(32), paddingTop: s(28) }}>
        <Hatch s={s} h={s(96)} light />
      </View>
      <View style={{ marginTop: 'auto', padding: s(32) }}>
        <Text style={{ fontFamily: fonts.sansMedium, fontSize: s(13), color: N.ink }}>{d.holder}</Text>
        <Text style={{ marginTop: 6, fontFamily: fonts.sans, fontSize: s(12), color: N.muted }}>{d.price}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: s(16) }}>
          <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(10), color: N.muted }}>{d.serial}</Text>
          <ZipQr s={s} n={78} />
        </View>
      </View>
    </View>
  );
}

function Conference({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.conference;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.bg }]}>
      {rails(s, height, N.bg)}
      <View style={{ alignSelf: 'center', marginTop: s(18), width: s(28), height: s(28), borderRadius: s(14), backgroundColor: N.bg, borderWidth: 6, borderColor: N.surface }} />
      <View style={{ padding: s(32), paddingTop: s(24) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
          <Diamond s={s} color={N.accent} />
          <Lockup s={s} />
        </View>
        <K s={s} c={N.accent300}>
          {d.eyebrow}
        </K>
        <Text style={{ marginTop: s(16), fontFamily: fonts.display, fontSize: s(34), lineHeight: s(36), color: N.text }}>{d.holder.replace(' ', '\n')}</Text>
        <Text style={{ marginTop: s(18), fontFamily: fonts.display, fontSize: s(16), color: N.mute2 }}>{d.venue}</Text>
      </View>
      <View style={{ paddingHorizontal: s(32), gap: s(10) }}>
        <Text style={{ fontFamily: fonts.sans, fontSize: s(12), color: N.text }}>{d.date} · {d.time}</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: s(12), color: N.mute2 }}>{d.access}</Text>
      </View>
      <View style={{ marginTop: 'auto', padding: s(28), alignItems: 'center' }}>
        <ZipQr s={s} n={118} />
        <Text style={{ marginTop: s(12), fontFamily: fonts.monoMedium, fontSize: s(10), color: N.text }}>{d.serial}</Text>
      </View>
    </View>
  );
}

function Sport({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.complexe_sportif;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.bg, borderColor: N.accent, shadowColor: N.accent }]}>
      {rails(s, height, N.bg)}
      <View style={{ padding: s(28), paddingTop: s(32) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
          <Diamond s={s} color={N.accent} />
          <Lockup s={s} />
        </View>
        <K s={s} c={N.accent300}>
          {d.eyebrow}
        </K>
        <Text style={{ marginTop: s(12), fontFamily: fonts.displaySemiBold, fontSize: s(26), lineHeight: s(28), color: N.text }}>{d.venue.replace(/ /g, '\n')}</Text>
      </View>
      <Hatch s={s} h={s(140)} />
      <View style={{ flexDirection: 'row', gap: s(8), padding: s(26) }}>
        {['Tribune', 'Bloc', 'Siège'].map((lab) => (
          <View key={lab} style={{ flex: 1, backgroundColor: 'rgba(145,132,217,0.18)', paddingVertical: s(12), alignItems: 'center' }}>
            <K s={s} c={N.accent300}>
              {lab}
            </K>
            <Text style={{ marginTop: 6, fontFamily: fonts.display, fontSize: s(16), color: N.text }}>—</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 'auto', padding: s(26), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <View>
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: s(13), color: N.text }}>{d.holder}</Text>
          <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.mute2 }}>{d.serial}</Text>
        </View>
        <ZipQr s={s} />
      </View>
    </View>
  );
}

function Foire({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.foire;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.surface }]}>
      {rails(s, height, N.bg)}
      <View style={{ padding: s(28), paddingTop: s(32) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
          <Diamond s={s} color={N.accent} />
          <Lockup s={s} />
        </View>
        <Text style={{ marginTop: s(16), fontFamily: fonts.display, fontSize: s(22), color: N.text }}>{d.venue}</Text>
        <View style={{ flexDirection: 'row', gap: s(10), marginTop: s(20) }}>
          {['J1', 'J2', 'J3', 'J4'].map((day, i) => (
            <View
              key={day}
              style={{
                width: s(48),
                height: s(48),
                borderRadius: s(24),
                borderWidth: 1.5,
                borderColor: i < 2 ? N.accent : N.mute2,
                opacity: i < 2 ? 1 : 0.45,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(10), color: N.text }}>{day}</Text>
            </View>
          ))}
        </View>
        <Text style={{ marginTop: s(18), fontFamily: fonts.sans, fontSize: s(12), color: N.mute2 }}>Stand {d.access}</Text>
      </View>
      <Hatch s={s} h={s(120)} />
      <View style={{ marginTop: 'auto', padding: s(26), flexDirection: 'row', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: s(13), color: N.text }}>{d.holder}</Text>
          <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.mute2 }}>{d.serial}</Text>
        </View>
        <ZipQr s={s} />
      </View>
    </View>
  );
}

function Spine({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.centre_culturel;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.surface, flexDirection: 'row' }]}>
      {rails(s, height, N.bg)}
      <View style={{ width: s(34), backgroundColor: N.accent, alignItems: 'center', justifyContent: 'center' }}>
        <Text
          style={{
            fontFamily: fonts.monoMedium,
            fontSize: s(8),
            letterSpacing: 3,
            color: N.bg,
            transform: [{ rotate: '-90deg' }],
            width: s(180),
            textAlign: 'center',
          }}
        >
          CENTRE CULTUREL
        </Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ padding: s(20) }}>
          <Lockup s={s} />
          <Text style={{ marginTop: s(16), fontFamily: fonts.display, fontSize: s(20), color: N.text }}>{d.venue}</Text>
        </View>
        <Hatch s={s} h={s(160)} />
        <View style={{ padding: s(20) }}>
          <Text style={{ fontFamily: fonts.sansMedium, fontSize: s(12), color: N.text }}>{d.holder}</Text>
          <Text style={{ marginTop: 8, fontFamily: fonts.monoMedium, fontSize: s(10), color: N.mute2 }}>{d.serial}</Text>
        </View>
        <View style={{ marginTop: 'auto', padding: s(20), alignItems: 'flex-end' }}>
          <ZipQr s={s} n={80} />
        </View>
      </View>
    </View>
  );
}

function Autre({ s, width, height }: FaceProps) {
  const d = ZIP_PASS_DEMO.autre;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: N.bg }]}>
      {rails(s, height, N.bg)}
      <View style={{ height: s(5), backgroundColor: N.accent }} />
      <View style={{ padding: s(28) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: s(8) }}>
          <Diamond s={s} color={N.accent} />
          <Lockup s={s} />
        </View>
        <K s={s} c={N.mute2}>
          {d.eyebrow}
        </K>
        <Text style={{ marginTop: s(14), fontFamily: fonts.display, fontSize: s(24), color: N.text }}>{d.venue}</Text>
        <View style={{ marginTop: s(28), gap: s(14) }}>
          {[
            ['Titulaire', d.holder],
            ['Date', d.date],
            ['Accès', d.access],
            ['Prix', d.price],
          ].map(([l, v]) => (
            <View key={l} style={{ borderBottomWidth: 1, borderBottomColor: N.line, paddingBottom: s(10) }}>
              <K s={s} c={N.mute2}>
                {l}
              </K>
              <Text style={{ marginTop: 4, fontFamily: fonts.sansMedium, fontSize: s(14), color: N.text }}>{v}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{ marginTop: 'auto', padding: s(26), flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(10), color: N.mute2 }}>{d.serial}</Text>
        <ZipQr s={s} />
      </View>
    </View>
  );
}

function ZipFace(props: FaceProps) {
  switch (props.type) {
    case 'musee':
      return <Musee {...props} />;
    case 'institution_culturelle':
      return <Institution {...props} />;
    case 'galerie':
      return <Galerie {...props} />;
    case 'salle_theatre':
      return <Theatre {...props} />;
    case 'hotel':
      return <Hotel {...props} />;
    case 'conference':
      return <Conference {...props} />;
    case 'complexe_sportif':
      return <Sport {...props} />;
    case 'foire':
      return <Foire {...props} />;
    case 'centre_culturel':
      return <Spine {...props} />;
    case 'autre':
      return <Autre {...props} />;
    case 'parc_animalier':
      return <HeroNight {...props} photoH={props.s(250)} grommet />;
    case 'exposition':
      return <HeroNight {...props} photoH={props.s(420)} festoon />;
    case 'site_touristique':
      return <HeroNight {...props} photoH={props.s(220)} metalTitle />;
    default:
      return <HeroNight {...props} photoH={props.s(188)} />;
  }
}

function ZipBack({ s, width, height, type, controlKey }: FaceProps & { controlKey: string }) {
  const d = ZIP_PASS_DEMO[type];
  const paper = type === 'musee' || type === 'galerie' || type === 'hotel';
  const bg = paper ? N.paper : type === 'institution_culturelle' || type === 'salle_theatre' ? N.section : N.bg;
  const fg = paper ? N.ink : N.text;
  const mu = paper ? N.muted : N.mute2;
  return (
    <View style={[styles.shell, { width, height, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }]}>
      {rails(s, height, N.bg)}
      <K s={s} c={mu}>
        Panneau de vérification
      </K>
      <View style={{ marginVertical: s(22) }}>
        <ZipQr s={s} n={212} />
      </View>
      <K s={s} c={mu}>
        ID du ticket
      </K>
      <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(12), color: fg }}>{d.serial}</Text>
      <K s={s} c={mu}>
        Clé de contrôle
      </K>
      <Text style={{ marginTop: 6, fontFamily: fonts.monoMedium, fontSize: s(12), letterSpacing: 2, color: N.accent }}>{controlKey}</Text>
      <View style={{ position: 'absolute', bottom: s(28), alignItems: 'center' }}>
        <Lockup s={s} />
        <Text style={{ marginTop: 8, fontFamily: fonts.mono, fontSize: s(7), letterSpacing: 2, color: mu }}>{INVORA_TAGLINE}</Text>
      </View>
    </View>
  );
}

/** Tickets officiels du ZIP Digital Pass — 16 compositions distinctes. */
export function ZipDigitalPass({
  type,
  size = 'md',
}: {
  type: EstablishmentType;
  size?: VenueVisitorPassSize;
}) {
  const width = VENUE_PASS_WIDTH[size];
  const height = venuePassHeight(size);
  const scale = width / REF_W;
  const s = (n: number) => Math.max(1, Math.round(n * scale));
  const [flipped, setFlipped] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;
  const [controlKey, setControlKey] = useState(venueVisitorControlKey);

  useEffect(() => {
    const id = setInterval(() => setControlKey(venueVisitorControlKey()), 2800);
    return () => clearInterval(id);
  }, []);

  function toggle() {
    const next = !flipped;
    setFlipped(next);
    Animated.timing(anim, {
      toValue: next ? 1 : 0,
      duration: 850,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }

  const rotateFront = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const rotateBack = anim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const frontOp = anim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [1, 1, 0, 0] });
  const backOp = anim.interpolate({ inputRange: [0, 0.49, 0.5, 1], outputRange: [0, 0, 1, 1] });

  return (
    <PressableClean
      onPress={toggle}
      feedback="none"
      accessibilityRole="button"
      accessibilityLabel={`${ZIP_PASS_STYLE[type]}. Touchez pour le verso.`}
      style={{ width, height }}
    >
      <View style={{ width, height }}>
        <Animated.View
          pointerEvents={flipped ? 'none' : 'auto'}
          style={[styles.face, { width, height, opacity: frontOp, transform: [{ perspective: 1600 }, { rotateY: rotateFront }] }]}
        >
          <ZipFace type={type} s={s} width={width} height={height} />
        </Animated.View>
        <Animated.View
          pointerEvents={flipped ? 'auto' : 'none'}
          style={[styles.face, { width, height, opacity: backOp, transform: [{ perspective: 1600 }, { rotateY: rotateBack }] }]}
        >
          <ZipBack type={type} s={s} width={width} height={height} controlKey={controlKey} />
        </Animated.View>
      </View>
    </PressableClean>
  );
}

const styles = StyleSheet.create({
  face: { position: 'absolute', top: 0, left: 0, backfaceVisibility: 'hidden' },
  shell: { borderRadius: 6, overflow: 'hidden' },
  rail: { position: 'absolute', top: 0, width: 8, zIndex: 7 },
});
