import { Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { accessTypeTheme } from '@/lib/access-type-theme';
import type { CreateAccessItem } from '@/lib/create-access-flow';
import { formatFcfa } from '@/lib/invora-credits';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  item: CreateAccessItem;
  index: number;
  universe: 'inviter' | 'vendre';
  focused?: boolean;
  /** Prix unitaire grille INVITER — le total ligne se met à jour avec le quota. */
  unitPriceFcfa?: number;
  onActivate: () => void;
  onDeactivate: () => void;
  onFocus?: () => void;
  onChangeName: (name: string) => void;
  onChangeQuota: (quota: number) => void;
  onChangePrice?: (price: number) => void;
};

export function CreateAccessTypeRow({
  item,
  index,
  universe,
  focused,
  unitPriceFcfa = 0,
  onActivate,
  onDeactivate,
  onFocus,
  onChangeName,
  onChangeQuota,
  onChangePrice,
}: Props) {
  useTheme();
  const theme = accessTypeTheme(item.code, index);

  function bump(delta: number) {
    hapticSelection();
    onChangeQuota(Math.max(0, item.quota + delta));
    onFocus?.();
  }

  if (!item.enabled) {
    return (
      <PressableClean
        style={styles.idleCard}
        onPress={() => {
          hapticLight();
          onActivate();
        }}
        pressedOpacity={0.92}
      >
        <View style={[styles.dot, { backgroundColor: theme.accent }]} />
        <Text style={styles.idleLabel} numberOfLines={1}>
          {item.name}
        </Text>
        <View style={[styles.activatePill, { borderColor: theme.border, backgroundColor: `${theme.accent}18` }]}>
          <Text style={[styles.activateTxt, { color: theme.accent }]}>Activer</Text>
        </View>
      </PressableClean>
    );
  }

  return (
    <PressableClean
      onPress={onFocus}
      pressedOpacity={1}
      style={[styles.activeCard, focused && styles.activeCardFocus, { borderColor: focused ? theme.border : colors.border }]}
    >
      <View style={styles.activeRow}>
        <View style={[styles.dot, { backgroundColor: theme.accent }]} />
        <TextInput
          style={styles.nameInput}
          value={item.name}
          placeholder="Nom"
          placeholderTextColor={colors.mutedForeground}
          onChangeText={onChangeName}
          onFocus={onFocus}
        />
        <View style={styles.stepper}>
          <PressableClean
            style={styles.stepBtn}
            onPress={() => bump(-1)}
            pressedOpacity={0.88}
            disabled={item.quota <= 0}
          >
            <Text style={styles.stepGlyph}>−</Text>
          </PressableClean>
          <TextInput
            style={styles.quotaValue}
            keyboardType="number-pad"
            value={String(item.quota)}
            onChangeText={(text) => {
              const n = Number.parseInt(text.replace(/\D/g, ''), 10);
              onChangeQuota(Number.isFinite(n) ? Math.max(0, n) : 0);
              onFocus?.();
            }}
            onFocus={onFocus}
            selectTextOnFocus
          />
          <PressableClean style={styles.stepBtn} onPress={() => bump(1)} pressedOpacity={0.88}>
            <Text style={styles.stepGlyph}>+</Text>
          </PressableClean>
        </View>
        <PressableClean
          onPress={() => {
            hapticLight();
            onDeactivate();
          }}
          pressedOpacity={0.85}
          style={styles.closeBtn}
          hitSlop={8}
        >
          <InvoraIcon name="close" size={14} color={colors.mutedForeground} />
        </PressableClean>
      </View>

      {universe === 'inviter' && item.quota > 0 && unitPriceFcfa > 0 ? (
        <Text style={styles.lineTotalLive} numberOfLines={1}>
          {item.quota} × {formatFcfa(unitPriceFcfa)} = {formatFcfa(item.quota * unitPriceFcfa)}
        </Text>
      ) : null}

      {universe === 'vendre' ? (
        <View style={styles.priceRow}>
          <Text style={styles.priceLabel}>Prix</Text>
          <TextInput
            style={styles.priceInput}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={colors.mutedForeground}
            value={String(item.price ?? '')}
            onChangeText={(text) => onChangePrice?.(Number.parseInt(text, 10) || 0)}
            onFocus={onFocus}
            selectTextOnFocus
          />
          <Text style={styles.priceUnit}>FCFA</Text>
          {item.quota > 0 && (item.price ?? 0) > 0 ? (
            <Text style={styles.lineTotal} numberOfLines={1}>
              {((item.price ?? 0) * item.quota).toLocaleString('fr-FR')}
            </Text>
          ) : null}
        </View>
      ) : null}

      {item.quota <= 0 ? (
        <Text style={styles.warn}>Indiquez le nombre de places.</Text>
      ) : null}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  idleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  idleLabel: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  activatePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  activateTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  activeCard: {
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    backgroundColor: colors.surface,
  },
  activeCardFocus: {
    shadowColor: colors.gold,
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 1 },
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nameInput: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
    paddingVertical: 0,
    height: 32,
  },
  closeBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepGlyph: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 18,
    color: colors.foreground,
  },
  quotaValue: {
    width: 40,
    height: 28,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: `${colors.accent}88`,
    backgroundColor: colors.accentSubtle,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
    paddingHorizontal: 2,
    paddingVertical: 0,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 16,
  },
  priceLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  priceInput: {
    flex: 1,
    height: 32,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    paddingHorizontal: spacing.sm,
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  priceUnit: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
  },
  lineTotal: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.goldSoft,
    maxWidth: 88,
    textAlign: 'right',
  },
  lineTotalLive: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.goldSoft,
    paddingLeft: 16,
  },
  warn: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 14,
    color: colors.destructive,
    paddingLeft: 16,
  },
}));
