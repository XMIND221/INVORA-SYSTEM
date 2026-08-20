import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CreateCategoryVariantList } from '@/components/create/CreateCategoryVariantList';
import { prefetchFamilyCoverModules } from '@/components/create/ZipCoverThumb';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { createFamilyTheme } from '@/lib/create-family-theme';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import { coverModuleForLabel } from '@/lib/mother-cards/cover-module';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  family: SubcategoryFamily | null;
  selectedSlug?: string | null;
  selectedLabel?: string | null;
  onClose: () => void;
  onSelect: (variant: SubcategoryVariant) => void;
};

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
  const { height: screenH } = useWindowDimensions();
  /** Sheet assez haute pour une grille 2–3 cols sans scroll (max 9 types). */
  const sheetH = Math.min(Math.round(screenH * 0.78), 620);

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const backdrop = useRef(new Animated.Value(0)).current;
  const slide = useRef(new Animated.Value(sheetH)).current;

  useEffect(() => {
    if (visible && family) {
      prefetchFamilyCoverModules(
        family.variants.map((v) => coverModuleForLabel(v.label)),
      );
    }
  }, [visible, family]);

  useEffect(() => {
    if (visible && family) {
      setQuery('');
      setSearchOpen(false);
      Animated.parallel([
        Animated.timing(backdrop, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(slide, {
          toValue: 0,
          damping: 22,
          stiffness: 220,
          mass: 0.9,
          useNativeDriver: true,
        }),
      ]).start();
      return;
    }

    Animated.parallel([
      Animated.timing(backdrop, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(slide, {
        toValue: sheetH,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, family, backdrop, slide, sheetH]);

  const filteredVariants = useMemo(() => {
    if (!family) return [];
    const q = query.trim().toLowerCase();
    if (!q) return family.variants;
    return family.variants.filter(
      (v) => v.label.toLowerCase().includes(q) || v.description.toLowerCase().includes(q),
    );
  }, [family, query]);

  if (!family) return null;

  const theme = createFamilyTheme(family.id);
  const showSearchToggle = family.variants.length > 6;

  function handleSelect(variant: SubcategoryVariant) {
    hapticLight();
    onSelect(variant);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity: backdrop.interpolate({
                inputRange: [0, 1],
                outputRange: [0, 1],
              }),
            },
          ]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              height: sheetH + insets.bottom,
              paddingBottom: Math.max(insets.bottom, spacing.sm),
              transform: [{ translateY: slide }],
              borderTopColor: theme.accent,
            },
          ]}
        >
          <View style={styles.handleWrap}>
            <View style={[styles.handle, { backgroundColor: theme.accent }]} />
          </View>

          <View style={styles.header}>
            <View style={[styles.accentDot, { backgroundColor: theme.accent }]} />
            <View style={styles.headerCopy}>
              <Text style={styles.title} numberOfLines={1}>
                {family.label}
              </Text>
              <Text style={styles.hint} numberOfLines={2}>
                {family.hint?.trim() ||
                  family.variants.map((v) => v.label).join(' · ')}
              </Text>
            </View>
            {showSearchToggle ? (
              <PressableClean
                style={styles.iconBtn}
                onPress={() => {
                  setSearchOpen((v) => !v);
                  if (searchOpen) setQuery('');
                }}
                pressedOpacity={0.85}
              >
                <InvoraIcon
                  name={searchOpen ? 'close' : 'search'}
                  size={16}
                  color={colors.mutedForeground}
                />
              </PressableClean>
            ) : null}
            <PressableClean
              style={[styles.iconBtn, { borderColor: `${theme.accent}44` }]}
              onPress={onClose}
              pressedOpacity={0.85}
            >
              <InvoraIcon name="close" size={16} color={colors.foreground} />
            </PressableClean>
          </View>

          {searchOpen ? (
            <View style={styles.searchBar}>
              <InvoraIcon name="search" size={15} color={colors.mutedForeground} />
              <TextInput
                style={styles.searchInput}
                value={query}
                onChangeText={setQuery}
                placeholder="Filtrer…"
                placeholderTextColor={colors.mutedForeground}
                autoCorrect={false}
                autoFocus
              />
            </View>
          ) : null}

          <View style={styles.body}>
            {filteredVariants.length === 0 ? (
              <Text style={styles.empty}>Aucun type pour « {query.trim()} »</Text>
            ) : (
              <CreateCategoryVariantList
                family={family}
                variants={filteredVariants}
                selectedSlug={selectedSlug}
                selectedLabel={selectedLabel}
                onSelect={handleSelect}
                compact
              />
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderTopWidth: 1.5,
    overflow: 'hidden',
  },
  handleWrap: { alignItems: 'center', paddingTop: spacing.sm, paddingBottom: 2 },
  handle: {
    width: 36,
    height: 3,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    flexShrink: 0,
  },
  accentDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  headerCopy: { flex: 1, minWidth: 0, gap: 1 },
  title: {
    fontFamily: fonts.serif,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: '#FFF8EE',
    textShadowColor: 'rgba(255, 228, 180, 0.4)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  hint: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.15,
    color: colors.mutedForeground,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 36,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    flexShrink: 0,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.foreground },
  body: {
    flex: 1,
    minHeight: 0,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
}));
