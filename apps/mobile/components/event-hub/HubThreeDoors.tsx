/**
 * @deprecated Doublon de invora/Hub.tsx — hub live = MotherCardHubWorkspace.
 */
import { useRouter } from 'expo-router';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { IconWell } from '@/components/ux/IconWell';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { MotionStagger } from '@/components/ux/MotionStagger';
import { StatBadge } from '@/components/ux/StatBadge';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { FLOW_MOTION } from '@/design/motion-system';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { UNIVERSE_ACCENT } from '@/lib/universe-journey-copy';
import { studioHubModuleLabel } from '@/lib/hub-module-copy';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import { colors, fonts, spacing, typography,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type HubDoorId = 'preparer' | 'distribution' | 'jour-j';

type DoorDef = {
  id: HubDoorId;
  label: string;
  subtitle?: string;
  icon: InvoraIconName;
  route: string;
  badgeValue?: string | number;
  badgeLabel?: string;
};

type Props = {
  eventId: string;
  universe: MotherCardUniverse;
  accent?: string;
  prepareSubtitle?: string;
  communicateSubtitle?: string;
  eventDaySubtitle?: string;
  prepareBadge?: { value: string | number; label: string };
  communicateBadge?: { value: string | number; label: string };
  eventDayBadge?: { value: string | number; label: string };
};

const CARD_WIDTH = Math.round(Dimensions.get('window').width * 0.78);
const CARD_GAP = spacing.sm;

export function doorSections(universe: MotherCardUniverse): Record<HubDoorId, string[]> {
  if (universe === 'vendre') {
    return {
      preparer: ['mes-acces', 'billets', 'participants'],
      distribution: ['studio', 'supports'],
      'jour-j': ['jour-j', 'statistiques'],
    };
  }
  return {
    preparer: ['mes-acces', 'equipe', 'parametres'],
    distribution: ['studio', 'pass-digitaux'],
    'jour-j': ['jour-j', 'statistiques'],
  };
}

export function HubThreeDoors({
  eventId,
  universe,
  accent = UNIVERSE_ACCENT.inviter,
  prepareSubtitle,
  communicateSubtitle,
  eventDaySubtitle,
  prepareBadge,
  communicateBadge,
  eventDayBadge,
}: Props) {
  useTheme();
  const router = useRouter();

  const doors: DoorDef[] = [
    {
      id: 'preparer',
      label: 'Préparer',
      subtitle: prepareSubtitle,
      icon: 'door-prepare',
      route: `/(tabs)/evenements/${eventId}/preparer`,
      badgeValue: prepareBadge?.value,
      badgeLabel: prepareBadge?.label,
    },
    {
      id: 'distribution',
      label: studioHubModuleLabel(universe),
      subtitle:
        communicateSubtitle ??
        (universe === 'inviter'
          ? 'Invités · accès · badges équipe · Mother Card'
          : 'Mother Card · lien public · visuels'),
      icon: 'door-communicate',
      route:
        universe === 'inviter'
          ? `/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}`
          : `/(tabs)/evenements/${eventId}/studio`,
      badgeValue: communicateBadge?.value,
      badgeLabel: communicateBadge?.label,
    },
    {
      id: 'jour-j',
      label: 'Jour J',
      subtitle: eventDaySubtitle,
      icon: 'door-event-day',
      route: `/(tabs)/evenements/${eventId}/jour-j`,
      badgeValue: eventDayBadge?.value,
      badgeLabel: eventDayBadge?.label,
    },
  ];

  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionLabel}>Espaces</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + CARD_GAP}
        decelerationRate="fast"
        contentContainerStyle={styles.carousel}
      >
        <MotionStagger preset={FLOW_MOTION.hub} intervalMs={70} style={styles.staggerRow}>
          {doors.map((door) => (
            <PressableClean
              key={door.id}
              onPress={() => router.push(door.route as never)}
              pressedOpacity={0.92}
            >
              <SurfaceCard accent={accent} glow style={[styles.door, { width: CARD_WIDTH }]}>
                <View style={styles.doorTop}>
                  <IconWell universe={universe} accent={accent} size={48}>
                    <InvoraIcon name={door.icon} size={24} color={accent} />
                  </IconWell>
                  {door.badgeValue != null && door.badgeLabel ? (
                    <StatBadge
                      value={door.badgeValue}
                      label={door.badgeLabel}
                      accent={accent}
                      compact
                    />
                  ) : null}
                </View>
                <Text style={styles.doorLabel}>{door.label}</Text>
                {door.subtitle ? (
                  <Text style={styles.doorSub} numberOfLines={2}>
                    {door.subtitle}
                  </Text>
                ) : null}
              </SurfaceCard>
            </PressableClean>
          ))}
        </MotionStagger>
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    ...typography.label,
    marginBottom: spacing.sm,
    paddingHorizontal: 2,
  },
  carousel: {
    gap: CARD_GAP,
    paddingRight: spacing.md,
  },
  staggerRow: {
    flexDirection: 'row',
    gap: CARD_GAP,
  },
  door: {
    minHeight: 148,
    gap: spacing.sm,
  },
  doorTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  doorLabel: {
    ...typography.sectionTitle,
    fontSize: 20,
  },
  doorSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
  },
}));

export { doorSections as hubDoorSections };
