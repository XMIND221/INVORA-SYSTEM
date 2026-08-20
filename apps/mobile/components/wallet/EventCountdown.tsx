import { StyleSheet, Text, View } from 'react-native';
import { getEventCountdown } from '@/lib/wallet-premium';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function EventCountdown({ eventDate }: { eventDate?: string }) {
  useTheme();
  const label = getEventCountdown(eventDate);
  if (!label) return null;

  const urgent = label === 'J-1' || label === 'Aujourd\'hui' || label.startsWith('Dans');

  return (
    <View style={[styles.pill, urgent && styles.pillUrgent]}>
      <Text style={[styles.text, urgent && styles.textUrgent]}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillUrgent: {
    backgroundColor: 'rgba(34, 197, 94, 0.12)',
    borderColor: 'rgba(34, 197, 94, 0.35)',
  },
  text: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.5,
    color: colors.mutedForeground,
  },
  textUrgent: { color: '#16a34a' },
}));
