/** Access pass sheet — StyleSheet, no createThemedStyles. */
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccessType, MOTION, ND } from '@/lib/access-catalog/accessTheme';
import { AccessEventStory } from '@/components/access-catalog/AccessEventStory';
import { AccessPass, type PassData } from '@/components/access-catalog/AccessPass';
import { useReducedMotion } from '@/components/access-catalog/useReducedMotion';
import { hapticSelection } from '@/lib/haptics';
import type { PassStoryInput } from '@/lib/pass-story';
import { colors, createThemedStyles, fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  types: AccessType[];
  index: number | null;
  onIndexChange: (i: number) => void;
  onClose: () => void;
  getPassData: (type: AccessType) => PassData;
  story?: PassStoryInput;
  onAssign?: (type: AccessType) => void;
  /** `page` = interface dans le flux (étape 6). `modal` = overlay. */
  presentation?: 'modal' | 'page';
};

export function AccessDetailSheet({
  types,
  index,
  onIndexChange,
  onClose,
  getPassData,
  story,
  onAssign,
  presentation = 'modal',
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(index !== null);
  const [shownIndex, setShownIndex] = useState(index ?? 0);
  const a = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (index !== null) {
      setShownIndex(index);
      if (!mounted) setMounted(true);
      if (reduce || presentation === 'page') {
        a.setValue(1);
        return;
      }
      Animated.spring(a, {
        toValue: 1,
        speed: 12,
        bounciness: 3,
        useNativeDriver: ND,
      }).start();
    } else if (mounted) {
      if (presentation === 'page') {
        setMounted(false);
        return;
      }
      Animated.timing(a, {
        toValue: 0,
        duration: reduce ? 0 : MOTION.sheetOut.duration,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: ND,
      }).start(() => setMounted(false));
    }
  }, [index, presentation]);

  const activeIndex = presentation === 'page' ? index : shownIndex;
  if (presentation === 'page' && index === null) return null;
  if (presentation === 'modal' && !mounted) return null;
  if (activeIndex == null) return null;
  const type = types[activeIndex];
  if (!type) return null;

  const n = types.length;
  const go = (d: number) => {
    if (n < 2) return;
    hapticSelection();
    onIndexChange((activeIndex + d + n) % n);
  };
  const passW = Math.min(presentation === 'modal' ? 318 : 360, width - (presentation === 'modal' ? 64 : 40));
  const passData = getPassData(type);
  const closeLabel = presentation === 'page' ? 'Retour à l’aperçu' : 'Fermer';

  const body = (
    <AccessDetailBody
      type={type}
      typesCount={n}
      passW={passW}
      passData={passData}
      story={story}
      onAssign={onAssign}
      onClose={onClose}
      onPrev={() => go(-1)}
      onNext={() => go(1)}
      closeLabel={closeLabel}
      showSafeTop={presentation === 'modal'}
      topInset={insets.top}
    />
  );

  if (presentation === 'page') {
    return <View style={sheet.page}>{body}</View>;
  }

  const rise = a.interpolate({ inputRange: [0, 1], outputRange: [Math.round(height * 0.08), 0] });

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={sheet.stage}>
        <Animated.View style={[StyleSheet.absoluteFill, { opacity: a }]}>
          <BlurView
            intensity={32}
            tint="dark"
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
            style={StyleSheet.absoluteFill}
          />
          <View style={[StyleSheet.absoluteFill, sheet.veil]} />
        </Animated.View>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
        <Animated.View
          style={[
            sheet.panel,
            {
              maxHeight: height * 0.9,
              height: height * 0.88,
              opacity: a,
              transform: [{ translateY: rise }],
              paddingBottom: insets.bottom + 8,
            },
          ]}
        >
          <AccessLounge
            type={type}
            typesCount={n}
            passW={passW}
            passData={passData}
            story={story}
            onAssign={onAssign}
            onClose={onClose}
            onPrev={() => go(-1)}
            onNext={() => go(1)}
          />
        </Animated.View>
      </View>
    </Modal>
  );
}

function AccessDetailBody({
  type,
  typesCount,
  passW,
  passData,
  story,
  onAssign,
  onClose,
  onPrev,
  onNext,
  closeLabel,
  showSafeTop,
  topInset,
}: {
  type: AccessType;
  typesCount: number;
  passW: number;
  passData: PassData;
  story?: PassStoryInput;
  onAssign?: (type: AccessType) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  closeLabel: string;
  showSafeTop: boolean;
  topInset: number;
}) {
  const t = type.tokens;
  return (
    <>
      <View style={[sheet.topBar, showSafeTop ? { paddingTop: topInset + 10 } : null]}>
        <View style={sheet.navGroup}>
          <RoundBtn onPress={onPrev} label="Accès précédent" d="M15 6l-6 6 6 6" />
          <Text style={sheet.counter}>
            {type.num} / {String(typesCount).padStart(2, '0')}
          </Text>
          <RoundBtn onPress={onNext} label="Accès suivant" d="M9 6l6 6-6 6" />
        </View>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={closeLabel}
          style={({ pressed }) => [sheet.backBtn, pressed && { backgroundColor: colors.surfaceInteractive }]}
        >
          <Text style={sheet.backTxt}>{closeLabel}</Text>
        </Pressable>
      </View>

      <View style={{ alignItems: 'center' }}>
        <AccessPass type={type} data={passData} width={passW} />
      </View>

      <View style={sheet.details}>
        <View style={{ gap: 12 }}>
          <Text style={sheet.title}>{type.name}</Text>
          <View style={sheet.chips}>
            <View style={[sheet.chip, { backgroundColor: t.tint }]}>
              <Text style={[sheet.chipText, { color: colors.textPrimary }]}>{type.label}</Text>
            </View>
            {type.metal ? (
              <View style={[sheet.chip, { borderWidth: 1, borderColor: colors.border }]}>
                <Text style={[sheet.chipText, { color: colors.textPrimary }]}>FINITION {type.metal.label}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <Text style={sheet.desc}>{type.description}</Text>

        <AccessEventStory
          accent={t.ink}
          iconPath={type.icon}
          input={{
            eventTitle: story?.eventTitle || passData.eventTitle,
            startsAt: story?.startsAt,
            location: story?.location,
            coverUrl: story?.coverUrl,
            organizerName: story?.organizerName,
            holderName: story?.holderName || passData.holderName,
            accessTypeLabel: type.name,
            categorySlug: story?.categorySlug,
            subtitle: story?.subtitle,
            dressCode: story?.dressCode,
            guestNotes: story?.guestNotes,
          }}
        />

        <View style={{ gap: 12 }}>
          <Text style={sheet.kicker}>ZONES AUTORISÉES</Text>
          <View style={sheet.chips}>
            {type.zones.map((z) => (
              <View key={z} style={sheet.zone}>
                <View style={[sheet.zoneDot, { backgroundColor: t.dot }]} />
                <Text style={sheet.zoneText}>{z}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <Text style={sheet.kicker}>PRIVILÈGES</Text>
          <View style={{ gap: 10 }}>
            {type.perks.map((p) => (
              <View key={p} style={sheet.perk}>
                <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                  <Path
                    d="M20 6 9 17l-5-5"
                    stroke={colors.textPrimary}
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </Svg>
                <Text style={sheet.perkText}>{p}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={sheet.note}>
          <View style={[sheet.noteDot, { backgroundColor: t.dot, shadowColor: t.glow }]} />
          <Text style={sheet.noteText}>
            Au contrôle, le scanner affiche cette couleur et le nom du titulaire, en une seconde. Une seule
            entrée par pass.
          </Text>
        </View>

        <View style={sheet.actions}>
          {onAssign ? (
            <Pressable
              onPress={() => onAssign(type)}
              style={({ pressed }) => [sheet.primary, { opacity: pressed ? 0.88 : 1 }]}
              accessibilityRole="button"
            >
              <Text style={sheet.primaryText}>Attribuer cet accès</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [sheet.secondary, pressed && { backgroundColor: colors.surfaceInteractive }]}
            accessibilityRole="button"
          >
            <Text style={sheet.secondaryText}>{closeLabel}</Text>
          </Pressable>
        </View>
      </View>
    </>
  );
}

function AccessLounge({
  type,
  typesCount,
  passW,
  passData,
  story,
  onAssign,
  onClose,
  onPrev,
  onNext,
}: {
  type: AccessType;
  typesCount: number;
  passW: number;
  passData: PassData;
  story?: PassStoryInput;
  onAssign?: (type: AccessType) => void;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const t = type.tokens;
  return (
    <>
      <View style={sheet.handleWrap}>
        <View style={sheet.handle} />
      </View>
      <View style={sheet.loungeHead}>
        <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
          <Text style={sheet.eyebrow}>{type.label}</Text>
          <Text style={sheet.loungeTitle} numberOfLines={1}>
            {type.name}
          </Text>
        </View>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Fermer"
          hitSlop={8}
          style={({ pressed }) => [sheet.closeOrb, pressed && { opacity: 0.7 }]}
        >
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
            <Path d="M6 6l12 12M18 6 6 18" stroke={colors.textPrimary} strokeWidth={1.8} strokeLinecap="round" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={sheet.loungeScroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={sheet.passStage}>
          <View style={[sheet.passGlow, { backgroundColor: t.glowSoft, shadowColor: t.ink }]} />
          <AccessPass type={type} data={passData} width={passW} />
        </View>

        {typesCount > 1 ? (
          <View style={sheet.pager}>
            <RoundBtn onPress={onPrev} label="Accès précédent" d="M15 6l-6 6 6 6" />
            <Text style={sheet.counter}>
              {type.num} · {String(typesCount).padStart(2, '0')}
            </Text>
            <RoundBtn onPress={onNext} label="Accès suivant" d="M9 6l6 6-6 6" />
          </View>
        ) : null}

        <Text style={sheet.loungeDesc}>{type.description}</Text>

        <AccessEventStory
          accent={t.ink}
          iconPath={type.icon}
          input={{
            eventTitle: story?.eventTitle || passData.eventTitle,
            startsAt: story?.startsAt,
            location: story?.location,
            coverUrl: story?.coverUrl,
            organizerName: story?.organizerName,
            holderName: story?.holderName || passData.holderName,
            accessTypeLabel: type.name,
            categorySlug: story?.categorySlug,
            subtitle: story?.subtitle,
            dressCode: story?.dressCode,
            guestNotes: story?.guestNotes,
          }}
        />

        <View style={{ gap: 10 }}>
          <Text style={sheet.kicker}>ZONES</Text>
          <View style={sheet.chips}>
            {type.zones.map((z) => (
              <View key={z} style={sheet.zone}>
                <View style={[sheet.zoneDot, { backgroundColor: t.dot }]} />
                <Text style={sheet.zoneText}>{z}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text style={sheet.kicker}>PRIVILÈGES</Text>
          <View style={{ gap: 8 }}>
            {type.perks.map((p) => (
              <View key={p} style={sheet.perk}>
                <View style={[sheet.perkMark, { backgroundColor: t.tint }]} />
                <Text style={sheet.perkText}>{p}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={sheet.note}>
          <View style={[sheet.noteDot, { backgroundColor: t.dot, shadowColor: t.glow }]} />
          <Text style={sheet.noteText}>
            Au contrôle, le scanner affiche cette couleur et le nom du titulaire. Une seule entrée par pass.
          </Text>
        </View>

        {onAssign ? (
          <Pressable
            onPress={() => onAssign(type)}
            style={({ pressed }) => [sheet.primary, { opacity: pressed ? 0.88 : 1 }]}
            accessibilityRole="button"
          >
            <Text style={sheet.primaryText}>Attribuer cet accès</Text>
          </Pressable>
        ) : null}
      </ScrollView>
    </>
  );
}

function RoundBtn({ onPress, label, d }: { onPress: () => void; label: string; d: string }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      style={({ pressed }) => [sheet.round, pressed && { backgroundColor: colors.surfaceInteractive }]}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Path d={d} stroke={colors.textPrimary} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const sheet = createThemedStyles(() => ({
  page: { gap: 28 },
  backdrop: { backgroundColor: colors.scrim },
  stage: { flex: 1, justifyContent: 'flex-end' },
  veil: { backgroundColor: 'rgba(6,8,12,0.46)' },
  panel: {
    width: '100%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    backgroundColor: 'rgba(16,20,27,0.94)',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(157,136,230,0.34)',
    paddingHorizontal: 20,
  },
  handleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 6 },
  handle: { width: 42, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,248,236,0.28)' },
  loungeHead: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 8 },
  eyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.8,
    color: colors.goldSoft,
  },
  loungeTitle: {
    fontFamily: fonts.display,
    fontSize: 28,
    letterSpacing: -0.7,
    color: colors.textPrimary,
  },
  closeOrb: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,248,236,0.18)',
  },
  loungeScroll: { gap: 22, paddingTop: 8, paddingBottom: 18 },
  passStage: { alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  passGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    opacity: 0.55,
    shadowOpacity: 0.8,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 0 },
  },
  pager: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  loungeDesc: {
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
    color: colors.textSecondary,
  },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 10, gap: 10 },
  navGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  counter: { fontFamily: fonts.monoMedium, fontSize: 12, letterSpacing: 1.4, color: colors.textSecondary, minWidth: 64, textAlign: 'center' },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtn: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  scroll: { paddingHorizontal: 20, paddingTop: 8, gap: 28 },
  details: { gap: 24, maxWidth: 560, width: '100%', alignSelf: 'center' },
  title: { fontFamily: fonts.display, fontSize: 30, letterSpacing: -0.9, color: colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  chipText: { fontFamily: fonts.monoSemiBold, fontSize: 11, letterSpacing: 1.5 },
  desc: { fontFamily: fonts.sans, fontSize: 17, lineHeight: 26, color: colors.textSecondary },
  kicker: { fontFamily: fonts.monoMedium, fontSize: 11, letterSpacing: 2.4, color: colors.textMuted },
  zone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  zoneDot: { width: 7, height: 7, borderRadius: 4 },
  zoneText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textPrimary },
  perk: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  perkMark: { width: 6, height: 6, borderRadius: 3 },
  perkText: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textPrimary },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noteDot: { width: 36, height: 36, borderRadius: 18, shadowOpacity: 1, shadowRadius: 12, shadowOffset: { width: 0, height: 0 } },
  noteText: { flex: 1, fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  primary: {
    height: 52,
    paddingHorizontal: 24,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
    backgroundColor: colors.button,
  },
  primaryText: { fontFamily: fonts.sansBold, fontSize: 15, color: colors.buttonText },
  secondary: {
    height: 52,
    paddingHorizontal: 24,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  secondaryText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
}));
