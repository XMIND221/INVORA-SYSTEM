import { useRef } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import type { SubcategoryFamily } from '@/lib/event-subcategory-families';
import { colors, fonts, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { InvoraIcon } from '@/components/ux/InvoraIcon';

type Props = {
  family: SubcategoryFamily;
  selected: boolean;
  universeAccent: string;
  index: number;
  onPress: () => void;
};

export function SubcategoryFamilyCard({
  family,
  selected,
  universeAccent,
  index,
  onPress,
}: Props) {
  useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const count = family.variants.length;

  function onPressIn() {
    Animated.spring(scale, {
      toValue: 0.98,
      useNativeDriver: true,
      damping: 18,
      stiffness: 320,
    }).start();
  }

  function onPressOut() {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      damping: 14,
      stiffness: 280,
    }).start();
  }

  return (
    <PressableClean
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      pressedOpacity={1}
    >
      <Animated.View
        style={[
          styles.card,
          selected && { borderColor: universeAccent },
          { transform: [{ scale }] },
        ]}
      >
        <Image source={{ uri: family.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <LinearGradient
          colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.35)', 'rgba(0,0,0,0.88)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.depthLine} />
        <View style={styles.topRow}>
          <View style={[styles.indexPill, { borderColor: `${universeAccent}55` }]}>
            <Text style={[styles.indexTxt, { color: universeAccent }]}>
              {String(index + 1).padStart(2, '0')}
            </Text>
          </View>
          {selected ? (
            <View style={[styles.check, { backgroundColor: universeAccent }]}>
              <InvoraIcon name="checkmark" size={14} color={colors.primaryForeground} />
            </View>
          ) : (
            <View style={styles.explore}>
              <Text style={styles.exploreTxt}>Explorer</Text>
              <InvoraIcon name="arrow-forward" size={14} color="#FFFFFF" />
            </View>
          )}
        </View>
        <BlurView intensity={28} tint="dark" style={styles.footerBlur}>
          <View style={styles.footer}>
            <Text style={styles.eyebrow}>Univers</Text>
            <Text style={styles.title}>{family.label}</Text>
            <Text style={styles.hint} numberOfLines={2}>
              {count} expérience{count > 1 ? 's' : ''} · Mother Card Signature
            </Text>
          </View>
        </BlurView>
      </Animated.View>
    </PressableClean>
  );
}

const CARD_HEIGHT = 228;

const styles = createThemedStyles(() => ({
  card: {
    height: CARD_HEIGHT,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  depthLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  indexPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  indexTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
  },
  explore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  exploreTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: '#FFFFFF',
    letterSpacing: 0.4,
  },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBlur: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.55)',
  },
  title: {
    marginTop: 4,
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 30,
    color: '#FFFFFF',
  },
  hint: {
    marginTop: 6,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: 'rgba(255,255,255,0.72)',
  },
}));

export const SUBCATEGORY_FAMILY_CARD_HEIGHT = CARD_HEIGHT;
