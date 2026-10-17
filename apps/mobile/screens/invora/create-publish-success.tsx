import { useRouter, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Text, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { MobileShell } from '@/components/invora/MobileShell';
import { MotionEnter } from '@/components/ux/MotionEnter';
import { AnimatedCheck } from '@/components/ux/publish-success/AnimatedCheck';
import { PublishPassage } from '@/components/ux/publish-success/PublishPassage';
import { PublishProgress } from '@/components/ux/publish-success/PublishProgress';
import { PUBLISH_SUCCESS_COLORS, PUBLISH_SUCCESS_TOP } from '@/design/motion-system';
import { hapticSuccess } from '@/lib/haptics';
import { colors, fonts, radius, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function CreatePublishSuccessScreen() {
  useTheme();
  const router = useRouter();
  const { eventId, universe } = useLocalSearchParams<{ eventId?: string; universe?: string }>();
  const id = String(eventId ?? '');
  const isInviter = universe !== 'vendre';
  const P = PUBLISH_SUCCESS_TOP;
  const onCross = useCallback(() => hapticSuccess(), []);

  return (
    <MobileShell bg={isInviter ? 'inviter' : 'vendre'} scroll={false}>
      <View style={styles.successStage}>
        <View style={styles.successStack}>
          <PublishPassage onCross={onCross} />
          <MotionEnter fromY={P.steps.badge.fromY} delay={P.steps.badge.delay} spring={P.spring}>
            <View style={styles.publishedBadge}>
              <AnimatedCheck size={13} color={PUBLISH_SUCCESS_COLORS.ink} />
              <Text style={styles.publishedText}>Publié</Text>
            </View>
          </MotionEnter>
          <MotionEnter fromY={P.steps.title.fromY} delay={P.steps.title.delay} spring={P.spring} style={styles.successTitleEnter}>
            <Text style={styles.successTitle}>Vos invitations sont prêtes. Elles restent privées.</Text>
          </MotionEnter>
          <View style={styles.successProgress}>
            <PublishProgress />
          </View>
        </View>
        <View style={styles.successActions}>
          <MotionEnter fromY={P.steps.pilot.fromY} delay={P.steps.pilot.delay} spring={P.spring} style={styles.successCta}>
            <CtaButton
              label="Piloter mon événement"
              variant="primary"
              style={styles.successCta}
              onPress={() => router.replace(`/(tabs)/evenements/${id}` as never)}
            />
          </MotionEnter>
        </View>
      </View>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  successStage: {
    flex: 1,
    paddingHorizontal: 20,
  },
  successStack: {
    alignItems: 'center',
    paddingTop: 12,
    gap: 18,
  },
  successTitleEnter: { width: '100%', alignItems: 'center' },
  successProgress: { width: '100%', maxWidth: 320 },
  successCta: { width: '100%' },
  publishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: PUBLISH_SUCCESS_COLORS.gold,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  publishedText: {
    fontSize: 10,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: PUBLISH_SUCCESS_COLORS.ink,
    fontFamily: fonts.sansSemiBold,
  },
  successTitle: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    letterSpacing: -0.5,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  successActions: {
    width: '100%',
    paddingTop: 24,
    gap: 12,
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: 40,
  },
}));
