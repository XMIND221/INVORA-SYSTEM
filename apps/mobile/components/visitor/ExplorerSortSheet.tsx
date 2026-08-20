import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import {
  EXPLORER_UI_SORT_OPTIONS,
  type ExplorerUiSort,
} from '@/lib/explorer-advanced-filters';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  value: ExplorerUiSort;
  onClose: () => void;
  onApply: (sort: ExplorerUiSort) => void;
  gpsReady: boolean;
  onRequestGps: () => void;
};

export function ExplorerSortSheet({
  visible,
  value,
  onClose,
  onApply,
  gpsReady,
  onRequestGps,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const { height: screenH } = useWindowDimensions();
  const sheetH = Math.min(Math.round(screenH * 0.55), 420);
  const [draft, setDraft] = useState<ExplorerUiSort>(value);
  const backdrop = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(sheetH)).current;

  useEffect(() => {
    if (visible) {
      setDraft(value);
      Animated.parallel([
        Animated.timing(backdrop, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(slide, {
          toValue: 0,
          damping: 22,
          stiffness: 220,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }
    Animated.parallel([
      Animated.timing(backdrop, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(slide, { toValue: sheetH, duration: 200, useNativeDriver: true }),
    ]).start();
  }, [visible, value, backdrop, slide, sheetH]);

  function pick(id: ExplorerUiSort) {
    if (id === 'nearest' && !gpsReady) {
      onRequestGps();
    }
    setDraft(id);
  }

  function handleCancel() {
    setDraft(value);
    onClose();
  }

  function handleApply() {
    onApply(draft);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleCancel}>
      <View style={styles.root}>
        <Animated.View
          style={[
            styles.backdrop,
            { opacity: backdrop.interpolate({ inputRange: [0, 1], outputRange: [0, 0.55] }) },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleCancel}
            accessibilityRole="button"
            accessibilityLabel="Fermer le tri"
          />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheet,
            {
              maxHeight: sheetH,
              paddingBottom: Math.max(insets.bottom, spacing.md),
              transform: [{ translateY: slide }],
            },
          ]}
        >
          <View style={styles.handle} />
          <Text style={styles.title}>Trier</Text>
          <View style={styles.list}>
            {EXPLORER_UI_SORT_OPTIONS.map((opt) => {
              const active = draft === opt.id;
              return (
                <PressableClean
                  key={opt.id}
                  style={[styles.row, active && styles.rowActive]}
                  onPress={() => pick(opt.id)}
                  pressedOpacity={0.9}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={opt.label}
                >
                  <Text style={[styles.rowTxt, active && styles.rowTxtActive]}>{opt.label}</Text>
                </PressableClean>
              );
            })}
          </View>
          {draft === 'nearest' && !gpsReady ? (
            <Text style={styles.hint}>
              Localisation requise pour « Plus proche ». Sans GPS, le tri reste sur la récence.
            </Text>
          ) : null}
          <View style={styles.footer}>
            <CtaButton label="Annuler" variant="ghost" onPress={handleCancel} style={styles.btn} />
            <CtaButton label="Appliquer" variant="braise" onPress={handleApply} style={styles.btn} />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: '#000' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  list: { gap: spacing.xs },
  row: {
    minHeight: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  rowActive: {
    borderColor: colors.gold,
    backgroundColor: `${colors.gold}22`,
  },
  rowTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.textSecondary,
  },
  rowTxtActive: { color: colors.goldSoft },
  hint: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  footer: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  btn: { flex: 1 },
}));
