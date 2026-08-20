import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import { IMMEDIATE_ACCESS } from '@/lib/public-landing';
import { trackPublicAction } from '@/services/public-analytics.service';
import type { PublicActionId } from '@/lib/public-entry';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function ImmediateAccess() {
  useTheme();
  const router = useRouter();

  function onPress(id: PublicActionId, href: string) {
    void trackPublicAction(id);
    router.push(href as never);
  }

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={['rgba(18,18,18,0)', 'rgba(18,18,18,0.6)', 'rgba(18,18,18,0.95)']}
        style={styles.bgFade}
      />
      <FadeInView>
        <Text style={styles.sectionLabel}>Accès immédiat</Text>
        <Text style={styles.sectionTitle}>Entrez{'\n'}sans attendre.</Text>
        <Text style={styles.sectionSub}>
          Invitation, billet ou scanner — aucun compte requis pour commencer.
        </Text>
      </FadeInView>

      <View style={styles.grid}>
        {IMMEDIATE_ACCESS.map((item, i) => {
          const card = (
            <PressableClean
              style={styles.cardInner}
              onPress={() => onPress(item.id, item.href)}
              pressedOpacity={0.92}
            >
              <View style={styles.iconWrap}>
                <InvoraIcon name={item.icon} size={22} color={colors.foreground} />
              </View>
              <View style={styles.cardText}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardSub}>{item.subtitle}</Text>
              </View>
              <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
            </PressableClean>
          );

          return (
            <FadeInView key={item.id} delay={80 + i * 70} style={styles.cardOuter}>
              {Platform.OS === 'ios' ? (
                <BlurView intensity={22} tint="dark" style={styles.cardBlur}>
                  {card}
                </BlurView>
              ) : (
                <View style={styles.cardAndroid}>{card}</View>
              )}
            </FadeInView>
          );
        })}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl * 2,
    paddingBottom: spacing.xl,
    position: 'relative',
  },
  bgFade: {
    position: 'absolute',
    top: -80,
    left: 0,
    right: 0,
    height: 120,
  },
  sectionLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    fontFamily: fonts.serif,
    fontSize: 34,
    lineHeight: 40,
    color: colors.foreground,
  },
  sectionSub: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedForeground,
    maxWidth: 300,
  },
  grid: { gap: spacing.sm },
  cardOuter: { borderRadius: radius.lg + 2, overflow: 'hidden' },
  cardBlur: {
    borderRadius: radius.lg + 2,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    overflow: 'hidden',
  },
  cardAndroid: {
    borderRadius: radius.lg + 2,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    overflow: 'hidden',
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md + 2,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: { flex: 1, minWidth: 0 },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  cardSub: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
}));
