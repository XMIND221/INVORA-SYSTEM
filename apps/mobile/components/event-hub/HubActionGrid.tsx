/**
 * @deprecated Hub live = MotherCardHubWorkspace. Ne pas réintégrer sans revue produit.
 */
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { EventHubPhase } from '@/lib/event-hub-os';
import { hubSectionHref } from '@/lib/event-os-hub-sections';
import { hubGridSectionsForUniverse } from '@/lib/mode-operating-system';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  universe: MotherCardUniverse;
  phase?: EventHubPhase;
  accent?: string;
};

/** Grille cockpit Hub — Gestion événement + Outils, filtrée par univers. */
export function HubActionGrid({ eventId, universe, phase, accent }: Props) {
  useTheme();
  const router = useRouter();
  const sections = hubGridSectionsForUniverse(universe, phase);
  const tileAccent = accent ?? (universe === 'inviter' ? colors.gold : colors.vendre);

  return (
    <View style={styles.wrap}>
      {sections.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.grid}>
            {section.items.map((item) => (
              <PressableClean
                key={item.id}
                style={styles.tile}
                onPress={() => {
                  hapticLight();
                  router.push(hubSectionHref(eventId, item, universe) as never);
                }}
              >
                <View style={[styles.iconWrap, { borderColor: `${tileAccent}44` }]}>
                  <InvoraIcon name={item.icon} size={20} color={tileAccent} />
                </View>
                <Text style={styles.label} numberOfLines={2}>
                  {item.label}
                </Text>
              </PressableClean>
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md, gap: spacing.lg },
  section: { gap: spacing.sm },
  sectionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.mutedForeground,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    width: '47%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 92,
    gap: spacing.sm,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface2,
  },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    lineHeight: 18,
    color: colors.foreground,
  },
}));
