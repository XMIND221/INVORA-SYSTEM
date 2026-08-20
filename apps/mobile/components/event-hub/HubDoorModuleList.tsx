/**
 * @deprecated Hub live = MotherCardHubWorkspace. Ne pas réintégrer sans revue produit.
 */
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { doorSections } from '@/components/event-hub/HubThreeDoors';
import { IconWell } from '@/components/ux/IconWell';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { PressableClean } from '@/components/PressableClean';
import { EVENT_OS_HUB_SECTIONS, hubSectionHref } from '@/lib/event-os-hub-sections';
import { hubActionLabel } from '@/lib/mode-operating-system';
import type { HubDoorId } from '@/components/event-hub/HubThreeDoors';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { colors, fonts, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  universe: MotherCardUniverse;
  door: HubDoorId;
  accent?: string;
};

export function HubDoorModuleList({ eventId, universe, door, accent = UNIVERSE_ACCENT.inviter }: Props) {
  useTheme();
  const router = useRouter();
  const routes = doorSections(universe)[door];

  const modules = EVENT_OS_HUB_SECTIONS.filter((s) => s.route && routes.includes(s.route));

  return (
    <View style={styles.wrap}>
      {modules.map((section) => (
        <PressableClean
          key={section.id}
          onPress={() => router.push(hubSectionHref(eventId, section, universe) as never)}
          pressedOpacity={0.92}
        >
          <SurfaceCard accent={accent} style={styles.row}>
            <IconWell universe={universe} accent={accent} size={40}>
              <InvoraIcon name={section.icon} size={20} color={accent} />
            </IconWell>
            <Text style={styles.label}>{hubActionLabel(section, universe)}</Text>
            <InvoraIcon name="chevron-forward" size={18} color={colors.mutedForeground} />
          </SurfaceCard>
        </PressableClean>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
  },
  label: {
    flex: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
}));
