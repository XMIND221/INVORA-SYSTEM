import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { hapticLight } from '@/lib/haptics';
import { registerToastHandler, type FeedbackTone, type ToastPayload } from '@/lib/feedback';
import { colors, fonts, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const TONE_META: Record<
  FeedbackTone,
  { icon: InvoraIconName; accent: string; iconColor: string }
> = {
  success: {
    icon: 'checkmark-circle',
    accent: colors.success,
    iconColor: colors.success,
  },
  error: {
    icon: 'close-circle',
    accent: colors.error,
    iconColor: colors.error,
  },
  info: {
    icon: 'information-circle',
    accent: colors.info,
    iconColor: colors.info,
  },
  warning: {
    icon: 'alert-circle',
    accent: colors.warning,
    iconColor: colors.warning,
  },
};

type ToastContextValue = {
  showToast: (payload: ToastPayload) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast requires ToastProvider');
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-12)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -8, duration: 180, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) setToast(null);
    });
  }, [opacity, translateY]);

  const showToast = useCallback(
    (payload: ToastPayload) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      hapticLight();
      setToast(payload);
      opacity.setValue(0);
      translateY.setValue(-12);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, damping: 20, stiffness: 260, useNativeDriver: true }),
      ]).start();
      timerRef.current = setTimeout(dismiss, payload.durationMs ?? 4000);
    },
    [dismiss, opacity, translateY],
  );

  useEffect(() => {
    registerToastHandler(showToast);
    return () => registerToastHandler(null);
  }, [showToast]);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const meta = toast ? TONE_META[toast.tone] : null;

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && meta ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.host,
            {
              top: insets.top + spacing.sm,
              opacity,
              transform: [{ translateY }],
            },
          ]}
        >
          <View style={[styles.toast, shadows.e3]}>
            <View style={[styles.accentBar, { backgroundColor: meta.accent }]} />
            <InvoraIcon name={meta.icon} size={18} color={meta.iconColor} />
            <Text style={styles.message} numberOfLines={2}>
              {toast.message}
            </Text>
          </View>
        </Animated.View>
      ) : null}
    </ToastContext.Provider>
  );
}

const styles = createThemedStyles(() => ({
  host: {
    position: 'absolute',
    left: spacing.screenGutter,
    right: spacing.screenGutter,
    zIndex: 9999,
    elevation: 12,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radius.packageMd,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    overflow: 'hidden',
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 3,
  },
  message: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textPrimary,
  },
}));
