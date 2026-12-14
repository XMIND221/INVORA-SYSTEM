import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import {
  BUTTON_PALETTES,
  BUTTON_PALETTE_IDS,
  setButtonPalette,
  useButtonPaletteId,
} from '@/lib/invora-button-palettes';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useTheme } from '@/hooks/useTheme';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

/*
 * Plus de choix clair / sombre : chaque espace a son thème propre.
 * Cet écran explique simplement lequel est actif.
 */
const THEMES = [
  {
    id: 'organisateur' as const,
    title: 'Espace organisateur',
    hint: 'Thème clair « Pierre & Améthyste », doux pour les yeux.',
  },
  {
    id: 'visiteur' as const,
    title: 'Espace visiteur',
    hint: 'Thème sombre « Nuit améthyste », immersif.',
  },
];

export function CompteAppearanceWorkspace() {
  useTheme();
  const { experience } = useInvoraExperience();
  const paletteId = useButtonPaletteId();

  return (
    <View style={styles.body}>
      <SectionEyebrow mono>Affichage</SectionEyebrow>
      <Text style={styles.lead}>
        INVORA adapte son apparence à l’espace où vous êtes. Rien à régler : le thème change quand vous passez d’un espace à l’autre.
      </Text>
      <View style={styles.list}>
        {THEMES.map((opt) => {
          const active = experience === opt.id;
          return (
            <View key={opt.id} style={[styles.row, active && styles.rowActive]}>
              <View style={[styles.radio, active && styles.radioActive]}>
                {active ? <View style={styles.radioDot} /> : null}
              </View>
              <View style={styles.copy}>
                <Text style={[styles.title, active && styles.titleActive]}>{opt.title}</Text>
                <Text style={styles.hint}>{active ? `${opt.hint} Actif maintenant.` : opt.hint}</Text>
              </View>
            </View>
          );
        })}
      </View>

      {experience === 'organisateur' ? (
        <>
          <SectionEyebrow mono>Couleur des boutons</SectionEyebrow>
          <Text style={styles.lead}>
            Choisissez la couleur de vos boutons dans l’espace organisateur : pastille de mode, icônes et bouton Profil.
          </Text>
          <View style={styles.list}>
            {BUTTON_PALETTE_IDS.map((id) => {
              const p = BUTTON_PALETTES[id];
              const active = paletteId === id;
              return (
                <PressableClean
                  key={id}
                  style={[styles.row, active && styles.rowActive]}
                  onPress={() => setButtonPalette(id)}
                  pressedOpacity={0.9}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={p.label}
                >
                  <View style={[styles.radio, active && styles.radioActive]}>
                    {active ? <View style={styles.radioDot} /> : null}
                  </View>
                  <View style={styles.swatch}>
                    <View style={[styles.swatchPill, { backgroundColor: p.modeOn }]}>
                      <Text style={[styles.swatchPillText, { color: p.modeOnText }]}>Aa</Text>
                    </View>
                    <View style={[styles.swatchTile, { backgroundColor: p.iconTile, borderColor: p.iconTileBorder }]}>
                      <View style={[styles.swatchDot, { backgroundColor: p.icon }]} />
                    </View>
                  </View>
                  <Text style={[styles.title, styles.paletteTitle, active && styles.titleActive]} numberOfLines={1}>
                    {p.label}
                  </Text>
                </PressableClean>
              );
            })}
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  list: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: colors.accent,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  titleActive: {
    color: colors.accentText,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
  paletteTitle: { flex: 1, minWidth: 0, fontSize: 15 },
  /** Aperçu sur fond encre, comme la carte d'identité du Compte. */
  swatch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 5,
    borderRadius: 12,
    backgroundColor: colors.surfaceInverse,
  },
  swatchPill: {
    width: 40,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchPillText: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  swatchTile: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: { width: 8, height: 8, borderRadius: 4 },
}));
