import { Image, StyleSheet, Text, View } from 'react-native';
import type { ExperienceUniverse } from '@/types/experience-create';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  title: string;
  categoryLabel?: string;
  universe?: ExperienceUniverse;
  coverUri?: string | null;
};

export function StudioContextStrip({ title, categoryLabel, universe, coverUri }: Props) {
  const displayTitle = title.trim() || categoryLabel || 'Votre événement';
  const universeLabel = universe === 'vendre' ? 'Billetterie' : 'Liste d\'invités';

  return (
    <View style={styles.strip}>
      {coverUri ? (
        <Image source={{ uri: coverUri }} style={styles.thumb} />
      ) : (
        <View style={styles.thumbPlaceholder}>
          <Text style={styles.thumbLetter}>{displayTitle.charAt(0).toUpperCase()}</Text>
        </View>
      )}
      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1}>{displayTitle}</Text>
        {categoryLabel ? (
          <Text style={styles.category} numberOfLines={1}>{categoryLabel}</Text>
        ) : null}
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeTxt}>{universeLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginBottom: spacing.md,
  },
  thumb: { width: 40, height: 40, borderRadius: radius.sm },
  thumbPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbLetter: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  meta: { flex: 1 },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  category: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.muted,
  },
  badgeTxt: { fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 0.6, color: colors.mutedForeground },
});
