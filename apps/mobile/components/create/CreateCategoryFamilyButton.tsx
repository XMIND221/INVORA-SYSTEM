import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { ZipCoverCarousel } from '@/components/create/ZipCoverCarousel';
import { ZipCoverThumb } from '@/components/create/ZipCoverThumb';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { createFamilyTheme } from '@/lib/create-family-theme';
import type { SubcategoryFamily } from '@/lib/event-subcategory-families';
import { familyHeroCoverModule } from '@/lib/mother-cards/family-hero-covers';
import {
  coverModuleForLabel,
  coverModulesForFamily,
} from '@/lib/mother-cards/cover-module';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  family: SubcategoryFamily;
  selectedLabel?: string | null;
  hasSelection: boolean;
  onPress: () => void;
  /** Tuile compacte pour grille 2 colonnes (tout visible sans scroll). */
  compact?: boolean;
  /** Index grille — pour déphaser les carrousels. */
  index?: number;
};

function phaseForFamily(familyId: string, index: number): number {
  let hash = 0;
  for (let i = 0; i < familyId.length; i++) {
    hash = (hash * 31 + familyId.charCodeAt(i)) >>> 0;
  }
  return (hash % 900) + index * 220;
}

export function CreateCategoryFamilyButton({
  family,
  selectedLabel,
  hasSelection,
  onPress,
  compact = false,
  index = 0,
}: Props) {
  useTheme();
  const theme = createFamilyTheme(family.id);
  const coverModule =
    coverModuleForLabel(selectedLabel) ??
    familyHeroCoverModule(family.id);

  const carouselModules = useMemo(() => {
    const variants = coverModulesForFamily(family);
    const hero = familyHeroCoverModule(family.id);
    if (hero != null && !variants.includes(hero)) {
      return [hero, ...variants];
    }
    return variants.length > 0 ? variants : hero != null ? [hero] : [];
  }, [family]);

  const subcategories =
    family.hint?.trim() ||
    family.variants.map((v) => v.label).join(' · ');
  const meta = selectedLabel ? `Sélection · ${selectedLabel}` : subcategories;

  if (compact) {
    return (
      <PressableClean onPress={onPress} pressedOpacity={0.94} style={styles.compactPress}>
        <View
          style={[
            styles.compactCard,
            {
              borderColor: hasSelection ? theme.accent : `${theme.accent}55`,
            },
            hasSelection && styles.compactSelected,
          ]}
        >
          <ZipCoverCarousel
            modules={carouselModules}
            accent={theme.accent}
            accentSoft={theme.accentSoft}
            icon={theme.icon}
            fill
            holdMs={4200}
            fadeMs={1800}
            phaseMs={phaseForFamily(family.id, index)}
          />
          <LinearGradient
            colors={['transparent', 'rgba(8,8,12,0.35)', 'rgba(6,6,10,0.88)', 'rgba(4,4,8,0.96)']}
            locations={[0.28, 0.5, 0.78, 1]}
            style={styles.compactVeil}
          />

          <View
            style={[
              styles.compactBadge,
              hasSelection
                ? { backgroundColor: theme.accent }
                : { backgroundColor: 'rgba(0,0,0,0.45)', borderColor: `${theme.accent}88`, borderWidth: 1 },
            ]}
          >
            {hasSelection ? (
              <InvoraIcon name="checkmark" size={12} color="#1A1A1F" variant="filled" />
            ) : (
              <InvoraIcon name="chevron-forward" size={12} color="#FFFFFF" />
            )}
          </View>

          <View style={styles.compactCopy}>
            <Text style={styles.compactLabel} numberOfLines={2}>
              {family.label}
            </Text>
            <Text style={styles.compactMeta} numberOfLines={2}>
              {meta}
            </Text>
          </View>
        </View>
      </PressableClean>
    );
  }

  const hint = selectedLabel
    ? `Sélection · ${selectedLabel}`
    : (family.hint?.trim() || family.variants.map((v) => v.label).join(' · '));

  return (
    <PressableClean onPress={onPress} pressedOpacity={0.94}>
      <LinearGradient
        colors={[...theme.gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.card,
          {
            borderColor: hasSelection ? theme.accent : `${theme.accent}55`,
          },
          hasSelection && styles.cardSelected,
        ]}
      >
        <ZipCoverThumb
          assetModule={coverModule}
          accent={theme.accent}
          accentSoft={theme.accentSoft}
          icon={theme.icon}
        />

        <View style={styles.body}>
          <Text style={styles.label}>{family.label}</Text>
          <Text style={[styles.meta, hasSelection && { color: theme.accent }]} numberOfLines={2}>
            {hint}
          </Text>
        </View>

        <View style={[styles.action, hasSelection && { backgroundColor: `${theme.accent}18` }]}>
          {hasSelection ? (
            <InvoraIcon name="checkmark-circle" size={20} color={theme.accent} variant="filled" />
          ) : (
            <InvoraIcon name="chevron-forward" size={16} color={theme.accent} />
          )}
        </View>
      </LinearGradient>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  cardSelected: {
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  body: { flex: 1, minWidth: 0, gap: 3 },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.foreground,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  action: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactPress: { flex: 1, minWidth: 0, minHeight: 0 },
  compactCard: {
    flex: 1,
    minHeight: 0,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
    backgroundColor: '#121212',
  },
  compactSelected: {
    shadowColor: '#000',
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 4,
  },
  compactVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  compactBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactCopy: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 9,
    gap: 3,
  },
  compactLabel: {
    fontFamily: fonts.serif,
    fontSize: 15,
    lineHeight: 18,
    letterSpacing: -0.2,
    color: '#FFFBF3',
    textShadowColor: 'rgba(255, 236, 200, 0.55)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  compactMeta: {
    fontFamily: fonts.sans,
    fontSize: 9.5,
    lineHeight: 12,
    letterSpacing: 0.15,
    color: 'rgba(210, 214, 224, 0.72)',
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
}));
