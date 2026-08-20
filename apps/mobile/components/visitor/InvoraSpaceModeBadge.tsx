import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { TourTarget } from '@/lib/guided-tour-targets';
import type { InvoraExperienceId } from '@/lib/preferred-invora-space';
import { colors, fonts, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const OPTIONS: Array<{
  id: InvoraExperienceId;
  title: string;
  icon: 'mother-cards' | 'ticket';
}> = [
  { id: 'organisateur', title: 'Organisateur', icon: 'mother-cards' },
  { id: 'visiteur', title: 'Visiteur', icon: 'ticket' },
];

/**
 * Sélecteur d'espace — segmented control fin, format pilule (pattern iOS natif).
 */
export function InvoraSpaceModeBadge({ tourId }: { tourId?: string }) {
  useTheme();
  const { experience, setExperience } = useInvoraExperience();

  const segment = (
    <View style={styles.segment}>
      {OPTIONS.map((opt) => {
        const isActive = experience === opt.id;
        return (
          <PressableClean
            key={opt.id}
            style={[styles.option, isActive && styles.optionActive]}
            onPress={() => void setExperience(opt.id)}
            pressedOpacity={0.9}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`Mode ${opt.title}${isActive ? ', actif' : ''}`}
          >
            <InvoraIcon
              name={opt.icon}
              size={13}
              color={isActive ? '#1C1410' : colors.mutedForeground}
              variant={isActive ? 'filled' : 'duotone'}
            />
            <Text style={[styles.optionTitle, isActive && styles.optionTitleActive]} numberOfLines={1}>
              {opt.title}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );

  return tourId ? <TourTarget id={tourId}>{segment}</TourTarget> : segment;
}

const styles = createThemedStyles(() => ({
  segment: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceInteractive,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    padding: 3,
    gap: 2,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  optionActive: {
    backgroundColor: colors.gold,
  },
  optionTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  optionTitleActive: {
    fontFamily: fonts.sansSemiBold,
    color: '#1C1410',
  },
}));
