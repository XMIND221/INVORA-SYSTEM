import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { TourTarget } from '@/lib/guided-tour-targets';
import { colors, fonts, glowShadow, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { StyleSheet, Text } from 'react-native';

type Props = {
  accessibilityLabel?: string;
  /** Une seule instance à la fois — Accueil seulement, pour le halo du guide. */
  tourId?: string;
};

/** + Créer — action d’en-tête visible, jamais dans la barre d’onglets. */
export function CreatePlusButton({
  accessibilityLabel = 'Créer un événement',
  tourId,
}: Props) {
  useTheme();
  const { goToCreate, creating } = useCreateExperience();

  const button = (
    <PressableClean
      style={styles.btn}
      onPress={() => void goToCreate()}
      disabled={creating}
      pressedOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <InvoraIcon name="add" size={20} color={colors.textOnAccent} variant="filled" />
      <Text style={styles.label}>{creating ? '…' : 'Créer'}</Text>
    </PressableClean>
  );

  return tourId ? <TourTarget id={tourId}>{button}</TourTarget> : button;
}

const styles = createThemedStyles(() => ({
  btn: {
    minHeight: 44,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.accent,
    ...glowShadow(colors.accent),
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    letterSpacing: 0.2,
    color: colors.textOnAccent,
  },
}));
