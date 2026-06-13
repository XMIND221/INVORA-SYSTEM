import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { PressableClean } from '@/components/PressableClean';
import {
  hubSectionHref,
  type HubSectionId,
} from '@/lib/event-os-hub-sections';
import { hubSectionsForUniverse } from '@/lib/mode-operating-system';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export function EventOsHubSectionNav({
  eventId,
  universe,
  activeSection = 'overview',
}: {
  eventId: string;
  universe: MotherCardUniverse;
  activeSection?: HubSectionId;
}) {
  const router = useRouter();
  const sections = hubSectionsForUniverse(universe);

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
                router.push(hubSectionHref(eventId, section) as never);
              }}
            >
              <Ionicons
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

const styles = StyleSheet.create({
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
});
