import { useEffect, useRef, useState } from 'react';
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
  type LayoutChangeEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { LogoGlint, useBreath } from '@/components/ux/LogoGlint';
import { PackCoverPhoto } from '@/components/create/PackCoverPhoto';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import { coverAssetForLabel } from '@/lib/mother-cards/cover-module';
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';
import { createFamilyCover } from '@/lib/create-family-covers';
import { createVariantCover } from '@/lib/create-variant-covers';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import { hapticLight } from '@/lib/haptics';
import { fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  family: SubcategoryFamily | null;
  selectedSlug?: string | null;
  selectedLabel?: string | null;
  onClose: () => void;
  onSelect: (variant: SubcategoryVariant) => void;
};

const INK = '#100B18';
const LAVANDE = '#B9A6F7';
const GAP = 10;
const HEADER_H = 118;

function isSelected(v: SubcategoryVariant, slug?: string | null, label?: string | null): boolean {
  if (label) return label === v.label;
  if (slug) return slug === v.slug;
  return false;
}

/**
 * Choix du type d'événement dans un univers : feuille sombre immersive, couverture de l'univers en fond,
 * grille de couvertures (3 colonnes au-delà de 4 types) pensée pour tenir sans défilement.
 */
export function CreateCategoryFamilySheet({
  visible,
  family,
  selectedSlug,
  selectedLabel,
  onClose,
  onSelect,
}: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const [gridW, setGridW] = useState(Math.min(screenW, 520) - spacing.lg * 2);

  const count = family?.variants.length ?? 0;
  const cols = count > 4 ? 3 : 2;
  const tile = Math.floor((gridW - GAP * (cols - 1)) / cols);
  const rows = Math.ceil(count / cols);
  const gridH = rows * tile + (rows - 1) * GAP;
  const maxH = Math.round(screenH * 0.9);
  const sheetH = Math.min(HEADER_H + gridH + spacing.lg + Math.max(insets.bottom, spacing.md), maxH);
  const needsScroll = HEADER_H + gridH + spacing.lg + Math.max(insets.bottom, spacing.md) > maxH;

  const backdrop = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(800)).current;
  const reveal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && family) {
      slide.setValue(sheetH);
      reveal.setValue(0);
      Animated.parallel([
        Animated.timing(backdrop, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(slide, { toValue: 0, damping: 22, stiffness: 220, mass: 0.9, useNativeDriver: true }),
        Animated.timing(reveal, { toValue: 1, duration: 520, delay: 120, useNativeDriver: true }),
      ]).start();
      return;
    }
    Animated.parallel([
      Animated.timing(backdrop, { toValue: 0, duration: 180, useNativeDriver: true }),
      Animated.timing(slide, { toValue: sheetH, duration: 220, useNativeDriver: true }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, family]);

  if (!family) return null;

  const familyCover = createFamilyCover(family.id);

  function handleSelect(variant: SubcategoryVariant) {
    hapticLight();
    onSelect(variant);
    onClose();
  }

  function onGridLayout(e: LayoutChangeEvent) {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - gridW) > 1) setGridW(w);
  }

  const grid = (
    <View style={styles.grid} onLayout={onGridLayout}>
      {family.variants.map((v, i) => {
        // Apparition en cascade : chaque tuile arrive un peu après la précédente.
        const start = Math.min(0.6, i * 0.07);
        const appear = reveal.interpolate({
          inputRange: [0, start, Math.min(1, start + 0.4), 1],
          outputRange: [0, 0, 1, 1],
        });
        return (
          <Animated.View
            key={v.id}
            style={{
              width: tile,
              height: tile,
              opacity: appear,
              transform: [{ scale: appear.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
            }}
          >
            <VariantTile
              variant={v}
              size={tile}
              selected={isSelected(v, selectedSlug, selectedLabel)}
              onPress={() => handleSelect(v)}
            />
          </Animated.View>
        );
      })}
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: backdrop }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              height: sheetH,
              paddingBottom: Math.max(insets.bottom, spacing.md),
              transform: [{ translateY: slide }],
            },
          ]}
        >
          {/* Fond : couverture de l'univers floutée, puis encre */}
          {familyCover ? (
            <Image source={familyCover.cover} style={styles.headerBg} blurRadius={28} resizeMode="cover" />
          ) : null}
          <LinearGradient
            colors={['rgba(16,11,24,0.35)', 'rgba(16,11,24,0.85)', INK]}
            locations={[0, 0.55, 1]}
            style={styles.headerFade}
            pointerEvents="none"
          />
          <CardBrandWatermark intensity={0.6} />

          <View style={styles.handleWrap}>
            <View style={styles.handle} />
          </View>

          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={styles.kicker} numberOfLines={1}>
                {family.label.toUpperCase()} · {count} TYPE{count > 1 ? 'S' : ''}
              </Text>
              <Text style={styles.title}>Quel événement ?</Text>
            </View>
            <PressableClean style={styles.closeBtn} onPress={onClose} pressedOpacity={0.85} accessibilityLabel="Fermer">
              <InvoraIcon name="close" size={16} color="#FFFFFF" />
            </PressableClean>
          </View>

          {needsScroll ? (
            <ScrollView style={styles.body} contentContainerStyle={{ paddingBottom: spacing.md }} showsVerticalScrollIndicator={false}>
              {grid}
            </ScrollView>
          ) : (
            <View style={styles.body}>{grid}</View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

function VariantTile({
  variant,
  size,
  selected,
  onPress,
}: {
  variant: SubcategoryVariant;
  size: number;
  selected: boolean;
  onPress: () => void;
}) {
  const cover = createVariantCover(variant.id);
  const press = useRef(new Animated.Value(1)).current;
  const breath = useBreath(Boolean(cover), 3200);
  // Décalage par tuile pour que les reflets ne passent pas tous en même temps.
  const glintDelay = (variant.id.length * 370) % 2400;
  const to = (v: number) =>
    Animated.spring(press, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 6 }).start();

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => to(0.94)}
      onPressOut={() => to(1)}
      accessibilityRole="button"
      accessibilityLabel={variant.label}
      accessibilityState={{ selected }}
      style={{ flex: 1 }}
    >
      <Animated.View style={[styles.tile, selected && styles.tileOn, { transform: [{ scale: press }] }]}>
        {cover ? (
          <>
            <Image source={cover} style={{ width: size, height: size }} resizeMode="cover" />
            {/* Même bouton symbole que les couvertures d'univers, en version douce et réduite */}
            <Animated.View style={[styles.badgeWrap, { transform: [{ scale: breath }] }]} pointerEvents="none">
              <LinearGradient
                colors={['rgba(255,255,255,0.4)', 'rgba(185,166,247,0.25)', 'rgba(255,255,255,0.08)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.badgeBorder}
              >
                <View style={styles.badgeCore}>
                  <LogoGlint size={26} delay={glintDelay} period={4200} />
                  <Image source={INVORA_BRAND.symbole} style={styles.badgeLogo} resizeMode="contain" />
                </View>
              </LinearGradient>
            </Animated.View>
          </>
        ) : (
          <>
            <PackCoverPhoto
              assetModule={officialMotherCardByLabel(variant.label)?.assetModule ?? coverAssetForLabel(variant.label)}
              fallbackUri={variant.image}
            />
            <LinearGradient
              colors={['rgba(10,7,16,0.05)', 'rgba(10,7,16,0.85)']}
              locations={[0.35, 1]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <Text style={styles.tileLabel} numberOfLines={2}>
              {variant.label}
            </Text>
          </>
        )}
        {selected ? (
          <View style={styles.check}>
            <InvoraIcon name="checkmark" size={12} color={INK} />
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: INK,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(185,166,247,0.35)',
    overflow: 'hidden',
  },
  headerBg: { position: 'absolute', top: 0, left: 0, right: 0, height: 240, opacity: 0.9 },
  headerFade: { position: 'absolute', top: 0, left: 0, right: 0, height: 240 },
  handleWrap: { alignItems: 'center', paddingTop: 10, paddingBottom: 4 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)' },
  header: {
    height: HEADER_H - 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
  },
  headerCopy: { flex: 1, minWidth: 0, gap: 4 },
  kicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.8, color: LAVANDE },
  title: { fontFamily: fonts.displaySemiBold, fontSize: 28, lineHeight: 32, letterSpacing: -0.4, color: '#FFFFFF' },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  body: { flex: 1, minHeight: 0, paddingHorizontal: spacing.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
  tile: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: '#1C1528',
  },
  tileOn: { borderWidth: 2, borderColor: LAVANDE },
  tileLabel: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    fontFamily: fonts.displaySemiBold,
    fontSize: 13,
    lineHeight: 16,
    color: '#FFFFFF',
    textAlign: 'center',
  },
  badgeWrap: { position: 'absolute', left: 0, right: 0, bottom: 6, alignItems: 'center' },
  badgeBorder: { width: 28, height: 28, borderRadius: 14, padding: 1 },
  badgeCore: {
    flex: 1,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(18,13,28,0.72)',
    overflow: 'hidden',
  },
  badgeLogo: { width: 15, height: 15, opacity: 0.9 },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: LAVANDE,
  },
}));
