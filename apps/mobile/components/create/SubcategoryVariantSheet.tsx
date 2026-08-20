import { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { SubcategorySignatureThumb } from '@/components/create/SubcategorySignatureThumb';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  family: SubcategoryFamily | null;
  universe: MotherCardUniverse;
  universeAccent: string;
  selectedLabel?: string | null;
  onClose: () => void;
  onSelect: (variant: SubcategoryVariant) => void;
};

function VariantRow({
  variant,
  universe,
  universeAccent,
  active,
  delay,
  onPress,
}: {
  variant: SubcategoryVariant;
  universe: MotherCardUniverse;
  universeAccent: string;
  active: boolean;
  delay: number;
  onPress: () => void;
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(18)).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 320,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        delay,
        damping: 16,
        stiffness: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  function pressIn() {
    Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, damping: 18 }).start();
  }

  function pressOut() {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, damping: 14 }).start();
  }

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }, { scale }] }}>
      <PressableClean
        style={[styles.row, active && { borderColor: universeAccent, backgroundColor: colors.card }]}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        pressedOpacity={1}
      >
        <SubcategorySignatureThumb
          slug={variant.slug}
          label={variant.label}
          universe={universe}
          coverUri={variant.image}
          selected={active}
          accent={universeAccent}
        />
        <View style={styles.rowCopy}>
          <Text style={[styles.rowTitle, active && { color: colors.foreground }]}>{variant.label}</Text>
          <Text style={styles.rowDesc} numberOfLines={2}>
            {variant.description}
          </Text>
          <Text style={[styles.rowMeta, { color: universeAccent }]}>Mother Card Signature</Text>
        </View>
        <View style={styles.rowAction}>
          {active ? (
            <InvoraIcon name="checkmark-circle" size={22} color={universeAccent} />
          ) : (
            <InvoraIcon name="chevron-forward" size={18} color={colors.mutedForeground} />
          )}
        </View>
      </PressableClean>
    </Animated.View>
  );
}

export function SubcategoryVariantSheet({
  visible,
  family,
  universe,
  universeAccent,
  selectedLabel,
  onClose,
  onSelect,
}: Props) {
  useTheme();
  const { height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetH = Math.round(screenH * 0.92);

  if (!family) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { height: sheetH }]}>
          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>
          <View style={styles.hero}>
            <Image source={{ uri: family.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <LinearGradient
              colors={['rgba(0,0,0,0.2)', 'rgba(0,0,0,0.55)', colors.background]}
              locations={[0, 0.55, 1]}
              style={StyleSheet.absoluteFill}
            />
            <PressableClean style={styles.closeBtn} onPress={onClose}>
              <InvoraIcon name="close" size={20} color={colors.foreground} />
            </PressableClean>
            <View style={styles.heroCopy}>
              <Text style={styles.heroEyebrow}>Choisir votre univers</Text>
              <Text style={styles.heroTitle}>{family.label}</Text>
              <Text style={styles.heroHint}>
                {family.variants.length} sous-catégories · chacune avec sa Mother Card Signature
              </Text>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: spacing.xl + insets.bottom },
            ]}
            showsVerticalScrollIndicator={false}
          >
            {family.variants.map((variant, index) => {
              const active =
                selectedLabel != null
                  ? selectedLabel === variant.label
                  : false;
              return (
                <VariantRow
                  key={variant.id}
                  variant={variant}
                  universe={universe}
                  universeAccent={universeAccent}
                  active={active}
                  delay={index * 55}
                  onPress={() => {
                    hapticSelection();
                    onSelect(variant);
                  }}
                />
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.62)',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    overflow: 'hidden',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  handleWrap: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: 2,
    backgroundColor: colors.background,
    zIndex: 3,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
  },
  hero: {
    height: 200,
    justifyContent: 'flex-end',
  },
  closeBtn: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  heroCopy: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  heroEyebrow: {
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.62)',
  },
  heroTitle: {
    marginTop: 6,
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 36,
    color: '#FFFFFF',
  },
  heroHint: {
    marginTop: 8,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.78)',
    maxWidth: 320,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    padding: spacing.md,
  },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  rowDesc: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
  },
  rowMeta: {
    marginTop: 8,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  rowAction: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
}));
