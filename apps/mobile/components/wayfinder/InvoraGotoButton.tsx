import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useWayfinderGoto } from '@/contexts/WayfinderContext';
import { hapticSelection } from '@/lib/haptics';
import { colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Ouvre Aller à — recherche dans toute l’app. */
export function InvoraGotoButton() {
  useTheme();
  const wayfinder = useWayfinderGoto();
  if (!wayfinder) return null;

  return (
    <PressableClean
      style={styles.btn}
      onPress={() => {
        hapticSelection();
        wayfinder.openGoto();
      }}
      pressedOpacity={0.86}
      accessibilityRole="button"
      accessibilityLabel="Aller à — chercher un écran"
    >
      <InvoraIcon name="compass" size={16} color={colors.buttonText} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  btn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.button,
    borderWidth: 0,
  },
}));
