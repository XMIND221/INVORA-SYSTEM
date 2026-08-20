import { LinearGradient } from 'expo-linear-gradient';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { ACCENT_GOLD, UNIVERSE_CARDS } from '@/lib/public-landing';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function UniverseGallery() {
  useTheme();
  return (
    <View style={styles.wrap}>
      <FadeInView>
        <Text style={styles.sectionLabel}>Univers</Text>
        <Text style={styles.sectionTitle}>L'Afrique{'\n'}premium.</Text>
        <Text style={styles.sectionSub}>
          De Dakar à Le Cap — des expériences modernes, élégantes et internationales.
        </Text>
      </FadeInView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        decelerationRate="fast"
        snapToInterval={296}
      >
        {UNIVERSE_CARDS.map((card, i) => (
          <FadeInView key={card.id} delay={120 + i * 80} style={styles.cardWrap}>
            <View style={styles.card}>
              <Image source={{ uri: card.image }} style={styles.image} resizeMode="cover" />
              <LinearGradient
                colors={['transparent', 'rgba(8,8,8,0.35)', 'rgba(8,8,8,0.88)']}
                style={styles.gradient}
              />
              <View style={styles.cardBody}>
                <Text style={styles.cardOrigin}>{card.origin}</Text>
                <Text style={styles.cardTitle}>{card.title}</Text>
                <Text style={styles.cardDesc}>{card.description}</Text>
              </View>
            </View>
          </FadeInView>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    paddingTop: spacing.xl * 2,
    paddingBottom: spacing.xl,
  },
  sectionLabel: {
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    paddingHorizontal: spacing.lg,
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    color: colors.foreground,
  },
  sectionSub: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedForeground,
    maxWidth: 320,
  },
  scroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  cardWrap: { width: 280 },
  card: {
    height: 380,
    borderRadius: radius.lg + 4,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  image: { ...StyleSheet.absoluteFillObject },
  gradient: { ...StyleSheet.absoluteFillObject },
  cardBody: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.lg,
  },
  cardOrigin: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: ACCENT_GOLD,
    marginBottom: spacing.xs,
  },
  cardTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    color: colors.foreground,
    letterSpacing: -0.2,
  },
  cardDesc: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(245,245,245,0.82)',
  },
}));
