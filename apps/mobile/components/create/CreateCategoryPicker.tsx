import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CreateCategoryFamilySheet } from '@/components/create/CreateCategoryFamilySheet';
import { CreateCategoryVariantList } from '@/components/create/CreateCategoryVariantList';
import { RideauCategoryTile } from '@/components/create/RideauCategoryTile';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { createFamilyTheme } from '@/lib/create-family-theme';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import { rideauCoverSource, rideauGridRows } from '@/lib/mother-cards/rideau-covers';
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
    const rows = rideauGridRows(families.map((f) => f.id));
    const jobs: { id: string; layout: 'wide' | 'tile' }[] = [];
    for (const row of rows) {
      if (row.kind === 'wide') jobs.push({ id: row.familyId, layout: 'wide' });
      else {
        for (const id of row.familyIds) jobs.push({ id, layout: 'tile' });
      }
    }
    let i = 0;
    let tick: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      tick = setInterval(() => {
        const job = jobs[i];
        i += 1;
        if (!job) {
          if (tick) clearInterval(tick);
          return;
        }
        rideauCoverSource(job.id, job.layout);
      }, 50);
    }, 120);
    return () => {
      clearTimeout(start);
      if (tick) clearInterval(tick);
    };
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
  const byId = useMemo(() => new Map(families.map((f) => [f.id, f])), [families]);
  const gridRows = useMemo(() => rideauGridRows(families.map((f) => f.id)), [families]);
  const catalogHint = useMemo(() => {
    const types = families.reduce((n, f) => n + f.variants.length, 0);
    return `${families.length} UNIVERS · ${types} TYPES D’ÉVÉNEMENTS`;
  }, [families]);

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
          <Text style={styles.toolbarHint}>{catalogHint}</Text>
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
          <ScrollView
            style={styles.gridScroll}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
          >
            {gridRows.map((row, rowIdx) => {
              if (row.kind === 'wide') {
                const family = byId.get(row.familyId);
                if (!family) return null;
                const selected = selectedVariantInFamily(family, selectedSlug, selectedLabel);
                return (
                  <RideauCategoryTile
                    key={family.id}
                    family={family}
                    layout="wide"
                    index={row.index}
                    selectedLabel={selected?.label ?? null}
                    hasSelection={familyHasSelection(family, selectedSlug, selectedLabel)}
                    onPress={() => openFamily(family)}
                  />
                );
              }
              return (
                <View key={`row-${rowIdx}`} style={styles.gridRow}>
                  {row.familyIds.map((id, col) => {
                    const family = byId.get(id);
                    if (!family) return null;
                    const selected = selectedVariantInFamily(family, selectedSlug, selectedLabel);
                    return (
                      <RideauCategoryTile
                        key={family.id}
                        family={family}
                        layout="tile"
                        index={row.indices[col]}
                        selectedLabel={selected?.label ?? null}
                        hasSelection={familyHasSelection(family, selectedSlug, selectedLabel)}
                        onPress={() => openFamily(family)}
                      />
                    );
                  })}
                </View>
              );
            })}
          </ScrollView>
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
  wrap: { flex: 1, gap: 8, minHeight: 0, paddingHorizontal: 12 },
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
  gridScroll: { flex: 1, minHeight: 0 },
  grid: { gap: 10, paddingBottom: 24 },
  gridRow: { flexDirection: 'row', gap: 10 },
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
