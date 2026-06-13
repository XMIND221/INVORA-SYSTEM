import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { HubActionList } from '@/components/experience-hub/HubActionList';
import { PressableClean } from '@/components/PressableClean';
import { EMPTY_PRESETS } from '@/lib/empty-state-presets';
import { formatFcfa } from '@/lib/format-fcfa';
import type { HubBilletsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing } from '@/constants/theme';

const ACCENT = '#3B82F6';

type Props = {
  data: HubBilletsData;
  onCreate: () => void;
  onOpenType: (typeId: string) => void;
};

export function TicketTypeList({ data, onCreate, onOpenType }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Types de billets</Text>
        <PressableClean style={styles.addBtn} onPress={onCreate} pressedOpacity={0.88}>
          <Ionicons name="add" size={16} color={ACCENT} />
          <Text style={styles.addLabel}>Nouveau billet</Text>
        </PressableClean>
      </View>

      <HubActionList
        items={data.types.map((t) => ({
          id: t.id,
          label: t.name,
          value: formatFcfa(t.priceFcfa),
          impact: `${t.sold} vendus`,
          nextAction:
            t.remaining != null
              ? `${t.remaining} restants${!t.isActive ? ' · suspendu' : ''}`
              : !t.isActive
                ? 'Suspendu'
                : undefined,
          onPress: () => onOpenType(t.id),
        }))}
        emptyPreset={EMPTY_PRESETS.billets}
        onEmptyAction={onCreate}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: `${ACCENT}55`,
    backgroundColor: `${ACCENT}11`,
  },
  addLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: ACCENT,
  },
});
