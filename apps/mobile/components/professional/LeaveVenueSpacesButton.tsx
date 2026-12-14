import { Image, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PressableClean } from '@/components/PressableClean';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { hapticSelection } from '@/lib/haptics';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { experienceHomeRoute } from '@/lib/preferred-invora-space';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  /** Compact = sceau dans le dock lieu. Header = bouton barre du haut. */
  placement?: 'dock' | 'header';
  /** Libellé du dock. « Espaces » pour un lieu, « Accueil » pour le hub Mother Card. */
  label?: string;
};

/** Sortie de l’espace établissement ou du hub → Accueil. */
export function LeaveVenueSpacesButton({ placement = 'header', label = 'Espaces' }: Props) {
  useTheme();
  const router = useRouter();
  const { experience } = useInvoraExperience();
  const dock = placement === 'dock';

  function leave() {
    hapticSelection();
    router.replace(experienceHomeRoute(experience) as never);
  }

  return (
    <PressableClean
      onPress={leave}
      pressedOpacity={0.88}
      accessibilityRole="button"
      accessibilityLabel={label === 'Accueil' ? 'Retour à l’accueil' : 'Retour aux espaces INVORA'}
      accessibilityHint="Revenir à Accueil"
      style={dock ? styles.dockBtn : styles.headerBtn}
    >
      {dock ? (
        <View style={styles.dockInner}>
          <Image
            source={INVORA_BRAND.symboleNoir}
            style={styles.dockLogo}
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.dockLabel} numberOfLines={1}>
            {label}
          </Text>
        </View>
      ) : (
        <Text style={styles.headerLabel}>{label}</Text>
      )}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  dockBtn: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    paddingTop: 6,
    height: 48,
    minWidth: 48,
  },
  dockInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dockLogo: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    // Le logo seul garde l'or de la marque.
    tintColor: INVORA_BRAND_COLORS.gold,
  },
  dockLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 8,
    letterSpacing: 0.1,
    color: colors.accentText,
  },
  headerBtn: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.accentSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
}));
