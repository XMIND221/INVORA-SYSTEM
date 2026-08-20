import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { PlaceResult } from '@/services/location.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  venue: PlaceResult;
  selected: boolean;
  onPress: () => void;
  featured?: boolean;
};

export function VenueSuggestionCard({ venue, selected, onPress, featured }: Props) {
  useTheme();
  return (
    <PressableClean
      style={[styles.card, selected && styles.cardSelected, featured && styles.featured]}
      onPress={onPress}
      pressedOpacity={0.9}
    >
      <View style={styles.iconWrap}>
        <InvoraIcon name={featured ? 'star' : 'location'} size={18} color={colors.foreground} />
      </View>
      <View style={styles.body}>
        <Text style={styles.label}>{venue.label}</Text>
        <Text style={styles.address} numberOfLines={2}>
          {venue.address}
        </Text>
      </View>
      {selected ? <InvoraIcon name="checkmark-circle" size={20} color={colors.foreground} /> : null}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardSelected: { borderColor: colors.foreground, borderWidth: 2 },
  featured: { backgroundColor: 'rgba(245,245,245,0.04)' },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1 },
  label: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  address: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
