import { StyleSheet, Text, View } from 'react-native';
import { formatFcfa } from '@/lib/format-fcfa';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { ExperienceHubKpis } from '@/types/experience-hub';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Item = { key: keyof ExperienceHubKpis; label: string; money?: boolean };

const INVITER_ITEMS: Item[] = [
  { key: 'participants', label: 'Participants' },
  { key: 'invitations', label: 'Invitations' },
  { key: 'scans', label: 'Entrées' },
  { key: 'partners', label: 'Partenaires' },
];

const VENDRE_ITEMS: Item[] = [
  { key: 'tickets', label: 'Billets vendus' },
  { key: 'scans', label: 'Entrées' },
  { key: 'revenueFcfa', label: 'Revenus', money: true },
  { key: 'partners', label: 'Partenaires' },
];

export function HubKpiGrid({
  kpis,
  universe = 'inviter',
}: {
  kpis: ExperienceHubKpis;
  universe?: MotherCardUniverse;
}) {
  useTheme();
  const items = universe === 'vendre' ? VENDRE_ITEMS : INVITER_ITEMS;

  return (
    <View style={styles.grid}>
      {items.map((item) => {
        const raw = kpis[item.key];
        const value = item.money ? formatFcfa(raw) : String(raw);
        return (
          <View key={item.key} style={styles.cell}>
            <Text style={styles.value} numberOfLines={1}>
              {value}
            </Text>
            <Text style={styles.label}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: {
    width: '47%',
    minWidth: 96,
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  valueLabel: { fontFamily: fonts.sansMedium, fontSize: 10, color: colors.mutedForeground },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginTop: 4,
    textAlign: 'center',
  },
}));
