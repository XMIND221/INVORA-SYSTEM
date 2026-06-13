import { useEffect, useRef } from 'react';
import { Animated, Modal, StyleSheet, Text, Vibration } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { motionForPreset } from '@/design/motion-system';
import { formatDenialLabel } from '@/lib/scanner-display';
import { formatZoneAccessList } from '@/services/universal-pass.service';
import type { ScannerValidationDisplay } from '@invora-types/scanner';
import { fonts, spacing } from '@/constants/theme';

export type ScanFlashState = 'idle' | 'success' | 'denied' | 'offline';

function formatTime() {
  return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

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
  const visible = state !== 'idle';
  const motion = motionForPreset('scanner-pulse');

  const isSuccess = state === 'success';
  const bg = state === 'offline' ? '#B45309' : isSuccess ? '#16A34A' : '#DC2626';
  const title = state === 'offline' ? 'Hors ligne' : isSuccess ? 'VALIDÉ' : 'REFUSÉ';

  const name = result?.holderName
    || (result ? [result.firstName, result.lastName].filter(Boolean).join(' ').trim() : '');

  const typeLabel = result?.passTypeLabel || result?.accessTypeLabel;

  const zonesLabel = result?.zoneAccess?.length
    ? formatZoneAccessList(result.zoneAccess)
    : null;

  const denialLabel = result
    ? formatDenialLabel(result.displayStatus, result.denialReason, result.denialMessage)
    : '';

  useEffect(() => {
    if (!visible) {
      opacity.setValue(0);
      scale.setValue(0.94);
      return;
    }

    if (state === 'success') {
      Vibration.vibrate(80);
    } else if (state === 'denied') {
      Vibration.vibrate([0, 120, 80, 120]);
    }

    Animated.parallel([
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: motion.duration, useNativeDriver: true }),
        Animated.delay(1400),
        Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]),
      Animated.spring(scale, {
        toValue: 1,
        damping: motion.spring.damping,
        stiffness: motion.spring.stiffness,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) onDismiss();
    });
  }, [visible, opacity, scale, onDismiss, state, motion]);

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: bg,
            opacity,
            paddingTop: insets.top,
            transform: [{ scale }],
          },
        ]}
      >
        <Text style={styles.title}>{title}</Text>
        {name ? <Text style={styles.name}>{name}</Text> : null}
        {typeLabel ? <Text style={styles.type}>{typeLabel}</Text> : null}
        {isSuccess && zonesLabel ? (
          <Text style={styles.zones}>Accès : {zonesLabel}</Text>
        ) : null}
        {state === 'denied' && denialLabel ? (
          <Text style={styles.reason}>{denialLabel}</Text>
        ) : null}
        {state === 'offline' ? (
          <Text style={styles.reason}>Scan en file — sync automatique</Text>
        ) : null}
        {isSuccess ? (
          <Text style={styles.reason}>Accès autorisé</Text>
        ) : null}
        <Text style={styles.time}>{formatTime()}</Text>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 36,
    letterSpacing: 4,
    color: '#fff',
  },
  name: {
    marginTop: spacing.md,
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    color: '#fff',
    textAlign: 'center',
  },
  type: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  zones: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: 'rgba(255,255,255,0.88)',
    textAlign: 'center',
    lineHeight: 20,
  },
  reason: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: 'rgba(255,255,255,0.92)',
    textAlign: 'center',
  },
  time: {
    marginTop: spacing.lg,
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
  },
});
