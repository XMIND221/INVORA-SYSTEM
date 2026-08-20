import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import { FLOW_STEPS } from '@/lib/public-landing';
import { trackPublicAction } from '@/services/public-analytics.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PremiumHowItWorks() {
  useTheme();
  const router = useRouter();

  return (
    <View style={styles.wrap}>
      <FadeInView>
        <Text style={styles.sectionLabel}>Le flux</Text>
        <Text style={styles.sectionTitle}>Simple.{'\n'}Fluide.{'\n'}Maîtrisé.</Text>
      </FadeInView>

      <View style={styles.flow}>
        {FLOW_STEPS.map((step, i) => (
          <FadeInView key={step.id} delay={100 + i * 90}>
            <View style={styles.stepRow}>
              <View style={styles.iconCircle}>
                <InvoraIcon name={step.icon} size={20} color={colors.foreground} />
              </View>
              <Text style={styles.stepLabel}>{step.label}</Text>
            </View>
            {i < FLOW_STEPS.length - 1 ? (
              <View style={styles.connector}>
                <View style={styles.connectorLine} />
              </View>
            ) : null}
          </FadeInView>
        ))}
      </View>

      <FadeInView delay={600}>
        <PressableClean
          style={styles.createCta}
          onPress={() => {
            void trackPublicAction('create');
            router.push('/auth/enter?intent=create' as never);
          }}
          pressedOpacity={0.9}
        >
          <Text style={styles.createLabel}>Créer votre première expérience</Text>
          <InvoraIcon name="arrow-forward" size={18} color={colors.background} />
        </PressableClean>
      </FadeInView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl * 2,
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
    marginBottom: spacing.xl,
  },
  flow: { alignItems: 'flex-start' },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.foreground,
    letterSpacing: -0.2,
  },
  connector: {
    marginLeft: 23,
    height: 28,
    justifyContent: 'center',
  },
  connectorLine: {
    width: 1,
    height: '100%',
    backgroundColor: colors.glassBorder,
  },
  createCta: {
    marginTop: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.foreground,
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.lg,
  },
  createLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.background,
  },
}));
