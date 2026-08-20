import { useEffect, useId, useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import type { HeritageBorder, HeritageMotif, OfficialMotherCardMeta } from '@/lib/mother-cards/types';
import { hapticSelection } from '@/lib/haptics';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { OVERLAY_INK, OVERLAY_TEXT_SHADOW } from '@/lib/mother-cards/overlay-contrast';
import { packMotherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';
import type { OfficialPackLiveFields } from '@/components/mother-cards/OfficialPackMotherCard';
import { MotherCardInvoraMark } from '@/components/mother-cards/MotherCardInvoraMark';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';

type Props = {
  card: OfficialMotherCardMeta;
  imageUri: string;
  live?: OfficialPackLiveFields;
  themeColor?: string | null;
  themeSelectable?: boolean;
  onSelectTheme?: (color: string, name: string) => void;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'hero';
  maxHeight?: number;
  style?: StyleProp<ViewStyle>;
};

const MAX_H = { xs: 280, sm: 360, md: 460, lg: 560, hero: 640 } as const;

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function hexLuminance(hex: string): number {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function resolveHeritageTheme(card: OfficialMotherCardMeta, themeColor?: string | null) {
  const h = card.heritage!;
  const fallback = h.colors.gold;
  const match = card.palette.find(
    (p) => p.value.toLowerCase() === (themeColor ?? '').trim().toLowerCase(),
  );
  const selected = match?.value ?? fallback;
  const name = match?.name ?? card.palette[0]?.name ?? 'Thème';

  // Chrome suit la pastille — lift uniquement si quasi noir
  let gold = selected;
  if (hexLuminance(gold) < 0.18) {
    gold =
      card.palette.find((p) => hexLuminance(p.value) >= 0.4 && hexLuminance(p.value) <= 0.88)
        ?.value ?? h.colors.gold;
  }

  // Accent secondaire : pastille sombre du pack, sinon accent ZIP
  const accent =
    match && hexLuminance(match.value) < 0.45
      ? match.value
      : card.palette.find((p) => p.value.toLowerCase() !== gold.toLowerCase() && hexLuminance(p.value) < 0.5)
          ?.value ?? h.colors.accent;

  return {
    bg: h.colors.bg,
    ink: h.colors.ink,
    gold,
    accent,
    name,
    selected,
  };
}

function MotifSvg({
  kind,
  gold,
  accent,
  uid,
}: {
  kind: HeritageMotif;
  gold: string;
  accent: string;
  uid: string;
}) {
  useTheme();
  switch (kind) {
    case 'adinkra':
      return (
        <Svg viewBox="0 0 200 200" width="100%" height="100%">
          <Defs>
            <RadialGradient id={`${uid}-ad`} cx="50%" cy="50%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor={gold} stopOpacity={0.5} />
              <Stop offset="100%" stopColor={gold} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={100} cy={100} r={90} fill={`url(#${uid}-ad)`} />
          <G fill="none" stroke={gold} strokeWidth={1.2} opacity={0.85}>
            <Circle cx={100} cy={100} r={60} />
            <Circle cx={100} cy={100} r={40} />
            <Path d="M100 40 L120 100 L100 160 L80 100 Z" />
            <Path d="M40 100 L100 80 L160 100 L100 120 Z" />
            <Circle cx={100} cy={100} r={6} fill={accent} />
          </G>
        </Svg>
      );
    case 'kente':
      return (
        <Svg viewBox="0 0 200 200" width="100%" height="100%">
          <G opacity={0.8}>
            {Array.from({ length: 10 }).map((_, i) => (
              <Rect
                key={i}
                x={i * 20}
                y={0}
                width={10}
                height={200}
                fill={i % 2 ? gold : accent}
                opacity={0.35}
              />
            ))}
            {Array.from({ length: 10 }).map((_, i) => (
              <Rect key={`h${i}`} x={0} y={i * 20} width={200} height={2} fill={gold} opacity={0.55} />
            ))}
          </G>
        </Svg>
      );
    case 'mask':
      return (
        <Svg viewBox="0 0 200 200" width="100%" height="100%">
          <G fill="none" stroke={gold} strokeWidth={1.3}>
            <Ellipse cx={100} cy={105} rx={55} ry={80} />
            <Ellipse cx={100} cy={105} rx={40} ry={65} opacity={0.5} />
            <Circle cx={82} cy={90} r={6} fill={accent} />
            <Circle cx={118} cy={90} r={6} fill={accent} />
            <Path d="M100 100 L92 130 L108 130 Z" />
            <Path d="M85 145 Q100 155 115 145" />
            <Path d="M100 30 L100 25 M70 35 L65 25 M130 35 L135 25" />
          </G>
        </Svg>
      );
    case 'bogolan':
      return (
        <Svg viewBox="0 0 200 200" width="100%" height="100%">
          <G stroke={gold} strokeWidth={1} fill="none" opacity={0.85}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Line key={i} x1={0} y1={i * 25} x2={200} y2={i * 25} />
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <G key={i}>
                <Rect
                  x={(i % 8) * 25 + 5}
                  y={Math.floor(i / 8) * 50 + 8}
                  width={15}
                  height={8}
                  fill={accent}
                  opacity={0.4}
                />
                <Circle
                  cx={(i % 8) * 25 + 12}
                  cy={Math.floor(i / 8) * 50 + 35}
                  r={3}
                  fill={gold}
                  opacity={0.6}
                />
              </G>
            ))}
          </G>
        </Svg>
      );
    case 'calabash':
      return (
        <Svg viewBox="0 0 200 200" width="100%" height="100%">
          <Defs>
            <RadialGradient id={`${uid}-cal`} cx="50%" cy="40%" rx="50%" ry="50%">
              <Stop offset="0%" stopColor={gold} stopOpacity={0.4} />
              <Stop offset="100%" stopColor={accent} stopOpacity={0.1} />
            </RadialGradient>
          </Defs>
          <Ellipse
            cx={100}
            cy={110}
            rx={70}
            ry={65}
            fill={`url(#${uid}-cal)`}
            stroke={gold}
            strokeWidth={1.2}
          />
          <Path d="M95 45 Q100 30 105 45" stroke={gold} strokeWidth={1.5} fill="none" />
          <G stroke={gold} strokeWidth={0.8} fill="none" opacity={0.7}>
            <Path d="M40 100 Q100 90 160 100" />
            <Path d="M45 130 Q100 120 155 130" />
            <Path d="M55 155 Q100 148 145 155" />
          </G>
        </Svg>
      );
    case 'drum':
      return (
        <Svg viewBox="0 0 200 200" width="100%" height="100%">
          <G fill="none" stroke={gold} strokeWidth={1.3}>
            <Ellipse cx={100} cy={60} rx={55} ry={14} fill={accent} fillOpacity={0.3} />
            <Path d="M45 60 L55 160 Q100 175 145 160 L155 60" />
            <Ellipse cx={100} cy={60} rx={55} ry={14} />
            {Array.from({ length: 8 }).map((_, i) => (
              <Line
                key={i}
                x1={50 + i * 14}
                y1={65}
                x2={55 + i * 14}
                y2={158}
                opacity={0.5}
              />
            ))}
            <Circle cx={100} cy={60} r={3} fill={gold} />
          </G>
        </Svg>
      );
  }
}

function InvoraLogo({ gold, ink }: { gold: string; ink: string }) {
  void gold;
  void ink;
  return <MotherCardInvoraMark size={38} variant="lockup" style={styles.logo} />;
}

function InvoraQR({ gold, serial }: { gold: string; serial: string }) {
  useTheme();
  return (
    <View style={styles.qrBlock} pointerEvents="none">
      <InvoraSealQr
        serial={serial}
        accent={gold}
        size={44}
        label={serial.replace(/·/g, '-')}
      />
    </View>
  );
}

function CornerOrnaments({ gold }: { gold: string }) {
  useTheme();
  const stroke = hexAlpha(gold, 0.6);
  return (
    <>
      <Svg style={[styles.corner, { left: 12, top: 12 }]} width={16} height={16} viewBox="0 0 16 16">
        <Path d="M0 6 V0 H6" fill="none" stroke={stroke} strokeWidth={0.8} />
      </Svg>
      <Svg style={[styles.corner, { right: 12, top: 12 }]} width={16} height={16} viewBox="0 0 16 16">
        <Path d="M16 6 V0 H10" fill="none" stroke={stroke} strokeWidth={0.8} />
      </Svg>
      <Svg style={[styles.corner, { left: 12, bottom: 12 }]} width={16} height={16} viewBox="0 0 16 16">
        <Path d="M0 10 V16 H6" fill="none" stroke={stroke} strokeWidth={0.8} />
      </Svg>
      <Svg style={[styles.corner, { right: 12, bottom: 12 }]} width={16} height={16} viewBox="0 0 16 16">
        <Path d="M16 10 V16 H10" fill="none" stroke={stroke} strokeWidth={0.8} />
      </Svg>
    </>
  );
}

function PaletteRail({
  card,
  selected,
  selectable,
  onSelect,
}: {
  card: OfficialMotherCardMeta;
  selected: string;
  selectable?: boolean;
  onSelect?: (color: string, name: string) => void;
}) {
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (!selectable) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [selectable, pulse]);

  const swatches = (
    <View style={[styles.palette, selectable && styles.paletteSelectable]}>
      {card.palette.map((c) => {
        const active = c.value.toLowerCase() === selected.toLowerCase();
        const swatch = (
          <View
            style={[
              styles.swatch,
              selectable && styles.swatchSelectable,
              { backgroundColor: c.value },
              active && styles.swatchActive,
              active && { borderColor: card.heritage!.colors.ink },
            ]}
          >
            {active && selectable ? <View style={styles.swatchCheck} /> : null}
          </View>
        );
        if (!selectable || !onSelect) return <View key={c.name}>{swatch}</View>;
        return (
          <Pressable
            key={c.name}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={`Choisir le thème ${c.name}`}
            onPress={() => {
              hapticSelection();
              onSelect(c.value, c.name);
            }}
            style={({ pressed }) => [pressed && { opacity: 0.85 }]}
          >
            {swatch}
          </Pressable>
        );
      })}
    </View>
  );

  if (!selectable) return <View style={styles.paletteDock}>{swatches}</View>;
  return (
    <Animated.View style={[styles.paletteDock, styles.paletteRail, { transform: [{ scale: pulse }] }]}>
      <Text style={styles.paletteHint}>Touchez pour choisir</Text>
      {swatches}
    </Animated.View>
  );
}

function titleLines(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields): string[] {
  const liveTitle = live?.title?.trim();
  if (liveTitle) {
    const parts = liveTitle.split(/\s+/);
    if (parts.length <= 2) return [liveTitle];
    const mid = Math.ceil(parts.length / 2);
    return [parts.slice(0, mid).join(' '), parts.slice(mid).join(' ')];
  }
  return card.heritage!.titleLines;
}

function datePlace(card: OfficialMotherCardMeta, live?: OfficialPackLiveFields) {
  const date = live?.dateLabel?.trim() || card.heritage!.dateSample;
  const place = live?.location?.trim() || card.heritage!.placeSample;
  return { date, place };
}

function LayoutCeremonie({
  card,
  gold,
  ink,
  accent,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  const h = card.heritage!;
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={styles.layoutPad}>
      <View style={styles.centerBlock}>
        <Text style={styles.microMuted}>— RITE I —</Text>
        <View style={[styles.hairline, { backgroundColor: accent, alignSelf: 'center', width: 40 }]} />
        <Text style={[styles.subGold, { color: OVERLAY_INK }]}>{h.subtitle.toUpperCase()}</Text>
        <View style={{ marginTop: 10 }}>
          {lines.map((l) => (
            <Text key={l} style={[styles.titleLg, { color: ink }]}>
              {l}
            </Text>
          ))}
        </View>
        <Text style={styles.taglineItalic}>« {card.tagline} »</Text>
      </View>
      <View style={styles.motifMid}>
        <MotifSvg kind={h.motif} gold={gold} accent={accent} uid={uid} />
      </View>
      <Text style={[styles.metaCenter, { paddingRight: 56 }]}>
        {date} · {place}
      </Text>
    </View>
  );
}

function LayoutFestival({
  card,
  gold,
  ink,
  accent,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  const h = card.heritage!;
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={styles.fill}>
      <LinearGradient
        colors={[hexAlpha(accent, 0.67), 'transparent']}
        style={styles.festivalRail}
      >
        <Text
          style={[
            styles.festivalVertical,
            { color: ink, width: 220, transform: [{ rotate: '-90deg' }] },
          ]}
          numberOfLines={1}
        >
          {h.subtitle.toUpperCase()}
        </Text>
        <Text style={[styles.festivalId, { color: OVERLAY_INK }]}>{card.index}</Text>
      </LinearGradient>
      <View style={styles.festivalBody}>
        <View style={styles.rowEnd}>
          <View style={[styles.vipPill, { borderColor: gold }]}>
            <Text style={[styles.vipText, { color: OVERLAY_INK }]}>VIP</Text>
          </View>
        </View>
        <View style={styles.festivalBottom}>
          {lines.map((l) => (
            <Text key={l} style={[styles.titleXl, { color: ink }]}>
              {l}
            </Text>
          ))}
          <View style={[styles.hairline, { backgroundColor: accent, width: 80, marginTop: 14 }]} />
          <Text style={styles.taglineSoft}>{card.tagline}</Text>
          <View style={[styles.festivalMeta, { borderTopColor: hexAlpha(gold, 0.2) }]}>
            <Text style={styles.microMuted}>QUAND</Text>
            <Text style={[styles.metaGold, { color: OVERLAY_INK }]}>{date}</Text>
            <Text style={styles.metaPlace}>{place}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

function LayoutSoiree({
  card,
  gold,
  ink,
  accent,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  const h = card.heritage!;
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.layoutPad, { paddingHorizontal: 22 }]}>
      <View style={styles.rowEnd}>
        <View style={styles.rowGap}>
          <View style={[styles.diamond, { backgroundColor: gold }]} />
          <Text style={[styles.subGold, { color: OVERLAY_INK }]}>
            SOIRÉE · {card.index}
          </Text>
        </View>
      </View>
      <View style={styles.soireeSplit}>
        <View style={styles.soireeMotif}>
          <MotifSvg kind={h.motif} gold={gold} accent={accent} uid={uid} />
        </View>
        <View style={styles.soireeCopy}>
          <Text style={[styles.subGold, { color: OVERLAY_INK }]}>{h.subtitle.toUpperCase()}</Text>
          {lines.map((l) => (
            <Text key={l} style={[styles.titleMd, { color: ink }]}>
              {l}
            </Text>
          ))}
          <View style={[styles.hairline, { backgroundColor: accent, width: 40, marginVertical: 10 }]} />
          <Text style={styles.taglineSoft}>{card.tagline}</Text>
        </View>
      </View>
      <View style={[styles.metaBox, { borderColor: hexAlpha(gold, 0.25), marginRight: 56 }]}>
        <Text style={[styles.metaGold, { color: OVERLAY_INK }]}>{date}</Text>
        <Text style={styles.metaPlace}>{place}</Text>
      </View>
    </View>
  );
}

function LayoutRencontre({
  card,
  gold,
  ink,
  accent,
  bg,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  bg: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  const h = card.heritage!;
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.fill, { paddingHorizontal: 20, paddingTop: 52, paddingBottom: 64 }]}>
      <View style={styles.centerBlock}>
        <Text style={styles.microMuted}>DIASPORA</Text>
        {lines.map((l) => (
          <Text key={l} style={[styles.titleMd, { color: ink, marginTop: 4 }]}>
            {l}
          </Text>
        ))}
      </View>
      <View style={styles.rencontreRingWrap}>
        <View
          style={[
            styles.rencontreRing,
            {
              borderColor: hexAlpha(gold, 0.33),
              shadowColor: accent,
            },
          ]}
        />
        <View style={styles.rencontreMotif}>
          <MotifSvg kind={h.motif} gold={gold} accent={accent} uid={uid} />
        </View>
        <View style={[styles.rencontrePill, { backgroundColor: gold }]}>
          <Text style={[styles.rencontrePillText, { color: bg }]}>{h.subtitle.toUpperCase()}</Text>
        </View>
      </View>
      <Text style={[styles.taglineItalic, { textAlign: 'center' }]}>« {card.tagline} »</Text>
      <View style={styles.rencontreMeta}>
        <View style={styles.rencontreMetaCell}>
          <Text style={styles.microMuted}>DATE</Text>
          <Text style={[styles.metaGold, { color: OVERLAY_INK }]}>{date}</Text>
        </View>
        <View style={styles.rencontreMetaCell}>
          <Text style={styles.microMuted}>LIEU</Text>
          <Text style={[styles.metaGold, { color: OVERLAY_INK }]}>{place}</Text>
        </View>
      </View>
    </View>
  );
}

function LayoutPatrimoine({
  card,
  gold,
  ink,
  accent,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  const h = card.heritage!;
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.layoutPad, { paddingHorizontal: 22 }]}>
      <View style={[styles.museumTag, { borderColor: hexAlpha(gold, 0.33), backgroundColor: hexAlpha(ink, 0.06) }]}>
        <Text style={styles.microMuted}>PIÈCE N°</Text>
        <Text style={[styles.museumId, { color: OVERLAY_INK }]}>{card.index}</Text>
      </View>
      <View style={styles.motifFlex}>
        <MotifSvg kind={h.motif} gold={gold} accent={accent} uid={uid} />
      </View>
      <View style={{ paddingRight: 56 }}>
        <View style={styles.ruleRow}>
          <View style={[styles.ruleFlex, { backgroundColor: hexAlpha(gold, 0.33) }]} />
          <Text style={[styles.subGold, { color: OVERLAY_INK }]}>{h.subtitle.toUpperCase()}</Text>
          <View style={[styles.ruleFlex, { backgroundColor: hexAlpha(gold, 0.33) }]} />
        </View>
        {lines.map((l, i) => (
          <Text
            key={l}
            style={[
              styles.titleLg,
              { color: ink },
              i === 1 && { fontFamily: fonts.serifItalic, opacity: 0.8 },
            ]}
          >
            {l}
          </Text>
        ))}
        <Text style={[styles.taglineSoft, { marginTop: 10 }]}>
          {card.tagline}. {date} · {place}.
        </Text>
      </View>
    </View>
  );
}

function LayoutCoutumier({
  card,
  gold,
  ink,
  accent,
  bg,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  bg: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  const h = card.heritage!;
  const lines = titleLines(card, live);
  const { date, place } = datePlace(card, live);
  return (
    <View style={[styles.layoutPad, { alignItems: 'center', paddingHorizontal: 20 }]}>
      <Text style={[styles.subGold, { color: OVERLAY_INK }]}>◆ ÉDIT ROYAL ◆</Text>
      <Text style={[styles.microMuted, { marginTop: 4 }]}>{h.subtitle.toUpperCase()}</Text>
      <View style={styles.motifMidSmall}>
        <MotifSvg kind={h.motif} gold={gold} accent={accent} uid={uid} />
      </View>
      <View
        style={[
          styles.cartouche,
          {
            borderColor: hexAlpha(gold, 0.47),
            backgroundColor: hexAlpha(accent, 0.25),
          },
        ]}
      >
        <LinearGradient
          colors={[hexAlpha(accent, 0.25), hexAlpha(bg, 0.67)]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.decretBadge, { backgroundColor: bg }]}>
          <Text style={[styles.decretText, { color: OVERLAY_INK }]}>DÉCRET · {card.index}</Text>
        </View>
        {lines.map((l) => (
          <Text key={l} style={[styles.titleSm, { color: ink }]}>
            {l}
          </Text>
        ))}
        <View style={[styles.hairline, { backgroundColor: accent, width: 48, alignSelf: 'center', marginTop: 10 }]} />
        <Text style={[styles.taglineItalic, { marginTop: 8 }]}>« {card.tagline} »</Text>
      </View>
      <View style={styles.coutumierMeta}>
        <Text style={[styles.metaGold, { color: OVERLAY_INK }]}>{date}</Text>
        <Text style={styles.microMuted}> · </Text>
        <Text style={styles.metaPlace}>{place}</Text>
      </View>
    </View>
  );
}

function BorderFrames({ border, gold }: { border: HeritageBorder; gold: string }) {
  useTheme();
  if (border === 'double') {
    return (
      <>
        <View
          pointerEvents="none"
          style={[styles.borderOuter, { borderColor: hexAlpha(gold, 0.33) }]}
        />
        <View
          pointerEvents="none"
          style={[styles.borderInner, { borderColor: hexAlpha(gold, 0.12) }]}
        />
      </>
    );
  }
  if (border === 'single') {
    return (
      <View
        pointerEvents="none"
        style={[styles.borderSingle, { borderColor: hexAlpha(gold, 0.27) }]}
      />
    );
  }
  if (border === 'dashed') {
    return (
      <View
        pointerEvents="none"
        style={[styles.borderSingle, { borderColor: hexAlpha(gold, 0.33), borderStyle: 'dashed' }]}
      />
    );
  }
  return null;
}

function HeritageLayout({
  card,
  gold,
  ink,
  accent,
  bg,
  uid,
  live,
}: {
  card: OfficialMotherCardMeta;
  gold: string;
  ink: string;
  accent: string;
  bg: string;
  uid: string;
  live?: OfficialPackLiveFields;
}) {
  useTheme();
  switch (card.id) {
    case 'festival-prive':
      return <LayoutFestival card={card} gold={gold} ink={ink} accent={accent} live={live} />;
    case 'soiree-culturelle':
      return (
        <LayoutSoiree card={card} gold={gold} ink={ink} accent={accent} uid={uid} live={live} />
      );
    case 'rencontre-ressortissants':
      return (
        <LayoutRencontre
          card={card}
          gold={gold}
          ink={ink}
          accent={accent}
          bg={bg}
          uid={uid}
          live={live}
        />
      );
    case 'journee-patrimoine':
      return (
        <LayoutPatrimoine card={card} gold={gold} ink={ink} accent={accent} uid={uid} live={live} />
      );
    case 'evenement-coutumier':
      return (
        <LayoutCoutumier
          card={card}
          gold={gold}
          ink={ink}
          accent={accent}
          bg={bg}
          uid={uid}
          live={live}
        />
      );
    default:
      return (
        <LayoutCeremonie card={card} gold={gold} ink={ink} accent={accent} uid={uid} live={live} />
      );
  }
}

/**
 * Mother Card officielle — pack Culture & Tradition (ZIP heritage).
 * Shell · motif · 6 layouts distincts — aucun redesign.
 */
export function HeritagePackMotherCard({
  card,
  imageUri,
  live,
  themeColor,
  themeSelectable,
  onSelectTheme,
  size = 'md',
  maxHeight,
  style,
}: Props) {
  useTheme();
  const uid = useId().replace(/:/g, '');
  const { width: screenW } = useWindowDimensions();
  const heritage = card.heritage;
  const theme = resolveHeritageTheme(card, themeColor);

  const sidePad = size === 'hero' ? 28 : 40;
  const maxW = Math.max(240, screenW - sidePad);
  const widthCap = size === 'xs' ? 200 : size === 'hero' ? maxW : size === 'lg' ? 340 : 300;
  let width = Math.min(maxW, widthCap);
  let height = width * (14 / 9);
  const cap = maxHeight != null ? Math.min(MAX_H[size], maxHeight) : MAX_H[size];
  if (height > cap) {
    height = cap;
    width = height / (14 / 9);
  }

  if (!heritage) {
    return <View style={[styles.shell, { width, height }, style]} />;
  }

  const imageSource = packMotherCardImageSource(card.assetModule, imageUri);
  const { bg, ink, gold, accent, selected } = theme;

  return (
    <View
      style={[
        styles.shell,
        {
          width,
          height,
          backgroundColor: bg,
          shadowColor: accent,
          borderColor: hexAlpha(gold, 0.15),
        },
        style,
      ]}
    >
      {imageSource ? (
        <Image source={imageSource} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : null}
      <LinearGradient
        colors={[hexAlpha(bg, 0.85), hexAlpha(bg, 0.4), hexAlpha(bg, 0.67), hexAlpha(bg, 0.96)]}
        locations={[0, 0.35, 0.65, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <LinearGradient
        colors={[hexAlpha(accent, 0.19), 'transparent']}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.55 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <BorderFrames border={heritage.border} gold={gold} />

      <HeritageLayout
        card={card}
        gold={gold}
        ink={ink}
        accent={accent}
        bg={bg}
        uid={uid}
        live={live}
      />

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)']}
        locations={[0.55, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <CornerOrnaments gold={gold} />
      <InvoraLogo gold={gold} ink={ink} />
      <InvoraQR gold={gold} serial={card.serial} />

      <PaletteRail
        card={card}
        selected={selected}
        selectable={themeSelectable}
        onSelect={onSelectTheme}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    alignSelf: 'center',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    shadowOpacity: 0.4,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
  fill: { flex: 1 },
  layoutPad: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 52,
    paddingBottom: 64,
  },
  logo: {
    position: 'absolute',
    left: 18,
    top: 18,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontFamily: fonts.sansMedium,
    fontSize: 9,
    letterSpacing: 4.5,
    textTransform: 'uppercase',
  },
  qrBlock: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    zIndex: 30,
    alignItems: 'flex-end',
    gap: 6,
  },
  corner: { position: 'absolute', zIndex: 20 },
  borderOuter: {
    ...StyleSheet.absoluteFillObject,
    margin: 12,
    borderRadius: 22,
    borderWidth: 1,
  },
  borderInner: {
    ...StyleSheet.absoluteFillObject,
    margin: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  borderSingle: {
    ...StyleSheet.absoluteFillObject,
    margin: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  centerBlock: { alignItems: 'center' },
  microMuted: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 4,
    textTransform: 'uppercase',
    color: 'rgba(245,230,200,0.5)',
    textAlign: 'center',
  },
  hairline: { height: StyleSheet.hairlineWidth + 1, marginTop: 10 },
  subGold: {
    marginTop: 12,
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 3.6,
    textTransform: 'uppercase',
    textAlign: 'center',
  },
  titleXl: {
    fontFamily: fonts.serif,
    fontSize: 40,
    lineHeight: 36,
    letterSpacing: -0.5,
  },
  titleLg: {
    fontFamily: fonts.serif,
    fontSize: 30,
    lineHeight: 30,
    letterSpacing: -0.3,
    textAlign: 'center',
  },
  titleMd: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 26,
    letterSpacing: -0.2,
  },
  titleSm: {
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 26,
    textAlign: 'center',
  },
  taglineItalic: {
    marginTop: 10,
    fontFamily: fonts.serifItalic,
    fontSize: 10,
    opacity: 0.65,
    textAlign: 'center',
    color: 'rgba(245,230,200,0.9)',
  },
  taglineSoft: {
    marginTop: 10,
    fontFamily: fonts.serifItalic,
    fontSize: 11,
    opacity: 0.7,
    color: 'rgba(245,230,200,0.9)',
  },
  motifMid: { flex: 1, marginVertical: 12, minHeight: 80 },
  motifMidSmall: { height: '28%', width: '100%', marginVertical: 16 },
  motifFlex: { flex: 1, marginVertical: 12, minHeight: 70 },
  metaCenter: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 3.2,
    textTransform: 'uppercase',
    opacity: 0.7,
    textAlign: 'center',
    color: 'rgba(245,230,200,0.85)',
  },
  metaGold: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.5,
  },
  metaPlace: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 9,
    opacity: 0.8,
    color: 'rgba(245,230,200,0.85)',
  },
  festivalRail: {
    position: 'absolute',
    left: 0,
    top: 52,
    bottom: 64,
    width: 48,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  festivalVertical: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 4,
    opacity: 0.7,
    textAlign: 'center',
  },
  festivalId: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 3,
  },
  festivalBody: {
    flex: 1,
    marginLeft: 48,
    paddingHorizontal: 20,
    paddingTop: 52,
    paddingBottom: 64,
  },
  rowEnd: { alignItems: 'flex-end' },
  rowGap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  vipPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  vipText: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 2.4,
  },
  festivalBottom: { marginTop: 'auto' },
  festivalMeta: {
    marginTop: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingRight: 56,
  },
  diamond: { width: 8, height: 8, transform: [{ rotate: '45deg' }] },
  soireeSplit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 16,
  },
  soireeMotif: { flex: 1, height: '100%', minHeight: 100 },
  soireeCopy: { flex: 1.1 },
  metaBox: {
    marginTop: 'auto',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  rencontreRingWrap: {
    alignSelf: 'center',
    width: '62%',
    aspectRatio: 1,
    marginVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rencontreRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 2,
  },
  rencontreMotif: {
    ...StyleSheet.absoluteFillObject,
    margin: 12,
  },
  rencontrePill: {
    position: 'absolute',
    bottom: -8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  rencontrePillText: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 3.2,
  },
  rencontreMeta: {
    position: 'absolute',
    left: 20,
    right: 68,
    bottom: 64,
    flexDirection: 'row',
    gap: 8,
  },
  rencontreMetaCell: { flex: 1, alignItems: 'center' },
  museumTag: {
    alignSelf: 'flex-end',
    borderRadius: 2,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  museumId: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 3,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  ruleFlex: { flex: 1, height: StyleSheet.hairlineWidth },
  cartouche: {
    width: '100%',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 18,
    overflow: 'hidden',
    alignItems: 'center',
  },
  decretBadge: {
    position: 'absolute',
    top: -8,
    alignSelf: 'center',
    paddingHorizontal: 8,
    zIndex: 2,
  },
  decretText: {
    fontFamily: fonts.sans,
    fontSize: 8,
    letterSpacing: 3.2,
  },
  coutumierMeta: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingRight: 56,
    paddingTop: 14,
  },
  paletteDock: {
    position: 'absolute',
    left: 16,
    bottom: 18,
    zIndex: 50,
    elevation: 12,
  },
  paletteRail: {
    alignItems: 'flex-start',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(245,230,200,0.28)',
    backgroundColor: 'rgba(10,8,6,0.45)',
  },
  paletteHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: 'rgba(245,230,200,0.78)',
  },
  palette: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  paletteSelectable: { gap: 10 },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  swatchSelectable: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchActive: {
    borderWidth: 2.5,
    transform: [{ scale: 1.1 }],
  },
  swatchCheck: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#f5e6c8',
  },
});
