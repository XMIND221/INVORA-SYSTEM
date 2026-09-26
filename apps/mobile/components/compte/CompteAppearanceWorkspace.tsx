import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useTheme } from '@/hooks/useTheme';
import type { ThemePreference } from '@/lib/theme-scheme';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

const OPTIONS: Array<{ id: ThemePreference; title: string; hint: string }> = [
  {
    id: 'system',
    title: 'Système',
    hint: 'Suivre le mode du téléphone',
  },
  {
    id: 'light',
    title: 'Clair',
    hint: 'Ivoire INVORA, texte encre lisible',
  },
  {
    id: 'dark',
    title: 'Sombre',
    hint: 'Fond nuit, braise INVORA',
  },
];

export function CompteAppearanceWorkspace() {
  const { preference, setPreference } = useTheme();

  return (
    <View style={styles.body}>
      <SectionEyebrow mono>Affichage</SectionEyebrow>
      <Text style={styles.lead}>
        Choisissez le mode clair, le mode sombre, ou laissez INVORA suivre le téléphone.
      </Text>
      <View style={styles.list}>
        {OPTIONS.map((opt) => {
          const active = preference === opt.id;
          return (
            <PressableClean
              key={opt.id}
              style={[styles.row, active && styles.rowActive]}
              onPress={() => {
                void setPreference(opt.id);
              }}
              pressedOpacity={0.9}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
            >
              <View style={[styles.radio, active && styles.radioActive]}>
                {active ? <View style={styles.radioDot} /> : null}
              </View>
              <View style={styles.copy}>
                <Text style={[styles.title, active && styles.titleActive]}>{opt.title}</Text>
                <Text style={styles.hint}>{opt.hint}</Text>
              </View>
            </PressableClean>
          );
        })}
      </View>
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
}));
