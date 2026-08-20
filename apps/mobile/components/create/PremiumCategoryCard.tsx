import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { CategoryExperience } from '@/lib/category-experience';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  category: CategoryExperience;
  selected: boolean;
  onPress: () => void;
};

/** Ligne pleine largeur — titres lisibles, sans coupure */
export function PremiumCategoryCard({ category, selected, onPress }: Props) {
  useTheme();
  return (
    <PressableClean
      style={[styles.card, selected && styles.selected]}
      onPress={onPress}
      pressedOpacity={0.94}
    >
      <Image source={{ uri: category.image }} style={styles.thumb} resizeMode="cover" />
      <LinearGradient
        colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.55)']}
        style={styles.thumbOverlay}
      />
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {category.label}
        </Text>
        <Text style={styles.desc} numberOfLines={2}>
          {category.description}
        </Text>
      </View>
      {selected ? <View style={styles.dot} /> : null}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 84,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
    marginBottom: spacing.sm,
  },
  selected: { borderColor: colors.foreground, borderWidth: 2 },
  thumb: { width: 84, height: '100%' },
  thumbOverlay: {
    ...StyleSheet.absoluteFillObject,
    width: 84,
  },
  body: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    minWidth: 0,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  desc: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.mutedForeground,
  },
  dot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.foreground,
  },
}));
