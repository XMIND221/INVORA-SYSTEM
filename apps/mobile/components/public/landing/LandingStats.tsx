import { StyleSheet, Text, View } from 'react-native';

import { FadeInView } from '@/components/public/landing/FadeInView';

import { LANDING_CAPABILITIES } from '@/lib/public-landing';

import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';



export function LandingStats() {
  useTheme();

  return (

    <View style={styles.wrap}>

      <FadeInView>

        <Text style={styles.sectionLabel}>Ce que fait INVORA</Text>

        <Text style={styles.sectionTitle}>Une plateforme{'\n'}événementielle complète.</Text>

      </FadeInView>



      <View style={styles.grid}>

        {LANDING_CAPABILITIES.map((cap, i) => (

          <FadeInView key={cap.id} delay={150 + i * 120} style={styles.cell}>

            <Text style={styles.capLabel}>{cap.label}</Text>

            <Text style={styles.capDesc}>{cap.description}</Text>

          </FadeInView>

        ))}

      </View>



      <FadeInView delay={700}>

        <Text style={styles.footnote}>

          Née en Afrique, pensée pour le monde — INVORA accompagne organisateurs et invités

          de Dakar à Lagos, de Nairobi au Cap.

        </Text>

      </FadeInView>

    </View>

  );

}



const styles = createThemedStyles(() => ({

  wrap: {

    paddingHorizontal: spacing.lg,

    paddingTop: spacing.xl * 2,

    paddingBottom: spacing.xl * 3,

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

  grid: {

    flexDirection: 'row',

    flexWrap: 'wrap',

    gap: spacing.md,

  },

  cell: {

    width: '47%',

    flexGrow: 1,

    paddingVertical: spacing.lg,

    paddingHorizontal: spacing.md,

    backgroundColor: colors.card,

    borderWidth: 1,

    borderColor: colors.glassBorder,

    borderRadius: 16,

  },

  capLabel: {

    fontFamily: fonts.serif,

    fontSize: 22,

    color: colors.foreground,

    marginBottom: spacing.xs,

  },

  capDesc: {

    fontFamily: fonts.sans,

    fontSize: 12,

    lineHeight: 17,

    color: colors.mutedForeground,

  },

  footnote: {

    marginTop: spacing.xl,

    fontFamily: fonts.sans,

    fontSize: 14,

    lineHeight: 22,

    color: colors.mutedForeground,

    maxWidth: 320,

  },

}));


