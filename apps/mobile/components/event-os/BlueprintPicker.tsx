import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { EVENT_BLUEPRINTS, blueprintsForCategory } from '@/lib/event-blueprints';
import type { EventBlueprint, EventBlueprintId } from '@/types/event-os';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  categorySlug: string;
  selectedId?: EventBlueprintId | null;
  onSelect: (blueprint: EventBlueprint) => void;
};

export function BlueprintPicker({ categorySlug, selectedId, onSelect }: Props) {
  useTheme();
  const list = categorySlug ? blueprintsForCategory(categorySlug) : EVENT_BLUEPRINTS;

  if (list.length === 0) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Modèles intelligents</Text>
      <Text style={styles.hint}>Un clic — tout est préconfiguré. Modifiez ensuite.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {list.map((bp) => (
          <PressableClean
            key={bp.id}
            style={[styles.card, selectedId === bp.id && styles.cardActive]}
            onPress={() => onSelect(bp)}
          >
            <Text style={[styles.cardTitle, selectedId === bp.id && styles.cardTitleActive]}>{bp.label}</Text>
            <Text style={styles.cardDesc}>{bp.description}</Text>
            <Text style={styles.cardMeta}>{bp.capacity} · {bp.universe.toUpperCase()}</Text>
          </PressableClean>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium },
  hint: { marginTop: 4, marginBottom: spacing.sm, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  card: { width: 160, marginRight: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  cardActive: { borderColor: colors.foreground, backgroundColor: colors.foreground },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  cardTitleActive: { color: colors.background },
  cardDesc: { marginTop: 4, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  cardMeta: { marginTop: spacing.sm, fontFamily: fonts.sansMedium, fontSize: 9, letterSpacing: 1, color: colors.mutedForeground, textTransform: 'uppercase' },
}));
