import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { TicketStockProgress } from '@/components/experience-hub/TicketStockProgress';
import { PressableClean } from '@/components/PressableClean';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  salePeriodLabel,
  ticketTypeStatusLabel,
  tierVisualForCode,
} from '@/lib/ticket-type-visuals';
import type { HubTicketTypeRow } from '@/types/hub-operations';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  type: HubTicketTypeRow;
  index: number;
  total: number;
  onPress: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDuplicate?: () => void;
  onToggleActive?: () => void;
};

export function TicketTypeCard({
  type,
  index,
  total,
  onPress,
  onMoveUp,
  onMoveDown,
  onDuplicate,
  onToggleActive,
}: Props) {
  useTheme();
  const visual = tierVisualForCode(type.code);
  const status = ticketTypeStatusLabel(type);
  const period = salePeriodLabel(type.saleStartsAt, type.saleEndsAt);
  const benefitsLine =
    type.benefitsCount > 0
      ? `${type.benefitsCount} accès inclus`
      : undefined;

  function openQuickActions() {
    const options = [
      { text: 'Annuler', style: 'cancel' as const },
      ...(onMoveUp && index > 0 ? [{ text: 'Monter', onPress: onMoveUp }] : []),
      ...(onMoveDown && index < total - 1 ? [{ text: 'Descendre', onPress: onMoveDown }] : []),
      ...(onDuplicate ? [{ text: 'Dupliquer', onPress: onDuplicate }] : []),
      ...(onToggleActive
        ? [{ text: type.isActive ? 'Suspendre' : 'Réactiver', onPress: onToggleActive }]
        : []),
    ];
    Alert.alert(type.name, 'Actions rapides', options);
  }

  return (
    <PressableClean style={[styles.card, { borderColor: `${visual.accent}44` }]} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={[styles.badge, { backgroundColor: visual.soft }]}>
          <Text style={[styles.badgeText, { color: visual.accent }]}>{visual.label}</Text>
        </View>
        <Text style={[styles.status, !type.isActive && styles.statusOff]}>{status}</Text>
      </View>

      <View style={styles.titleRow}>
        <Text style={styles.name} numberOfLines={1}>
          {type.name}
        </Text>
        <Text style={styles.price}>{formatFcfa(type.priceFcfa)}</Text>
      </View>

      <TicketStockProgress
        label=""
        current={type.sold}
        total={type.stock ?? Math.max(type.sold, 1)}
        accent={visual.accent}
        footerLabel="vendus"
      />

      <View style={styles.metaRow}>
        {period ? <Text style={styles.meta}>{period}</Text> : null}
        {benefitsLine ? <Text style={styles.meta}>✓ {benefitsLine}</Text> : null}
      </View>

      <PressableClean
        style={styles.moreBtn}
        onPress={(e) => {
          e?.stopPropagation?.();
          openQuickActions();
        }}
        pressedOpacity={0.88}
      >
        <InvoraIcon name="ellipsis" size={18} color={colors.mutedForeground} />
      </PressableClean>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeText: { fontFamily: fonts.sansSemiBold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase' },
  status: { fontFamily: fonts.sansMedium, fontSize: 12, color: '#22C55E' },
  statusOff: { color: '#F59E0B' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  price: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  metaRow: { gap: 2 },
  meta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  moreBtn: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    padding: spacing.xs,
  },
}));
