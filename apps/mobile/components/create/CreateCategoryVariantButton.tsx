import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { ZipCoverThumb } from '@/components/create/ZipCoverThumb';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import {
  variantActiveColors,
  variantCardColors,
  type CreateFamilyTheme,
} from '@/lib/create-family-theme';
import type { SubcategoryVariant } from '@/lib/event-subcategory-families';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import { coverModuleForLabel } from '@/lib/mother-cards/cover-module';
import { colors, fonts, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  variant: SubcategoryVariant;
  theme: CreateFamilyTheme;
  index: number;
  active: boolean;
  onPress: () => void;
  /** Tuile grille — visible sans scroll dans la sheet famille. */
  compact?: boolean;
};

/** Ligne / tuile type — vignette = JPG de couverture ZIP (pack officiel). */
export function CreateCategoryVariantButton({
  variant,
  theme,
  index,
  active,
  onPress,
  compact = false,
}: Props) {
  useTheme();
  const card = active ? variantActiveColors(theme) : variantCardColors(theme, index);
  const pack = officialMotherCardByLabel(variant.label);
  const coverModule = coverModuleForLabel(variant.label) ?? pack?.assetModule;

  if (compact) {
    return (
      <PressableClean onPress={onPress} pressedOpacity={0.94} style={styles.compactPress}>
        <View
          style={[
            styles.compactCard,
            { borderColor: active ? theme.accent : `${theme.accent}45` },
            active && styles.compactActive,
          ]}
        >
          <ZipCoverThumb
            assetModule={coverModule}
            accent={theme.accent}
            accentSoft={theme.accentSoft}
            icon={theme.icon}
            fill
          />
          <LinearGradient
            colors={['transparent', 'rgba(8,8,12,0.3)', 'rgba(6,6,10,0.86)', 'rgba(4,4,8,0.96)']}
            locations={[0.32, 0.52, 0.78, 1]}
            style={styles.compactVeil}
          />
          {active ? (
            <View style={[styles.compactCheck, { backgroundColor: theme.accent }]}>
              <InvoraIcon name="checkmark" size={11} color="#1A1A1F" variant="filled" />
            </View>
          ) : null}
          <Text style={[styles.compactLabel, active && { color: theme.accent }]} numberOfLines={2}>
            {variant.label}
          </Text>
        </View>
      </PressableClean>
    );
  }

  return (
    <PressableClean onPress={onPress} pressedOpacity={0.94}>
      <LinearGradient
        colors={[...card.gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.card,
          { borderColor: active ? theme.accent : card.border },
          active && styles.cardActive,
        ]}
      >
        <ZipCoverThumb
          assetModule={coverModule}
          accent={theme.accent}
          accentSoft={theme.accentSoft}
          icon={theme.icon}
          width={56}
          height={78}
          style={active ? { borderColor: theme.accent } : undefined}
        />
        <View style={styles.body}>
          <Text style={[styles.label, active && { color: theme.accent }]} numberOfLines={1}>
            {variant.label}
          </Text>
          {pack ? (
            <>
              <Text style={styles.serial} numberOfLines={1}>
                {pack.serial}
              </Text>
              <Text style={styles.desc} numberOfLines={1}>
                {pack.tagline}
              </Text>
            </>
          ) : (
            <Text style={styles.desc} numberOfLines={2}>
              {variant.description}
            </Text>
          )}
        </View>
        <View style={[styles.action, active && { backgroundColor: `${theme.accent}20` }]}>
          {active ? (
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
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    ...shadows.card,
  },
  cardActive: {
    shadowOpacity: 0.22,
    elevation: 3,
  },
  body: { flex: 1, minWidth: 0, gap: 2 },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    lineHeight: 18,
    color: colors.foreground,
  },
  serial: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  desc: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 15,
    color: colors.mutedForeground,
  },
  action: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactPress: { flex: 1, minWidth: 0, minHeight: 0 },
  compactCard: {
    flex: 1,
    minHeight: 0,
    borderRadius: radius.md,
    borderWidth: 1.5,
    overflow: 'hidden',
    backgroundColor: '#121212',
  },
  compactActive: {
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 3,
  },
  compactVeil: {
    ...StyleSheet.absoluteFillObject,
  },
  compactCheck: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactLabel: {
    position: 'absolute',
    left: 6,
    right: 6,
    bottom: 7,
    fontFamily: fonts.serif,
    fontSize: 12,
    lineHeight: 15,
    letterSpacing: -0.15,
    textAlign: 'center',
    color: '#FFFBF3',
    textShadowColor: 'rgba(255, 236, 200, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
}));
