import { useRouter } from 'expo-router';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type AppHeaderVariant = 'hub' | 'stack' | 'wizard' | 'modal';

type StepInfo = {
  current: number;
  total: number;
  label?: string;
};

type Props = {
  variant: AppHeaderVariant;
  title: string;
  eyebrow?: string;
  subtitle?: string;
  step?: StepInfo;
  eventId?: string;
  onBack?: () => void;
  onClose?: () => void;
  rightAction?: ReactNode;
};

export function AppHeader({
  variant,
  title,
  eyebrow,
  subtitle,
  step,
  eventId,
  onBack,
  onClose,
  rightAction,
}: Props) {
  useTheme();
  const router = useRouter();

  function handleBack() {
    hapticSelection();
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
    }
  }

  function handleHub() {
    hapticSelection();
    if (eventId) {
      router.push(`/(tabs)/evenements/${eventId}` as never);
    }
  }

  function handleClose() {
    hapticSelection();
    if (onClose) {
      onClose();
      return;
    }
    router.back();
  }

  const showBack = variant === 'hub' || variant === 'stack' || variant === 'wizard';
  const showClose = variant === 'wizard' || variant === 'modal';
  const showHubLink = variant === 'hub' && !!eventId;

  return (
    <View style={styles.wrap}>
      <View style={styles.navRow}>
        {showBack ? (
          <PressableClean style={styles.iconBtn} onPress={handleBack} pressedOpacity={0.85}>
            <InvoraIcon name="chevron-back" size={20} color={colors.foreground} />
          </PressableClean>
        ) : (
          <View style={styles.iconSpacer} />
        )}

        {showHubLink ? (
          <PressableClean style={styles.hubLink} onPress={handleHub}>
            <InvoraIcon name="grid" size={14} color={colors.mutedForeground} />
            <Text style={styles.hubLinkTxt}>Hub</Text>
          </PressableClean>
        ) : (
          <View style={styles.flex} />
        )}

        {rightAction ?? null}

        {showClose ? (
          <PressableClean style={styles.iconBtn} onPress={handleClose} pressedOpacity={0.85}>
            <InvoraIcon name="close" size={20} color={colors.foreground} />
          </PressableClean>
        ) : (
          !rightAction ? <View style={styles.iconSpacer} /> : null
        )}
      </View>

      {step ? (
        <Text style={styles.stepLine}>
          Étape {step.current}/{step.total}
          {step.label ? ` · ${step.label}` : ''}
        </Text>
      ) : null}

      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={styles.subtitle} numberOfLines={2}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    marginBottom: spacing.md,
    gap: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(157,136,230,0.22)',
    paddingBottom: spacing.sm,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  flex: { flex: 1 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  iconSpacer: { width: 40, height: 40 },
  hubLink: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
  },
  hubLinkTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  stepLine: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  eyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.gold,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: 0.15,
    color: colors.foreground,
  },
  subtitle: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
  },
}));
