import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motionForPreset } from '@/design/motion-system';
import { hapticError, hapticSuccess } from '@/lib/haptics';
import { formatDenialLabel } from '@/lib/scanner-display';
import { formatZoneAccessList } from '@/services/universal-pass.service';
import type { ScannerValidationDisplay } from '@invora-types/scanner';
import { colors, fonts, spacing, typeScale,
  createThemedStyles,
} from '@/constants/theme';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

export type ScanFlashState = 'idle' | 'success' | 'denied' | 'offline';

function formatTime() {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

function verdictCopy(
  state: ScanFlashState,
  result: ScannerValidationDisplay | null,
): { title: string; markLabel: string; reason: string } {
  if (state === 'offline' || result?.denialReason === 'offline_queued') {
    return {
      title: 'EN ATTENTE',
      markLabel: 'Scan en file d’attente',
      reason: result?.denialMessage?.trim() || 'Scan en file — validation serveur en attente.',
    };
  }
  if (state === 'success') {
    if (result?.passKind === 'team') {
      return {
        title: 'ÉQUIPE',
        markLabel: result.accessTypeLabel || 'Membre terrain',
        reason: result.holderName
          ? `${result.holderName} — poste reconnu`
          : 'Membre terrain reconnu',
      };
    }
    const n = result?.partySize ?? 0;
    if (n > 1) {
      return {
        title: 'VALIDÉ',
        markLabel: `${n} personnes`,
        reason: `${n} personnes — un seul scan`,
      };
    }
    return {
      title: 'VALIDÉ',
      markLabel: 'Accès accepté',
      reason: 'Accès autorisé',
    };
  }

  const status = result?.displayStatus;
  if (status === 'USED') {
    return {
      title: 'DÉJÀ UTILISÉ',
      markLabel: 'Billet déjà utilisé',
      reason: formatDenialLabel(status, result?.denialReason, result?.denialMessage),
    };
  }
  if (status === 'UNKNOWN') {
    const detail =
      result?.denialMessage?.trim() ||
      result?.accessTypeLabel?.trim() ||
      formatDenialLabel('UNKNOWN', result?.denialReason, result?.denialMessage);
    return {
      title: 'ERREUR',
      markLabel: 'Erreur de validation',
      reason: detail || 'Impossible de valider ce billet',
    };
  }

  const denial = result
    ? formatDenialLabel(result.displayStatus, result.denialReason, result.denialMessage)
    : 'Refusé';
  return {
    title: 'REFUSÉ',
    markLabel: 'Accès refusé',
    reason: denial,
  };
}

/**
 * Verdict plein écran — palette scanner dédiée (pas Braise / Lagune).
 * Logique / haptique / données métier inchangées ; présentation + a11y + reduced motion.
 */
export function ScannerFullScreenResult({
  state,
  result,
  onDismiss,
}: {
  state: ScanFlashState;
  result: ScannerValidationDisplay | null;
  onDismiss: () => void;
}) {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.94)).current;
  const iconScale = useRef(new Animated.Value(0.6)).current;
  const [reduceMotion, setReduceMotion] = useState(false);
  const visible = state !== 'idle';
  const motion = motionForPreset('scanner-pulse');

  const isSuccess = state === 'success';
  const isOffline = state === 'offline';
  const bg = isOffline
    ? colors.bgSecondary
    : isSuccess
      ? colors.scannerValidBg
      : colors.scannerDeniedBg;
  const ink = isOffline
    ? colors.warning
    : isSuccess
      ? colors.scannerValidInk
      : colors.scannerDeniedInk;

  const copy = verdictCopy(state, result);
  const name =
    result?.holderName ||
    (result ? [result.firstName, result.lastName].filter(Boolean).join(' ').trim() : '');
  const typeLabel = result?.passTypeLabel || result?.accessTypeLabel;
  const zonesLabel = result?.zoneAccess?.length
    ? formatZoneAccessList(result.zoneAccess)
    : null;

  const a11ySummary = [
    copy.markLabel,
    copy.title,
    name,
    typeLabel,
    isSuccess && zonesLabel ? `Accès ${zonesLabel}` : null,
    isSuccess &&
    result?.maxEntries != null &&
    result.maxEntries > 1 &&
    result.entryCount != null
      ? `Entrée ${result.entryCount} sur ${result.maxEntries}`
      : null,
    !isSuccess ? copy.reason : null,
  ]
    .filter(Boolean)
    .join('. ');

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((v) => {
      if (mounted) setReduceMotion(v);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      scale.setValue(0.94);
      iconScale.setValue(0.6);
      return;
    }

    if (state === 'success') {
      hapticSuccess();
    } else if (state === 'denied') {
      hapticError();
    }

    const holdMs = reduceMotion ? 900 : 1400;
    const fadeIn = reduceMotion ? 90 : motion.duration;

    if (reduceMotion) {
      opacity.setValue(1);
      scale.setValue(1);
      iconScale.setValue(1);
      const t = setTimeout(() => onDismiss(), holdMs);
      return () => clearTimeout(t);
    }

    iconScale.setValue(0.6);
    const anim = Animated.parallel([
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: fadeIn, useNativeDriver: true }),
        Animated.delay(holdMs),
        Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      ]),
      Animated.spring(scale, {
        toValue: 1,
        damping: motion.spring.damping,
        stiffness: motion.spring.stiffness,
        useNativeDriver: true,
      }),
      Animated.spring(iconScale, {
        toValue: 1,
        damping: 14,
        stiffness: 280,
        useNativeDriver: true,
      }),
    ]);
    anim.start(({ finished }) => {
      if (finished) onDismiss();
    });
    return () => anim.stop();
  }, [visible, opacity, scale, iconScale, onDismiss, state, motion, reduceMotion]);

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Pressable
        style={styles.fillPress}
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Fermer le résultat du scan"
        accessibilityHint="Touchez pour revenir au scanner"
      >
        <Animated.View
          style={[
            styles.fill,
            {
              backgroundColor: bg,
              opacity,
              paddingTop: insets.top + spacing.md,
              paddingBottom: insets.bottom + spacing.md,
              transform: [{ scale }],
            },
          ]}
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          accessibilityLabel={a11ySummary}
          importantForAccessibility="yes"
        >
          <View style={styles.markRow} accessible={false}>
            <Animated.View style={{ transform: [{ scale: iconScale }] }}>
              <InvoraIcon
                name={isSuccess ? 'checkmark-circle' : isOffline ? 'cloud-offline' : 'close-circle'}
                size={72}
                color={ink}
              />
            </Animated.View>
            <Text style={[styles.markGlyph, { color: ink }]} accessible={false}>
              {isSuccess ? '✓' : isOffline ? '…' : '✕'}
            </Text>
          </View>

          <Text style={[styles.title, { color: ink }]}>{copy.title}</Text>
          {name ? <Text style={[styles.name, { color: ink }]}>{name}</Text> : null}
          {typeLabel && !(state === 'denied' && result?.displayStatus === 'UNKNOWN') ? (
            <Text style={[styles.type, { color: ink }]}>{typeLabel}</Text>
          ) : null}
          {isSuccess && zonesLabel ? (
            <Text style={[styles.zones, { color: ink }]}>Accès : {zonesLabel}</Text>
          ) : null}
          {isSuccess && result?.partySize != null && result.partySize > 1 ? (
            <Text style={[styles.zones, { color: ink }]}>{result.partySize} personnes</Text>
          ) : isSuccess &&
            result?.maxEntries != null &&
            result.maxEntries > 1 &&
            result.entryCount != null ? (
            <Text style={[styles.zones, { color: ink }]}>
              Entrée {result.entryCount}/{result.maxEntries}
            </Text>
          ) : null}
          {!isSuccess ? <Text style={[styles.reason, { color: ink }]}>{copy.reason}</Text> : null}
          {isSuccess ? <Text style={[styles.reason, { color: ink }]}>{copy.reason}</Text> : null}
          <Text style={[styles.time, { color: ink }]}>{formatTime()}</Text>
          <Text style={[styles.dismissHint, { color: ink }]}>Toucher pour continuer</Text>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  fillPress: { flex: 1 },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  markRow: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  markGlyph: {
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 32,
    marginTop: -4,
  },
  title: {
    marginTop: spacing.md,
    ...(typeScale.verdict as object),
    fontFamily: fonts.display,
    textAlign: 'center',
  },
  name: {
    marginTop: spacing.md,
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    textAlign: 'center',
    opacity: 0.95,
  },
  type: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 16,
    opacity: 0.9,
    textAlign: 'center',
  },
  zones: {
    marginTop: spacing.sm,
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    opacity: 0.88,
  },
  reason: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    opacity: 0.95,
    maxWidth: 340,
  },
  time: {
    marginTop: spacing.lg,
    fontFamily: fonts.mono,
    fontSize: 14,
    opacity: 0.75,
  },
  dismissHint: {
    marginTop: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 13,
    opacity: 0.7,
  },
}));
