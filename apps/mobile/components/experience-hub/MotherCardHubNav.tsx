import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { MOTHER_CARD_HUB_SECTIONS, type HubNavItem, type MotherCardUniverse } from '@/lib/mother-card';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  activeId?: string;
  universe?: MotherCardUniverse;
  onSection?: (section: string) => void;
};

export function MotherCardHubNav({ eventId, activeId = 'apercu', universe, onSection }: Props) {
  useTheme();
  const router = useRouter();

  const items = MOTHER_CARD_HUB_SECTIONS.filter((item) => {
    if (universe === 'inviter' && item.id === 'billets') return false;
    if (universe === 'vendre' && item.id === 'invitations') return false;
    return true;
  });

  function onPress(item: HubNavItem) {
    hapticLight();
    if ('section' in item && item.section) {
      if (item.id === 'apercu') {
        router.push(`/(tabs)/evenements/${eventId}/apercu` as never);
        return;
      }
      onSection?.(item.section);
      return;
    }
    if (item.route) {
      router.push(`/(tabs)/evenements/${eventId}/${item.route}` as never);
    }
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll}>
      {items.map((item) => (
        <PressableClean
          key={item.id}
          style={[styles.chip, activeId === item.id && styles.chipActive]}
          onPress={() => onPress(item)}
        >
          <Text style={[styles.chipTxt, activeId === item.id && styles.chipTxtActive]}>{item.label}</Text>
        </PressableClean>
      ))}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroll: { marginBottom: spacing.md },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    marginRight: spacing.xs,
  },
  chipActive: { borderColor: colors.foreground, backgroundColor: colors.foreground },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.mutedForeground },
  chipTxtActive: { color: colors.background },
}));
