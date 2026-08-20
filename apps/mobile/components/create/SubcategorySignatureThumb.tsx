import { StyleSheet, Text, View } from 'react-native';
import { EssenceOfficialCard } from '@/components/essence-card/EssenceOfficialCard';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const THUMB_WIDTH = 76;

type Props = {
  slug: CreativeCategorySlug;
  label: string;
  universe: MotherCardUniverse;
  coverUri: string;
  selected?: boolean;
  accent?: string;
};

/** Miniature Mother Card officielle — 1 identité Essence par sous-catégorie. */
export function SubcategorySignatureThumb({
  slug,
  label,
  universe,
  coverUri,
  selected,
  accent = colors.gold,
}: Props) {
  useTheme();
  const height = THUMB_WIDTH * 1.42;

  return (
    <View style={[styles.wrap, selected && { borderColor: accent, borderWidth: 2 }]}>
      <View style={[styles.clip, { width: THUMB_WIDTH, height }]}>
        {coverUri ? (
          <EssenceOfficialCard
            title={label}
            coverUri={coverUri}
            categorySlug={slug}
            universe={universe}
            width={THUMB_WIDTH}
            height={height}
            animated={false}
          />
        ) : (
          <View style={styles.fallback}>
            <Text style={styles.fallbackTxt}>MC</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  clip: {
    overflow: 'hidden',
    borderRadius: radius.md,
    backgroundColor: '#0a0a0a',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#141414',
  },
  fallbackTxt: {
    fontFamily: fonts.serif,
    fontSize: 14,
    color: colors.gold,
  },
}));
