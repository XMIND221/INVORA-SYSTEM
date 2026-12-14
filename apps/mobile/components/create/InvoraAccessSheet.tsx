import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Defs, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { AccessQR } from '@/components/access-catalog/AccessQR';
import { AccessPassCard } from '@/components/create/AccessPassCard';
import { WaxSeal } from '@/components/create/WaxSeal';
import { PressableClean } from '@/components/PressableClean';
import { hapticSelection } from '@/lib/haptics';
import { useReducedMotion } from '@/components/access-catalog/useReducedMotion';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import { accessPassLiveFromDraft, accessPassTypeFromLabel } from '@/lib/access-identity/from-pass';
import { ND, type AccessType } from '@/lib/access-catalog/accessTheme';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { fonts } from '@/constants/theme';
import type { PassPreview } from '@/components/create/InvoraPassCard';
import { accessQrCardForLabels } from '@/lib/access-qr-cards';

/** Vrai invité : son nom et son QR d’entrée (sinon aperçu organisateur). */
export type GuestPassInfo = { holderName: string; qrValue: string };

function inviteLine(slug: string, label: string): string {
  const lines: Record<string, string> = {
    mariage: 'Vous êtes invité au mariage',
    bapteme: 'Vous êtes invité au baptême',
    anniversaire: 'Vous êtes invité à l’anniversaire',
    ceremonie_religieuse: 'Vous êtes invité à la cérémonie',
    concert: 'Vous êtes invité au concert',
    festival: 'Vous êtes invité au festival',
    spectacle: 'Vous êtes invité au spectacle',
    showcase: 'Vous êtes invité au showcase',
    projection: 'Vous êtes invité à la projection',
    conference: 'Vous êtes invité à la conférence',
    seminaire: 'Vous êtes invité au séminaire',
    formation: 'Vous êtes invité à la formation',
    networking: 'Vous êtes invité à la rencontre',
    gala: 'Vous êtes invité au gala',
    gala_prive: 'Vous êtes invité au gala',
    diner_prive: 'Vous êtes invité au dîner',
    cocktail_prive: 'Vous êtes invité au cocktail',
    soiree_payante: 'Vous êtes invité à la soirée',
    sport: 'Vous êtes invité à la rencontre',
    exposition: 'Vous êtes invité à l’exposition',
    foire: 'Vous êtes invité à la foire',
    lancement: 'Vous êtes invité au lancement',
    entreprise: 'Vous êtes invité à l’événement',
    evenement_culturel: 'Vous êtes invité à l’événement',
  };
  return lines[slug] || (label.trim() ? `Vous êtes invité · ${label.trim()}` : 'Vous êtes invité');
}
import { categoryIdentityConfig } from '@/lib/create-category-identity';

/** Typographie « Sacre » (même que la page invité du site). */
const SACRE_CAPS_BOLD = 'CormorantSC_700Bold';
const SACRE_CAPS = 'CormorantSC_600SemiBold';
const SACRE_SCRIPT = 'GreatVibes_400Regular';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

function formatGuestWhen(date: string | undefined, time: string | undefined): string {
  let day = '';
  if (date?.trim()) {
    const parsed = new Date(`${date.trim()}T12:00:00`);
    day = Number.isNaN(parsed.getTime())
      ? date.trim()
      : parsed.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    day = day.charAt(0).toUpperCase() + day.slice(1);
  }
  const hour = time?.trim() || '';
  if (day && hour) return `${day}, à ${hour}`;
  if (hour) return `À ${hour}`;
  return day;
}

function guestBrief(draft: ExperienceCreateDraft): {
  title: string;
  subtitle: string;
  hostsLabel: string;
  hosts: string;
  when: string;
  where: string;
} {
  const identity = categoryIdentityConfig(draft.categorySlug);
  const names = identity.fields.map((field) => (draft[field.key] ?? '').trim()).filter(Boolean);
  const onlyOrganizer = identity.fields.length === 1 && identity.fields[0]?.key === 'organizer';
  return {
    title: draft.title?.trim() || '',
    subtitle: draft.subtitle?.trim() || '',
    hostsLabel: onlyOrganizer ? 'Organisé par' : identity.sectionLabel,
    hosts: names.join(' et '),
    when: formatGuestWhen(draft.date, draft.time),
    where: draft.location?.trim() || draft.locationAddress?.trim() || '',
  };
}

function guestNoteLines(value: string | undefined): string[] {
  return (value ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

const ACCENT: Record<PassPreview['tier'], string> = {
  invite: '#AEB8CB',
  famille: '#A3BDB0',
  vip: '#9D88E6',
  staff: '#B5B1A8',
};

function FlippingPass({
  type,
  draft,
  accessName,
  width,
  guest,
}: {
  type: AccessType;
  draft: ExperienceCreateDraft;
  accessName: string;
  width: number;
  guest?: GuestPassInfo;
}) {
  const reduce = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(reduce ? 1 : 0.45)).current;
  const turned = useRef(true);
  const busy = useRef(false);
  const [face, setFace] = useState<'front' | 'back'>('back');
  const height = Math.round(width * (1000 / 610));
  const live = accessPassLiveFromDraft(draft, { name: accessName, code: type.key });
  const card = accessQrCardForLabels(draft.categoryLabel, live.eventTitle);
  const accent = type.color || type.tokens.ink;
  const eventTitle = live.eventTitle.trim() || 'Événement';
  const qrSize = Math.round(width * 0.3);
  const place = live.location?.trim() || '';
  const facts = [
    { label: 'INVITÉ', value: guest?.holderName?.trim() || 'Invité' },
    { label: 'ACCÈS', value: accessName },
    { label: 'DATE', value: live.dateLabel && live.dateLabel !== '—' ? live.dateLabel : '' },
    { label: 'HEURE', value: live.timeLabel?.trim() || '' },
  ].filter((item) => item.value);

  useEffect(() => {
    if (reduce) {
      glow.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1480,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: ND,
        }),
        Animated.timing(glow, {
          toValue: 0.35,
          duration: 1480,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: ND,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow, reduce]);

  function flip() {
    if (busy.current) return;
    hapticSelection();
    const next = !turned.current;
    if (reduce) {
      turned.current = next;
      setFace(next ? 'back' : 'front');
      return;
    }
    busy.current = true;
    Animated.timing(scale, {
      toValue: 0,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: ND,
    }).start(({ finished }) => {
      if (!finished) {
        busy.current = false;
        return;
      }
      turned.current = next;
      setFace(next ? 'back' : 'front');
      Animated.timing(scale, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: ND,
      }).start(() => {
        busy.current = false;
      });
    });
  }

  return (
    <Pressable
      onPress={flip}
      accessibilityRole="button"
      accessibilityState={{ selected: face === 'front' }}
      accessibilityLabel={
        face === 'back' ? `${card.label}, toucher pour voir votre accès` : `${card.label}, retourner la carte`
      }
    >
      <Animated.View style={{ width, height, transform: [{ scaleX: scale }] }}>
        <Image
          source={card.front}
          resizeMode="contain"
          style={{ position: 'absolute', top: 0, left: 0, width, height, opacity: face === 'front' ? 1 : 0 }}
          accessible={false}
        />
        <Image
          source={card.back}
          resizeMode="contain"
          style={{ position: 'absolute', top: 0, left: 0, width, height, opacity: face === 'back' ? 1 : 0 }}
          accessible={false}
        />
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: Math.round(height * 0.27),
            left: Math.round(width * 0.14),
            right: Math.round(width * 0.14),
            alignItems: 'center',
            opacity: face === 'front' ? 1 : 0,
          }}
        >
          <Text
            style={{
              textAlign: 'center',
              fontFamily: fonts.serifItalic,
              fontSize: Math.round(width * 0.068),
              lineHeight: Math.round(width * 0.078),
              color: '#F6E7C1',
            }}
            numberOfLines={2}
          >
            {eventTitle}
          </Text>
          <Text
            style={{
              marginTop: 4,
              fontFamily: fonts.sansSemiBold,
              fontSize: 11,
              letterSpacing: 1.6,
              color: accent,
            }}
            numberOfLines={1}
          >
            {accessName.toUpperCase()}
          </Text>
          <View
            style={{
              marginTop: 8,
              width: qrSize,
              height: qrSize,
              borderRadius: qrSize / 2,
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#F7F4EE',
              borderWidth: 1.5,
              borderColor: accent,
            }}
          >
            <AccessQR value={guest?.qrValue || live.qrValue} size={qrSize} />
          </View>
          {facts.length ? (
            <View style={{ marginTop: 10, width: '100%', flexDirection: 'row', flexWrap: 'wrap' }}>
              {facts.map((item) => (
                <View key={item.label} style={{ width: '50%', alignItems: 'center', paddingVertical: 3 }}>
                  <Text style={{ fontFamily: fonts.sans, fontSize: 8, letterSpacing: 1.1, color: accent }}>{item.label}</Text>
                  <Text
                    style={{ marginTop: 1, fontFamily: fonts.sansSemiBold, fontSize: 12, color: '#F8F1DE' }}
                    numberOfLines={1}
                  >
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
          {place ? (
            <Text
              style={{
                marginTop: 2,
                textAlign: 'center',
                fontFamily: fonts.sans,
                fontSize: 12,
                color: '#C9CDD6',
              }}
              numberOfLines={1}
            >
              {place}
            </Text>
          ) : null}
          <Text
            style={{
              marginTop: 6,
              textAlign: 'center',
              fontFamily: fonts.serif,
              fontSize: 11,
              color: accent,
            }}
          >
            Présentez ce QR à l’entrée
          </Text>
        </View>
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width,
            height,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: face === 'back' ? 1 : 0,
          }}
        >
          <Svg width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }}>
            <Defs>
              <RadialGradient id={`veil-${type.key}`} cx="50%" cy="48%" rx="46%" ry="38%">
                <Stop offset="0" stopColor="#0B0A08" stopOpacity={0.78} />
                <Stop offset="0.42" stopColor="#0B0A08" stopOpacity={0.5} />
                <Stop offset="0.74" stopColor="#0B0A08" stopOpacity={0.12} />
                <Stop offset="1" stopColor="#0B0A08" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x={0} y={0} width={width} height={height} fill={`url(#veil-${type.key})`} />
          </Svg>
          {/* Sous l’anneau de la sangle ; plaques sombres pour lire sur le cuir (comme le site). */}
          <View
            style={{
              position: 'absolute',
              top: Math.round(height * 0.29),
              bottom: Math.round(height * 0.11),
              left: Math.round(width * 0.13),
              right: Math.round(width * 0.13),
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View
              style={{
                width: '100%',
                alignItems: 'center',
                paddingHorizontal: Math.round(width * 0.03),
                paddingVertical: Math.round(width * 0.022),
                borderRadius: Math.round(width * 0.04),
                backgroundColor: 'rgba(8,9,14,0.62)',
              }}
            >
              <Text
                style={{
                  textAlign: 'center',
                  fontFamily: SACRE_CAPS_BOLD,
                  fontSize: Math.round(width * 0.09),
                  lineHeight: Math.round(width * 0.098),
                  letterSpacing: Math.round(width * 0.09 * 0.16),
                  color: '#FFF3D6',
                  textShadowColor: 'rgba(0,0,0,0.9)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 3,
                }}
                numberOfLines={2}
              >
                {accessName}
              </Text>
              <Text
                style={{
                  marginTop: 4,
                  textAlign: 'center',
                  fontFamily: SACRE_SCRIPT,
                  fontSize: Math.round(width * 0.066),
                  lineHeight: Math.round(width * 0.082),
                  color: '#E4DCF6',
                  textShadowColor: 'rgba(0,0,0,0.9)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                {inviteLine(draft.categorySlug, draft.categoryLabel)}
              </Text>
            </View>
            <WaxSeal size={Math.round(width * 0.4)} tone={accent} />
            <View
              style={{
                paddingHorizontal: Math.round(width * 0.04),
                paddingVertical: Math.round(width * 0.016),
                borderRadius: 999,
                backgroundColor: 'rgba(8,9,14,0.66)',
              }}
            >
              <Text
                style={{
                  textAlign: 'center',
                  fontFamily: SACRE_CAPS,
                  fontSize: Math.round(width * 0.039),
                  lineHeight: Math.round(width * 0.052),
                  letterSpacing: Math.round(width * 0.039 * 0.14 * 10) / 10,
                  color: '#F3EEFB',
                  textShadowColor: 'rgba(0,0,0,0.9)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 2,
                }}
              >
                Brisez le sceau pour voir votre accès
              </Text>
            </View>
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}

function OfficialHero({
  type,
  width,
  access,
  draft,
}: {
  type: AccessType;
  width: number;
  access: PassPreview;
  draft: ExperienceCreateDraft;
}) {
  return (
    <View style={{ width }} pointerEvents="none">
      <AccessPassCard
        type={type}
        name={access.name}
        count={access.quantity}
        unit={access.unit}
        eventTitle={draft.title?.trim() || draft.categoryLabel || undefined}
        eventDate={draft.date}
        eventTime={draft.time}
        eventPlace={draft.location}
        cue
      />
    </View>
  );
}

function CustomHero({ access, draft }: { access: PassPreview; draft: ExperienceCreateDraft }) {
  const roleCode = access.code;
  return (
    <OfficialAccessPass
      type={accessPassTypeFromLabel(
        roleCode.startsWith('custom_') ? `${access.name} ${access.code}` : access.code || access.name,
      )}
      live={accessPassLiveFromDraft(draft, { name: access.name, code: access.code || access.name })}
      size="md"
    />
  );
}

export function InvoraAccessSheet({
  access,
  draft,
  onClose,
  guest,
}: {
  access: (PassPreview & { official: AccessType | null }) | null;
  draft: ExperienceCreateDraft;
  onClose: () => void;
  guest?: GuestPassInfo;
}) {
  const reduce = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const a = useRef(new Animated.Value(0)).current;
  const [showCard, setShowCard] = useState(false);
  const open = access != null;

  useEffect(() => {
    setShowCard(false);
  }, [access?.key]);

  useEffect(() => {
    if (!open) return;
    if (reduce) {
      a.setValue(1);
      return;
    }
    a.setValue(0);
    Animated.timing(a, {
      toValue: 1,
      duration: 420,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: ND,
    }).start();
  }, [a, open, reduce, access?.key]);

  if (!access) return null;
  const accent = ACCENT[access.tier];
  const cardW = Math.min(310, width - 76);
  const zones = access.zones?.filter(Boolean) ?? [];
  const perks = access.perks?.filter(Boolean) ?? [];
  const brief = guestBrief(draft);
  const noteLines = guestNoteLines(draft.guestNotes);
  const hasBrief = Boolean(brief.title || brief.subtitle || brief.hosts || brief.when || brief.where || noteLines.length);

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }}>
        <Animated.View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: a }}>
          <BlurView intensity={24} tint="dark" style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
          <View style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(8,10,14,0.72)' }} />
        </Animated.View>
        <Pressable
          accessibilityLabel="Fermer"
          onPress={onClose}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <Animated.View
          accessibilityRole="dialog"
          style={{
            width: '100%',
            maxWidth: 350,
            maxHeight: height - 120,
            opacity: a,
            transform: [
              { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
              { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) },
            ],
          }}
        >
          <View
            style={{
              borderRadius: 28,
              backgroundColor: '#161B24',
              paddingTop: 14,
              paddingHorizontal: 14,
              paddingBottom: 22,
              borderWidth: 1,
              borderColor: access.tier === 'vip' ? 'rgba(157,136,230,0.16)' : 'rgba(233,235,239,0.06)',
              maxHeight: height - 180,
            }}
          >
            <ScrollView style={{ maxHeight: height - 210 }} showsVerticalScrollIndicator={false} bounces={false}>
              <View style={{ alignItems: 'center' }}>
                {showCard && access.official ? (
                  <FlippingPass
                    key={access.key}
                    type={access.official}
                    draft={draft}
                    accessName={access.name}
                    width={cardW}
                    guest={guest}
                  />
                ) : access.official ? (
                  <PressableClean
                    onPress={() => {
                      hapticSelection();
                      setShowCard(true);
                    }}
                    pressedOpacity={0.94}
                    accessibilityRole="button"
                    accessibilityLabel={`Voir la carte ${access.name}`}
                  >
                    <OfficialHero type={access.official} width={cardW} access={access} draft={draft} />
                  </PressableClean>
                ) : (
                  <CustomHero access={access} draft={draft} />
                )}
              </View>
              {showCard || access.official ? (
                <Text style={{ marginTop: 14, textAlign: 'center', fontFamily: fonts.sans, fontSize: 12, color: '#98A1AF' }}>
                  {showCard
                    ? guest
                      ? 'Brisez le sceau : votre QR apparaît. Présentez-le à l’entrée.'
                      : 'L’invité voit d’abord cette face. Touchez pour le QR. Le QR n’est pas scannable.'
                    : guest
                      ? 'Votre accès est prêt.'
                      : 'Touchez la carte pour voir ce que l’invité reçoit.'}
                </Text>
              ) : null}
              {!showCard && access.official ? (
                <PressableClean
                  onPress={() => {
                    hapticSelection();
                    setShowCard(true);
                  }}
                  accessibilityRole="button"
                  style={{
                    marginTop: 14,
                    alignSelf: 'center',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 8,
                    paddingHorizontal: 22,
                    paddingVertical: 12,
                    borderRadius: 999,
                    backgroundColor: '#CFC3FA',
                  }}
                >
                  <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: '#1A1408' }}>
                    {guest ? 'Voir ma carte d’accès' : 'Voir la carte de l’invité'}
                  </Text>
                  <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: '#1A1408' }}>›</Text>
                </PressableClean>
              ) : null}
              {!showCard ? (
              <View style={{ alignItems: 'center', paddingTop: 22, paddingHorizontal: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <View style={{ width: 34, height: 1, backgroundColor: accent, opacity: 0.7 }} />
                  <Svg width={9} height={9} viewBox="0 0 8 8">
                    <Path d="M4 0L8 4L4 8L0 4Z" fill={accent} />
                  </Svg>
                  <View style={{ width: 34, height: 1, backgroundColor: accent, opacity: 0.7 }} />
                </View>
                <Text style={{ marginTop: 12, fontFamily: fonts.sansBold, fontSize: 10.5, letterSpacing: 3.2, color: accent }}>
                  {(access.eyebrow ?? access.name).toUpperCase()}
                </Text>
                <Text
                  style={{
                    marginTop: 6,
                    fontFamily: fonts.displayMedium,
                    fontSize: 25,
                    lineHeight: 30,
                    letterSpacing: 3,
                    color: '#E9EBEF',
                    textAlign: 'center',
                  }}
                >
                  {access.title ?? `ACCÈS ${access.name.toUpperCase()}`}
                </Text>
                {access.description ? (
                  <Text
                    style={{
                      marginTop: 10,
                      maxWidth: 270,
                      fontFamily: fonts.sans,
                      fontSize: 14,
                      lineHeight: 22,
                      color: '#98A1AF',
                      textAlign: 'center',
                    }}
                  >
                    {access.description}
                  </Text>
                ) : null}
                {hasBrief ? (
                  <View style={{ width: '100%', marginTop: 18, paddingTop: 18, borderTopWidth: 1, borderTopColor: 'rgba(233,235,239,0.08)' }}>
                    <Text
                      style={{
                        textAlign: 'center',
                        fontFamily: fonts.sansBold,
                        fontSize: 9.5,
                        letterSpacing: 2.6,
                        color: '#98A1AF',
                      }}
                    >
                      L’ÉVÉNEMENT
                    </Text>
                    {brief.title ? (
                      <Text
                        style={{
                          marginTop: 12,
                          textAlign: 'center',
                          fontFamily: fonts.displayMedium,
                          fontSize: 22,
                          lineHeight: 28,
                          color: '#E9EBEF',
                        }}
                      >
                        {brief.title}
                      </Text>
                    ) : null}
                    {brief.subtitle ? (
                      <Text
                        style={{
                          marginTop: 6,
                          textAlign: 'center',
                          fontFamily: fonts.serifItalic,
                          fontSize: 15,
                          lineHeight: 21,
                          color: '#C9CDD6',
                        }}
                      >
                        {brief.subtitle}
                      </Text>
                    ) : null}
                    {brief.hosts ? (
                      <View style={{ alignItems: 'center', marginTop: 16 }}>
                        <Text style={{ fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1.4, color: accent }}>
                          {brief.hostsLabel.toUpperCase()}
                        </Text>
                        <Text
                          style={{
                            marginTop: 4,
                            textAlign: 'center',
                            fontFamily: fonts.sansMedium,
                            fontSize: 15,
                            lineHeight: 21,
                            color: '#E9EBEF',
                          }}
                        >
                          {brief.hosts}
                        </Text>
                      </View>
                    ) : null}
                    {brief.when ? (
                      <View style={{ alignItems: 'center', marginTop: 14 }}>
                        <Text style={{ fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1.4, color: accent }}>QUAND</Text>
                        <Text
                          style={{
                            marginTop: 4,
                            textAlign: 'center',
                            fontFamily: fonts.sansMedium,
                            fontSize: 15,
                            lineHeight: 21,
                            color: '#E9EBEF',
                          }}
                        >
                          {brief.when}
                        </Text>
                      </View>
                    ) : null}
                    {brief.where ? (
                      <View style={{ alignItems: 'center', marginTop: 14 }}>
                        <Text style={{ fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1.4, color: accent }}>OÙ</Text>
                        <Text
                          style={{
                            marginTop: 4,
                            textAlign: 'center',
                            fontFamily: fonts.sansMedium,
                            fontSize: 15,
                            lineHeight: 21,
                            color: '#E9EBEF',
                          }}
                        >
                          {brief.where}
                        </Text>
                      </View>
                    ) : null}
                    {noteLines.length ? (
                      <View style={{ alignItems: 'center', marginTop: 14 }}>
                        <Text style={{ fontFamily: fonts.sans, fontSize: 9, letterSpacing: 1.4, color: accent }}>À SAVOIR</Text>
                        {noteLines.map((note, index) => (
                          <Text
                            key={`${index}-${note}`}
                            style={{
                              marginTop: 6,
                              textAlign: 'center',
                              fontFamily: fonts.sans,
                              fontSize: 14,
                              lineHeight: 20,
                              color: '#C9CDD6',
                            }}
                          >
                            {note}
                          </Text>
                        ))}
                      </View>
                    ) : null}
                  </View>
                ) : null}
                {zones.length ? (
                  <View style={{ marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                    {zones.map((zone) => (
                      <View
                        key={zone}
                        style={{
                          height: 30,
                          paddingHorizontal: 11,
                          borderRadius: 15,
                          backgroundColor: '#1B212C',
                          borderWidth: 1,
                          borderColor: 'rgba(233,235,239,0.1)',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 11.5, color: '#E9EBEF' }}>{zone}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                {perks.length ? (
                  <View style={{ width: '100%', marginTop: 22, paddingTop: 18, borderTopWidth: 1, borderTopColor: 'rgba(233,235,239,0.08)' }}>
                    <Text
                      style={{
                        textAlign: 'center',
                        fontFamily: fonts.sansBold,
                        fontSize: 9.5,
                        letterSpacing: 2.6,
                        color: '#98A1AF',
                      }}
                    >
                      PRIVILÈGES
                    </Text>
                    <View style={{ marginTop: 10 }}>
                      {perks.map((perk, i) => (
                        <View
                          key={perk}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 14,
                            paddingVertical: 11,
                            borderTopWidth: i === 0 ? 0 : 1,
                            borderTopColor: 'rgba(233,235,239,0.08)',
                          }}
                        >
                          <Text style={{ width: 26, textAlign: 'center', fontFamily: fonts.displayMedium, fontSize: 12, color: accent }}>
                            {ROMAN[i] ?? String(i + 1)}
                          </Text>
                          <Text style={{ flex: 1, fontFamily: fonts.sansMedium, fontSize: 14, color: '#E9EBEF' }}>{perk}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}
              </View>
              ) : null}
            </ScrollView>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            style={{
              alignSelf: 'center',
              marginTop: 18,
              width: 46,
              height: 46,
              borderRadius: 23,
              backgroundColor: '#161B24',
              borderWidth: 1,
              borderColor: 'rgba(233,235,239,0.12)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
              <Path d="M6 6l12 12M18 6L6 18" stroke="#E9EBEF" strokeWidth={1.6} strokeLinecap="round" />
            </Svg>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  );
}
