import { Dimensions, Modal, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import type { GuidedTourStep } from '@/lib/signup-tutorial';
import type { TourRect } from '@/lib/guided-tour-targets';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SCREEN = Dimensions.get('window');
const PAD = 8;

type OverlayStep = Pick<GuidedTourStep, 'title' | 'body' | 'nextLabel'>;

type Props = {
  visible: boolean;
  step: OverlayStep;
  index: number;
  total: number;
  target: TourRect | null;
  canSkip: boolean;
  onNext: () => void;
  onSkip: () => void;
};

export function GuidedTourOverlay({
  visible,
  step,
  index,
  total,
  target,
  canSkip,
  onNext,
  onSkip,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const last = index >= total - 1;
  const hole = target
    ? {
        left: Math.max(4, target.x - PAD),
        top: Math.max(4, target.y - PAD),
        width: target.width + PAD * 2,
        height: target.height + PAD * 2,
      }
    : null;

  const cardTop = hole
    ? hole.top > SCREEN.height * 0.48
      ? Math.max(insets.top + 12, hole.top - 196)
      : Math.min(hole.top + hole.height + 12, SCREEN.height - insets.bottom - 220)
    : insets.top + 72;

  if (!visible) return null;

  const body = (
    <View
      style={
        Platform.OS === 'web'
          ? [styles.webHost, { position: 'fixed' as unknown as 'absolute' }]
          : styles.root
      }
      pointerEvents="box-none"
    >
      {hole ? (
        <>
          <View style={[styles.scrim, { top: 0, left: 0, right: 0, height: hole.top }]} />
          <View
            style={[
              styles.scrim,
              { top: hole.top, left: 0, width: hole.left, height: hole.height },
            ]}
          />
          <View
            style={[
              styles.scrim,
              {
                top: hole.top,
                left: hole.left + hole.width,
                right: 0,
                height: hole.height,
              },
            ]}
          />
          <View
            style={[
              styles.scrim,
              { top: hole.top + hole.height, left: 0, right: 0, bottom: 0 },
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.hole,
              {
                top: hole.top,
                left: hole.left,
                width: hole.width,
                height: hole.height,
                borderRadius: hole.height < 64 ? 999 : radius.lg,
              },
            ]}
          />
        </>
      ) : (
        <View style={[styles.scrim, StyleSheet.absoluteFillObject]} />
      )}

      <View style={[styles.card, { top: cardTop, marginHorizontal: spacing.lg }]}>
        <View style={styles.cardTop}>
          <Text style={styles.progress}>
            {index + 1} / {total}
          </Text>
          {canSkip ? (
            <PressableClean
              onPress={onSkip}
              style={styles.skip}
              accessibilityRole="button"
              accessibilityLabel="Passer le tutoriel"
            >
              <Text style={styles.skipLabel}>Passer</Text>
            </PressableClean>
          ) : (
            <View style={styles.skip} />
          )}
        </View>
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.body}>{step.body}</Text>
        <CtaButton
          label={step.nextLabel ?? (last ? 'J’ai compris' : 'Suivant')}
          onPress={onNext}
        />
      </View>
    </View>
  );

  if (Platform.OS === 'web') return body;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={canSkip ? onSkip : () => undefined}>
      {body}
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: 'transparent' },
  webHost: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 2147483000,
    backgroundColor: 'transparent',
  },
  scrim: { position: 'absolute', backgroundColor: 'rgba(6,8,11,0.72)' },
  hole: {
    position: 'absolute',
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.accent,
  },
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progress: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accentText,
  },
  skip: { minHeight: 36, justifyContent: 'center', paddingHorizontal: spacing.xs },
  skipLabel: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.accentText },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.foreground,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
}));
