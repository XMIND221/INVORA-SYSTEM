import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { TicketTypeCard } from '@/components/ticket-hub/TicketTypeCard';
import { PressableClean } from '@/components/PressableClean';
import { PremiumEmptyState } from '@/components/states/PremiumEmptyState';
import { EMPTY_PRESETS } from '@/lib/empty-state-presets';
import {
  duplicateTicketType,
  formatTicketTypeError,
  moveTicketTypeOrder,
  setTicketTypeActive,
} from '@/services/ticket-types.service';
import type { HubBilletsData } from '@/types/hub-operations';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ACCENT = '#3B82F6';

type Props = {
  data: HubBilletsData;
  eventId: string;
  onCreate: () => void;
  onOpenType: (typeId: string) => void;
  onChanged: () => void;
};

export function TicketTypeList({ data, eventId, onCreate, onOpenType, onChanged }: Props) {
  useTheme();
  async function runAction(fn: () => Promise<void>, errorTitle: string) {
    try {
      await fn();
      onChanged();
    } catch (e) {
      Alert.alert(errorTitle, formatTicketTypeError(e));
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={styles.title}>Types de billets</Text>
        <PressableClean style={styles.addBtn} onPress={onCreate} pressedOpacity={0.88}>
          <InvoraIcon name="add" size={16} color={ACCENT} />
          <Text style={styles.addLabel}>Nouveau</Text>
        </PressableClean>
      </View>

      {data.types.length === 0 ? (
        <PremiumEmptyState {...EMPTY_PRESETS.billets} onAction={onCreate} />
      ) : (
        data.types.map((type, index) => (
          <TicketTypeCard
            key={type.id}
            type={type}
            index={index}
            total={data.types.length}
            onPress={() => onOpenType(type.id)}
            onMoveUp={() =>
              void runAction(
                () => moveTicketTypeOrder(eventId, type.id, 'up'),
                'Réorganisation impossible',
              )
            }
            onMoveDown={() =>
              void runAction(
                () => moveTicketTypeOrder(eventId, type.id, 'down'),
                'Réorganisation impossible',
              )
            }
            onDuplicate={() =>
              void runAction(
                () => duplicateTicketType(eventId, type.id).then(() => undefined),
                'Duplication impossible',
              )
            }
            onToggleActive={() =>
              void runAction(
                () => setTicketTypeActive(eventId, type.id, !type.isActive).then(() => undefined),
                'Action impossible',
              )
            }
          />
        ))
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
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
  addLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: ACCENT },
}));
