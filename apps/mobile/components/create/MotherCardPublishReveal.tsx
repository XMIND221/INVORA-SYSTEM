import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { Animated, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LiveSupportRender } from '@/components/create/LiveSupportRender';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { motionForPreset } from '@/design/motion-system';
import { LIVE_PREVIEW_SUPPORTS } from '@/lib/support-formats';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { VariantPreset } from '@/lib/creative-variants';
import { useAuth } from '@/contexts/AuthContext';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type PublishSnapshot = {
  title: string;
  subtitle?: string;
  coverUri?: string | null;
  variant: VariantPreset;
  categorySlug?: CreativeCategorySlug;
  subStyleId?: string | null;
  date: string;
  time: string;
  location?: string;
  locationAddress?: string;
  organizer?: string;
  universe: 'inviter' | 'vendre';
};

type Props = {
  eventId: string;
  snapshot: PublishSnapshot;
  durationLabel?: string;
};

export function MotherCardPublishReveal({ eventId, snapshot, durationLabel }: Props) {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const motion = motionForPreset('publish-reveal');
  const cardScale = useRef(new Animated.Value(motion.scale)).current;
  const cardOpacity = useRef(new Animated.Value(motion.opacity)).current;
  const cardY = useRef(new Animated.Value(motion.translateY)).current;
  const glow = useRef(new Animated.Value(0)).current;

  const dateLabel = `${snapshot.date} · ${snapshot.time}`;
  const loc = snapshot.locationAddress || snapshot.location;

  useEffect(() => {
    void queryClient.refetchQueries({ queryKey: ['organizer-events'] });
    void queryClient.invalidateQueries({ queryKey: ['organizer-event', user?.id, eventId] });
  }, [queryClient, user?.id, eventId]);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(cardScale, {
          toValue: 1,
          damping: motion.spring.damping,
          stiffness: motion.spring.stiffness,
          useNativeDriver: true,
        }),
        Animated.timing(cardOpacity, {
          toValue: 1,
          duration: motion.duration,
          useNativeDriver: true,
        }),
        Animated.spring(cardY, {
          toValue: 0,
          damping: motion.spring.damping,
          stiffness: motion.spring.stiffness,
          useNativeDriver: true,
        }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glow, { toValue: 1, duration: 1800, useNativeDriver: true }),
          Animated.timing(glow, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ]),
      ),
    ]).start();
  }, [cardOpacity, cardScale, cardY, glow, motion]);

  const accent = snapshot.variant.palette.accent;
  const nextStepLabel =
    snapshot.universe === 'vendre'
      ? 'Prochaine étape : activer la billetterie'
      : 'Prochaine étape : créer vos accès';

  function openHub() {
    router.replace(`/(tabs)/evenements/${eventId}` as never);
  }

  function openAccueil() {
    router.replace('/(tabs)/accueil' as never);
  }

  function openDistribution() {
    const route =
      snapshot.universe === 'vendre'
        ? `/(tabs)/evenements/${eventId}/billets`
        : `/(tabs)/evenements/${eventId}/invitations`;
    router.replace(route as never);
  }

  function openScanner() {
    router.replace('/(tabs)/scanner' as never);
  }

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Animated.View style={{ opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }}>
          <Ionicons name="checkmark-circle" size={40} color={accent} />
        </Animated.View>
        <Text style={styles.successTitle}>Vos invitations sont prêtes</Text>
        <Text style={styles.successSub}>{snapshot.title}</Text>
        {durationLabel ? (
          <Text style={styles.timing}>Créé en {durationLabel}</Text>
        ) : null}
        <Text style={styles.nextStep}>{nextStepLabel}</Text>
        <Text style={styles.saved}>
          Mother Card enregistrée · invitations et QR, pas le catalogue Explorer
        </Text>
      </View>

      <Animated.View
        style={[
          styles.cardShell,
          {
            opacity: cardOpacity,
            transform: [{ scale: cardScale }, { translateY: cardY }],
          },
        ]}
      >
        <LinearGradient
          colors={[snapshot.variant.palette.primary, '#000000', `${accent}44`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={[styles.accentBar, { backgroundColor: accent }]} />
          <Text style={[styles.eyebrow, { color: accent }]}>MOTHER CARD</Text>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {snapshot.title}
          </Text>
          <Text style={styles.cardMeta}>{dateLabel}</Text>
          {loc ? <Text style={styles.cardMeta} numberOfLines={1}>{loc}</Text> : null}
        </LinearGradient>
      </Animated.View>

      <View style={styles.supportsBlock}>
        <Text style={styles.supportsTitle}>Supports générés</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.supportsRow}>
          {LIVE_PREVIEW_SUPPORTS.slice(0, 8).map((kind, i) => (
            <View key={kind} style={[styles.supportThumb, i > 0 && { marginLeft: spacing.sm }]}>
              <LiveSupportRender
                kind={kind}
                variant={snapshot.variant}
                categorySlug={snapshot.categorySlug}
                subStyleId={snapshot.subStyleId}
                title={snapshot.title}
                subtitle={snapshot.subtitle}
                organizer={snapshot.organizer}
                dateLabel={dateLabel}
                location={snapshot.location}
                locationAddress={snapshot.locationAddress}
                coverUri={snapshot.coverUri}
                compact
              />
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.ctaBlock}>
        <CtaButton label="Piloter mon événement" onPress={openHub} />
        <View style={styles.secondaryRow}>
          <PressableClean style={styles.secondaryBtn} onPress={openDistribution} pressedOpacity={0.9}>
            <Ionicons name="share-social-outline" size={18} color={colors.foreground} />
            <Text style={styles.secondaryTxt}>Distribution</Text>
          </PressableClean>
          <PressableClean style={styles.secondaryBtn} onPress={openScanner} pressedOpacity={0.9}>
            <Ionicons name="scan-outline" size={18} color={colors.foreground} />
            <Text style={styles.secondaryTxt}>Scanner</Text>
          </PressableClean>
        </View>
        <PressableClean style={styles.homeLink} onPress={openAccueil} pressedOpacity={0.85}>
          <Text style={styles.homeLinkTxt}>Voir mes Mother Cards</Text>
        </PressableClean>
      </View>
    </Screen>
  );
}

const styles = createThemedStyles(() => ({
  hero: { alignItems: 'center', paddingVertical: spacing.lg, gap: spacing.sm },
  successTitle: {
    fontFamily: fonts.serif,
    fontSize: 26,
    color: colors.foreground,
    textAlign: 'center',
  },
  successSub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  timing: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  nextStep: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  saved: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  cardShell: { marginBottom: spacing.lg },
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  accentBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  cardTitle: { fontFamily: fonts.serif, fontSize: 28, color: '#FFF', lineHeight: 34 },
  cardMeta: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  supportsBlock: { marginBottom: spacing.lg },
  supportsTitle: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  supportsRow: { paddingVertical: spacing.xs },
  supportThumb: { width: 88 },
  ctaBlock: { gap: spacing.md, paddingBottom: spacing.xl },
  secondaryRow: { flexDirection: 'row', gap: spacing.sm },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm + 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    minHeight: 48,
  },
  secondaryTxt: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  homeLink: { alignItems: 'center', paddingVertical: spacing.sm },
  homeLinkTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
    textDecorationLine: 'underline',
  },
}));
