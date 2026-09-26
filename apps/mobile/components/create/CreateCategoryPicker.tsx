import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CreateCategoryFamilyButton } from '@/components/create/CreateCategoryFamilyButton';
import { CreateCategoryFamilySheet } from '@/components/create/CreateCategoryFamilySheet';
import { CreateCategoryVariantList } from '@/components/create/CreateCategoryVariantList';
import { prefetchFamilyCoverModules } from '@/components/create/ZipCoverThumb';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { createFamilyTheme } from '@/lib/create-family-theme';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import { coverModulesForFamily } from '@/lib/mother-cards/cover-module';
import { FAMILY_HERO_COVER_MODULE } from '@/lib/mother-cards/family-hero-covers';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  families: SubcategoryFamily[];
  selectedSlug?: string | null;
  selectedLabel?: string | null;
  onSelect: (variant: SubcategoryVariant) => void;
};

function isVariantSelected(
  variant: SubcategoryVariant,
  selectedSlug?: string | null,
  selectedLabel?: string | null,
): boolean {
  if (selectedLabel) return selectedLabel === variant.label;
  if (selectedSlug) return selectedSlug === variant.slug;
  return false;
}

function familyHasSelection(
  family: SubcategoryFamily,
  selectedSlug?: string | null,
  selectedLabel?: string | null,
): boolean {
  return family.variants.some((v) => isVariantSelected(v, selectedSlug, selectedLabel));
}

function selectedVariantInFamily(
  family: SubcategoryFamily,
  selectedSlug?: string | null,
  selectedLabel?: string | null,
): SubcategoryVariant | undefined {
  return family.variants.find((v) => isVariantSelected(v, selectedSlug, selectedLabel));
}

type SearchGroup = {
  family: SubcategoryFamily;
  variants: SubcategoryVariant[];
};

/** Découpe en lignes de 2 pour la grille pleine hauteur. */
function chunkPairs<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

export function CreateCategoryPicker({
  families,
  selectedSlug,
  selectedLabel,
  onSelect,
}: Props) {
  useTheme();
  const [sheetFamily, setSheetFamily] = useState<SubcategoryFamily | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const heroes = Object.values(FAMILY_HERO_COVER_MODULE);
    prefetchFamilyCoverModules(heroes);
    // Variantes : après peinture UI uniquement + limitées (pas tout le catalogue d’un coup)
    const t = setTimeout(() => {
      prefetchFamilyCoverModules(families.flatMap((family) => coverModulesForFamily(family)));
    }, 800);
    return () => clearTimeout(t);
  }, [families]);

  const searchGroups = useMemo((): SearchGroup[] => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return families
      .map((family) => ({
        family,
        variants: family.variants.filter(
          (v) => v.label.toLowerCase().includes(q) || v.description.toLowerCase().includes(q),
        ),
      }))
      .filter((g) => g.variants.length > 0);
  }, [families, query]);

  const isSearching = query.trim().length > 0;
  const familyRows = useMemo(() => chunkPairs(families), [families]);

  function openFamily(family: SubcategoryFamily) {
    hapticLight();
    setSheetFamily(family);
    setSheetOpen(true);
  }

  function closeSheet() {
    setSheetOpen(false);
    setSheetFamily(null);
  }

  return (
    <>
      <View style={styles.wrap}>
        <View style={styles.toolbar}>
          <Text style={styles.toolbarHint}>Types d’événements</Text>
          <PressableClean
            onPress={() => {
              setSearchOpen((v) => !v);
              if (searchOpen) setQuery('');
            }}
            hitSlop={8}
            pressedOpacity={0.85}
            style={styles.searchToggle}
          >
            <InvoraIon
              name={searchOpen ? 'close' : 'search'}
              size={15}
              color={colors.mutedForeground}
            />
          </PressableClean>
        </View>

        {searchOpen ? (
          <View style={styles.searchBar}>
            <InvoraIon name="search" size={16} color={colors.mutedForeground} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Mariage, Mawlid…"
              placeholderTextColor={colors.mutedForeground}
              autoCorrect={false}
              autoFocus
            />
          </View>
        ) : null}

        {isSearching ? (
          searchGroups.length === 0 ? (
            <Text style={styles.empty}>Aucun type pour « {query.trim()} »</Text>
          ) : (
            <View style={styles.searchResults}>
              {searchGroups.map(({ family, variants }) => {
                const theme = createFamilyTheme(family.id);
                return (
                  <View key={family.id} style={styles.searchSection}>
                    <Text style={[styles.searchSectionTitle, { color: theme.accent }]}>
                      {family.label}
                    </Text>
                    <CreateCategoryVariantList
                      family={family}
                      variants={variants}
                      selectedSlug={selectedSlug}
                      selectedLabel={selectedLabel}
                      onSelect={(variant) => {
                        hapticLight();
                        onSelect(variant);
                      }}
                    />
                  </View>
                );
              })}
            </View>
          )
        ) : (
          <View style={styles.grid}>
            {familyRows.map((row, rowIdx) => (
              <View key={`row-${rowIdx}`} style={styles.gridRow}>
                {row.map((family, colIdx) => {
                  const selected = selectedVariantInFamily(family, selectedSlug, selectedLabel);
                  const index = rowIdx * 2 + colIdx;
                  return (
                    <CreateCategoryFamilyButton
                      key={family.id}
                      family={family}
                      compact
                      index={index}
                      selectedLabel={selected?.label ?? null}
                      hasSelection={familyHasSelection(family, selectedSlug, selectedLabel)}
                      onPress={() => openFamily(family)}
                    />
                  );
                })}
                {row.length === 1 ? <View style={styles.gridSpacer} /> : null}
              </View>
            ))}
          </View>
        )}
      </View>

      <CreateCategoryFamilySheet
        visible={sheetOpen}
        family={sheetFamily}
        selectedSlug={selectedSlug}
        selectedLabel={selectedLabel}
        onClose={closeSheet}
        onSelect={onSelect}
      />
    </>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { flex: 1, gap: 6, minHeight: 0 },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  toolbarHint: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  searchToggle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 36,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
    flexShrink: 0,
  },
  searchInput: { flex: 1, fontSize: 14, color: colors.foreground },
  grid: { flex: 1, gap: 6, minHeight: 0 },
  gridRow: { flex: 1, flexDirection: 'row', gap: 6, minHeight: 0 },
  gridSpacer: { flex: 1 },
  searchResults: { gap: spacing.md, flex: 1 },
  searchSection: { gap: spacing.sm },
  searchSectionTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    paddingHorizontal: 2,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
}));
