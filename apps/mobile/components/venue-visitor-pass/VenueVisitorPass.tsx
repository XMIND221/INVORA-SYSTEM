import { useEffect, useRef, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { PressableClean } from '@/components/PressableClean';
import { PassMotif } from '@/components/venue-visitor-pass/PassMotif';
import { INVORA_BRAND, INVORA_TAGLINE } from '@/lib/invora-brand-assets';
import { peopleOnVenueTicketLabel } from '@/lib/buyer-identity';
import { safePassImageUri, venueVisitorControlKey, type VenueVisitorPassLive } from '@/lib/venue-visitor-pass/live';
import { ZIP_PASS_DEMO } from '@/lib/venue-visitor-pass/zip-demo';
import { invoraPassTheme, type InvoraPassTheme } from '@/lib/venue-visitor-pass/invora-pass-theme';
import { fonts } from '@/constants/theme';

export type VenueVisitorPassSize = 'sm' | 'md' | 'lg';

export const VENUE_PASS_WIDTH: Record<VenueVisitorPassSize, number> = {
  sm: 220,
  md: 280,
  lg: 340,
};

const REF_W = 360;
const REF_H = 700;
const TEXT = '#e9e9ed';
const MUTED = '#8b8b9a';

export function venuePassHeight(size: VenueVisitorPassSize): number {
  return Math.round(REF_H * (VENUE_PASS_WIDTH[size] / REF_W));
}

type Props = {
  live: VenueVisitorPassLive;
  size?: VenueVisitorPassSize;
  style?: StyleProp<ViewStyle>;
  /** QR scannable (après achat / verrouillage). Sinon `live.qrValue`. */
  qrOverride?: string | null;
  /** Ouvre le verso (QR) — Accueil « Prêt à entrer ». */
  startFlipped?: boolean;
};

function zipUp(value: string): string {
  return value.trim().toLocaleUpperCase('fr-FR');
}

function clip(value: string, max: number): string {
  const t = zipUp(value);
  if (t.length <= max) return t;
  return t.slice(0, max).trimEnd();
}

function QrSlot({
  size,
  value,
  glow,
}: {
  size: number;
  value: string;
  glow?: string;
}) {
  return <InvoraSealQr value={value} size={size} accent={glow} variant="pass" label={false} />;
}

function FalconSeal({
  s,
  accent,
  onPress,
  label,
}: {
  s: (n: number) => number;
  accent: string;
  onPress: () => void;
  label: string;
}) {
  const d = s(52);
  return (
    <PressableClean
      onPress={onPress}
      feedback="none"
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        width: d,
        height: d,
        borderRadius: d / 2,
        borderWidth: Math.max(1, s(1.4)),
        borderColor: accent,
        backgroundColor: 'rgba(12,10,18,0.72)',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ width: s(28), height: s(28) }}>
        <Image
          source={INVORA_BRAND.symboleCard}
          style={{ width: s(28), height: s(28) }}
          resizeMode="contain"
          accessible={false}
        />
        <Image
          source={INVORA_BRAND.symboleCard}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: s(28),
            height: s(28),
            resizeMode: 'contain',
            tintColor: accent,
            opacity: 0.55,
          }}
          accessible={false}
        />
      </View>
    </PressableClean>
  );
}

function PerforationRails({
  hole,
  dot,
  height,
  s,
}: {
  hole: string;
  dot: string;
  height: number;
  s: (n: number) => number;
}) {
  const pitch = s(14);
  const r = s(3.5);
  const ys: number[] = [];
  for (let y = s(7); y < height - s(7); y += pitch) ys.push(y);
  return (
    <>
      <View style={[styles.rail, { left: 0, height }]} pointerEvents="none">
        {ys.map((y) => (
          <View key={`l${y}`} style={{ position: 'absolute', top: y - s(7), left: 0, width: s(8), height: s(14) }}>
            <View
              style={{
                position: 'absolute',
                left: -s(2),
                top: s(7) - s(5),
                width: s(10),
                height: s(10),
                borderRadius: s(5),
                backgroundColor: dot,
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: -r,
                top: s(7) - r,
                width: r * 2,
                height: r * 2,
                borderRadius: r,
                backgroundColor: hole,
              }}
            />
          </View>
        ))}
      </View>
      <View style={[styles.rail, { right: 0, height }]} pointerEvents="none">
        {ys.map((y) => (
          <View key={`r${y}`} style={{ position: 'absolute', top: y - s(7), right: 0, width: s(8), height: s(14) }}>
            <View
              style={{
                position: 'absolute',
                right: -s(2),
                top: s(7) - s(5),
                width: s(10),
                height: s(10),
                borderRadius: s(5),
                backgroundColor: dot,
              }}
            />
            <View
              style={{
                position: 'absolute',
                right: -r,
                top: s(7) - r,
                width: r * 2,
                height: r * 2,
                borderRadius: r,
                backgroundColor: hole,
              }}
            />
          </View>
        ))}
      </View>
    </>
  );
}

function SideNotches({ hole, s }: { hole: string; s: (n: number) => number }) {
  const d = s(28);
  const top = s(243);
  return (
    <>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          left: -s(14),
          top,
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: hole,
          zIndex: 9,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: -s(14),
          top,
          width: d,
          height: d,
          borderRadius: d / 2,
          backgroundColor: hole,
          zIndex: 9,
        }}
      />
    </>
  );
}

function TearLine({ hole, dot, s }: { hole: string; dot: string; s: (n: number) => number }) {
  const pitch = s(14);
  return (
    <View style={{ height: s(14), overflow: 'hidden', zIndex: 2 }} pointerEvents="none">
      {Array.from({ length: 26 }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: i * pitch, top: 0, width: pitch, height: s(14) }}>
          <View
            style={{
              position: 'absolute',
              left: s(7) - s(4),
              top: -s(4),
              width: s(8),
              height: s(8),
              borderRadius: s(4),
              backgroundColor: dot,
            }}
          />
          <View
            style={{
              position: 'absolute',
              left: s(7) - s(3),
              top: -s(3),
              width: s(6),
              height: s(6),
              borderRadius: s(3),
              backgroundColor: hole,
            }}
          />
        </View>
      ))}
    </View>
  );
}

function CoverBlock({
  live,
  t,
  s,
  width,
}: {
  live: VenueVisitorPassLive;
  t: InvoraPassTheme;
  s: (n: number) => number;
  width: number;
}) {
  const [logoFailed, setLogoFailed] = useState(false);
  const logo = safePassImageUri(live.venueLogoUri);
  const showLogo = Boolean(logo) && !logoFailed;
  const zip = ZIP_PASS_DEMO[live.establishmentType];
  const kicker = clip(live.extras?.[0]?.value || zip?.eyebrow || 'Accès', 34);
  const venue = clip(live.venueName || 'Établissement', 40);
  const coverH = s(250);

  return (
    <View style={{ height: coverH, overflow: 'hidden' }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: t.ground[2] }]}>
        <PassMotif t={t} width={width} height={coverH} s={s} />
      </View>
      <LinearGradient colors={t.veil} style={StyleSheet.absoluteFill} />
      <View style={{ position: 'absolute', top: s(26), left: 0, right: 0, alignItems: 'center', zIndex: 8 }}>
        <View
          style={{
            width: s(74),
            height: s(11),
            borderRadius: s(8),
            backgroundColor: t.hole,
          }}
        />
      </View>
      <View
        style={{
          position: 'absolute',
          left: s(26),
          right: s(26),
          bottom: s(20),
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: s(14),
          zIndex: 8,
        }}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={{
              color: t.soft,
              fontFamily: fonts.monoMedium,
              fontSize: s(7.5),
              letterSpacing: 1.76,
              marginBottom: s(10),
            }}
            numberOfLines={1}
          >
            {kicker}
          </Text>
          <Text
            style={{
              color: TEXT,
              fontFamily: fonts.sansMedium,
              fontSize: s(25),
              lineHeight: s(26),
              letterSpacing: -0.75,
            }}
            numberOfLines={3}
          >
            {venue}
          </Text>
        </View>
        <View
          style={{
            width: s(46),
            height: s(46),
            borderRadius: s(5),
            backgroundColor: 'rgba(233,233,237,0.09)',
            borderWidth: 1,
            borderColor: 'rgba(233,233,237,0.24)',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
          }}
        >
          {showLogo ? (
            <Image
              source={{ uri: logo! }}
              style={{ width: '100%', height: '100%' }}
              resizeMode="contain"
              onError={() => setLogoFailed(true)}
            />
          ) : (
            <Image
              source={INVORA_BRAND.symboleCard}
              style={{ width: '62%', height: '62%', tintColor: t.accent }}
              resizeMode="contain"
            />
          )}
        </View>
      </View>
    </View>
  );
}

function Field({
  label,
  value,
  s,
  line,
  right,
  bottom,
  span,
  mono,
}: {
  label: string;
  value: string;
  s: (n: number) => number;
  line: string;
  right?: boolean;
  bottom?: boolean;
  span?: boolean;
  mono?: boolean;
}) {
  return (
    <View
      style={{
        width: span ? '100%' : '50%',
        paddingVertical: span ? s(14) : s(13),
        paddingHorizontal: s(16),
        borderRightWidth: right ? 1 : 0,
        borderBottomWidth: bottom ? 1 : 0,
        borderStyle: 'dashed',
        borderColor: line,
      }}
    >
      <Text style={[styles.kicker, { color: MUTED, fontSize: s(7), letterSpacing: 1.26, marginBottom: span ? s(6) : s(5) }]}>
        {label}
      </Text>
      <Text
        style={{
          color: TEXT,
          fontFamily: mono ? fonts.monoMedium : fonts.sansMedium,
          fontSize: mono ? s(10.5) : span ? s(16) : s(13),
          lineHeight: mono ? s(13) : span ? s(18) : s(16),
        }}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

function PassFront({
  live,
  width,
  height,
  s,
  t,
  onFlip,
}: {
  live: VenueVisitorPassLive;
  width: number;
  height: number;
  s: (n: number) => number;
  t: InvoraPassTheme;
  onFlip: () => void;
}) {
  const line = t.line;
  return (
    <View style={[styles.shell, { width, height }]}>
      <LinearGradient colors={t.ground} locations={[0, 0.34, 1]} style={StyleSheet.absoluteFill} />
      <PerforationRails hole={t.hole} dot={t.dot} height={height} s={s} />
      <SideNotches hole={t.hole} s={s} />
      <CoverBlock live={live} t={t} s={s} width={width} />
      <TearLine hole={t.hole} dot={t.dot} s={s} />
      <View style={{ paddingHorizontal: s(26), paddingTop: s(6), zIndex: 2 }}>
        <View style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: line, flexDirection: 'row', flexWrap: 'wrap' }}>
          <Field label="TITULAIRE" value={clip(live.holderName, 28)} s={s} line={line} span bottom />
          <Field label="DATE" value={zipUp(live.dateLabel || '—')} s={s} line={line} right bottom />
          <Field label="HEURE" value={zipUp(live.timeLabel || '—')} s={s} line={line} bottom />
          <Field label="TYPE D'ACCÈS" value={clip(live.offerName, 24)} s={s} line={line} right bottom />
          <Field label="NOMBRE" value={clip(live.peopleLabel || peopleOnVenueTicketLabel(1, live.offerName), 16)} s={s} line={line} bottom />
          <Field label="PRIX" value={zipUp(live.priceLabel)} s={s} line={line} right />
          <Field label="RÉSERVATION" value={live.serial} s={s} line={line} mono />
        </View>
      </View>
      <View
        style={{
          marginTop: 'auto',
          paddingHorizontal: s(26),
          paddingBottom: s(26),
          flexDirection: 'row',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
          zIndex: 2,
        }}
      >
        <FalconSeal s={s} accent={t.accent} onPress={onFlip} label="Révéler le QR" />
      </View>
    </View>
  );
}

function PassBack({
  live,
  qrValue,
  width,
  height,
  s,
  t,
  controlKey,
  onFlip,
}: {
  live: VenueVisitorPassLive;
  qrValue: string;
  width: number;
  height: number;
  s: (n: number) => number;
  t: InvoraPassTheme;
  controlKey: string;
  onFlip: () => void;
}) {
  const contact = (live.extras ?? [])
    .filter((row) => row.label === 'TÉL' || row.label === 'E-MAIL' || row.label === 'WEB')
    .map((row) => row.value)
    .join(' · ');
  return (
    <View style={[styles.shell, { width, height }]}>
      <LinearGradient colors={t.groundBack} locations={[0, 0.42, 1]} style={StyleSheet.absoluteFill} />
      <PerforationRails hole={t.hole} dot={t.dot} height={height} s={s} />
      <SideNotches hole={t.hole} s={s} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: s(18), paddingHorizontal: s(32), paddingTop: s(36), paddingBottom: s(140) }}>
        <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(8), letterSpacing: 1.92, color: t.soft }}>
          PANNEAU DE VÉRIFICATION
        </Text>
        <QrSlot size={s(212)} value={qrValue} glow={t.accent} />
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(7.5), letterSpacing: 1.2, color: MUTED, marginBottom: s(6) }}>
            ID DU TICKET
          </Text>
          <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(12), letterSpacing: 0.72, color: TEXT }}>
            {live.serial}
          </Text>
          <Text
            style={{
              marginTop: s(14),
              fontFamily: fonts.monoMedium,
              fontSize: s(7.5),
              letterSpacing: 1.2,
              color: MUTED,
              marginBottom: s(6),
            }}
          >
            CLÉ DE CONTRÔLE
          </Text>
          <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(12), letterSpacing: 1.68, color: t.soft }}>
            {controlKey}
          </Text>
        </View>
      </View>
      <View
        style={{
          position: 'absolute',
          bottom: s(22),
          left: 0,
          right: 0,
          alignItems: 'center',
          gap: s(10),
        }}
      >
        <Image
          source={INVORA_BRAND.venueLockup}
          style={{ width: s(148), height: s(36) }}
          resizeMode="contain"
          accessible
          accessibilityLabel="INVORA"
        />
        <Text style={{ fontFamily: fonts.monoMedium, fontSize: s(7.5), letterSpacing: 1.8, color: MUTED }}>
          {INVORA_TAGLINE}
        </Text>
        {contact ? (
          <Text
            style={{ fontFamily: fonts.sans, fontSize: s(7), letterSpacing: 0.4, color: MUTED, textAlign: 'center' }}
            numberOfLines={2}
          >
            {contact}
          </Text>
        ) : null}
        <FalconSeal s={s} accent={t.accent} onPress={onFlip} label="Retour au recto" />
      </View>
    </View>
  );
}

export function VenueVisitorPass({ live, size = 'md', style, qrOverride, startFlipped = false }: Props) {
  const width = VENUE_PASS_WIDTH[size];
  const scale = width / REF_W;
  const height = Math.round(REF_H * scale);
  const s = (n: number) => Math.max(1, Math.round(n * scale));
  const t = invoraPassTheme(live.establishmentType, live.offerName);
  const qrValue = qrOverride?.trim() || live.qrValue;
  const [flipped, setFlipped] = useState(startFlipped);
  const anim = useRef(new Animated.Value(startFlipped ? 1 : 0)).current;
  const [controlKey, setControlKey] = useState(
    () => live.controlKey?.trim() || venueVisitorControlKey(),
  );

  useEffect(() => {
    const id = setInterval(() => setControlKey(venueVisitorControlKey()), 2800);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!startFlipped) return;
    setFlipped((current) => {
      if (current) return current;
      Animated.timing(anim, {
        toValue: 1,
        duration: 850,
        easing: Easing.bezier(0.4, 0, 0.2, 1),
        useNativeDriver: true,
      }).start();
      return true;
    });
  }, [anim, startFlipped]);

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
    <View style={[{ width, height }, style]}>
      <Animated.View
        pointerEvents={flipped ? 'none' : 'auto'}
        style={[
          styles.face,
          { width, height, opacity: frontOp, transform: [{ perspective: 1600 }, { rotateY: rotateFront }] },
        ]}
      >
        <PassFront live={live} width={width} height={height} s={s} t={t} onFlip={toggle} />
      </Animated.View>
      <Animated.View
        pointerEvents={flipped ? 'auto' : 'none'}
        style={[
          styles.face,
          { width, height, opacity: backOp, transform: [{ perspective: 1600 }, { rotateY: rotateBack }] },
        ]}
      >
        <PassBack
          live={live}
          qrValue={qrValue}
          width={width}
          height={height}
          s={s}
          t={t}
          controlKey={controlKey}
          onFlip={toggle}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  face: {
    position: 'absolute',
    top: 0,
    left: 0,
    backfaceVisibility: 'hidden',
  },
  shell: {
    borderRadius: 6,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.65,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 16 },
    elevation: 10,
  },
  rail: {
    position: 'absolute',
    top: 0,
    width: 8,
    zIndex: 7,
  },
  kicker: {
    fontFamily: fonts.monoMedium,
    textTransform: 'uppercase',
  },
});
