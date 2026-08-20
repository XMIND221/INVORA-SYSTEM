/**
 * @deprecated Hub live = MotherCardHubWorkspace. Ne pas réintégrer sans revue produit.
 */
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { PressableClean } from '@/components/PressableClean';
import { hubSectionHref, type HubSectionId } from '@/lib/event-os-hub-sections';
import { hubSectionToModule } from '@/lib/hub-section-modules';
import { hubSectionsForUniverse } from '@/lib/mode-operating-system';
import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function EventOsHubSectionNav({
  eventId,
  universe,
  activeSection = 'overview',
  canAccessModule,
}: {
  eventId: string;
  universe: MotherCardUniverse;
  activeSection?: HubSectionId;
  canAccessModule?: (module: HubModuleId) => boolean;
}) {
  const router = useRouter();
  const sections = hubSectionsForUniverse(universe).filter((section) => {
    if (!canAccessModule) return true;
    const module = hubSectionToModule(section.id);
    if (!module) return true;
    return canAccessModule(module);
  });

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {sections.map((section) => {
          const active = section.id === activeSection;
          return (
            <PressableClean
              key={section.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => {
                if (section.id === activeSection) return;
                router.push(hubSectionHref(eventId, section, universe) as never);
              }}
            >
              <InvoraIcon
                name={section.icon}
                size={14}
                color={active ? colors.primaryForeground : colors.mutedForeground}
              />
              <Text style={[styles.label, active && styles.labelActive]}>{section.label}</Text>
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: `${colors.background}D9`,
    paddingVertical: spacing.sm,
  },
  row: { paddingHorizontal: spacing.md, gap: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
  },
  chipActive: {
    backgroundColor: colors.foreground,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  labelActive: {
    color: colors.primaryForeground,
  },
}));
