import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { CreateCategoryVariantButton } from '@/components/create/CreateCategoryVariantButton';
import { createFamilyTheme } from '@/lib/create-family-theme';
import type { SubcategoryFamily, SubcategoryVariant } from '@/lib/event-subcategory-families';
import { spacing } from '@/constants/theme';

type Props = {
  family: SubcategoryFamily;
  variants: SubcategoryVariant[];
  selectedSlug?: string | null;
  selectedLabel?: string | null;
  onSelect: (variant: SubcategoryVariant) => void;
  /** Grille égale (2–3 colonnes) pour tout afficher sans scroll. */
  compact?: boolean;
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

function chunkRows<T>(items: T[], cols: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += cols) {
    rows.push(items.slice(i, i + cols));
  }
  return rows;
}

export function CreateCategoryVariantList({
  family,
  variants,
  selectedSlug,
  selectedLabel,
  onSelect,
  compact = false,
}: Props) {
  const theme = createFamilyTheme(family.id);
  const columns = variants.length > 6 ? 3 : 2;
  const rows = useMemo(
    () => (compact ? chunkRows(variants, columns) : []),
    [compact, columns, variants],
  );

  if (compact) {
    return (
      <View style={styles.grid}>
        {rows.map((row, rowIdx) => (
          <View key={`vr-${rowIdx}`} style={styles.gridRow}>
            {row.map((variant, colIdx) => {
              const index = rowIdx * columns + colIdx;
              return (
                <CreateCategoryVariantButton
                  key={variant.id}
                  variant={variant}
                  familyId={family.id}
                  theme={theme}
                  index={index}
                  compact
                  active={isVariantSelected(variant, selectedSlug, selectedLabel)}
                  onPress={() => onSelect(variant)}
                />
              );
            })}
            {row.length < columns
              ? Array.from({ length: columns - row.length }).map((_, i) => (
                  <View key={`sp-${i}`} style={styles.gridSpacer} />
                ))
              : null}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {variants.map((variant, index) => (
        <CreateCategoryVariantButton
          key={variant.id}
          variant={variant}
          familyId={family.id}
          theme={theme}
          index={index}
          active={isVariantSelected(variant, selectedSlug, selectedLabel)}
          onPress={() => onSelect(variant)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  grid: { flex: 1, gap: 6, minHeight: 0 },
  gridRow: { flex: 1, flexDirection: 'row', gap: 6, minHeight: 0 },
  gridSpacer: { flex: 1 },
});
