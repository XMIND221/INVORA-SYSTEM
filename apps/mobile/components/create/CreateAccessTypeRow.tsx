import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { accessTypeTheme } from '@/lib/access-type-theme';
import type { CreateAccessItem } from '@/lib/create-access-flow';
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
        <View style={styles.idleCopy}>
          <Text style={styles.idleLabel} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.idleHint}>Activer puis fixer le nombre</Text>
        </View>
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
      style={[styles.activeOuter, focused && styles.activeOuterFocus]}
    >
      <LinearGradient
        colors={[...theme.gradient]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.activeCard, { borderColor: focused ? theme.border : colors.border }]}
      >
        <View style={styles.activeHead}>
          <View style={[styles.dotLg, { backgroundColor: theme.accent }]} />
          <TextInput
            style={styles.nameInput}
            value={item.name}
            placeholder="Nom du type"
            placeholderTextColor={colors.mutedForeground}
            onChangeText={onChangeName}
            onFocus={onFocus}
          />
          <PressableClean
            onPress={() => {
              hapticLight();
              onDeactivate();
            }}
            pressedOpacity={0.85}
            style={styles.closeBtn}
            hitSlop={8}
          >
            <InvoraIcon name="close" size={16} color={colors.mutedForeground} />
          </PressableClean>
        </View>

        <Text style={styles.quotaLabel}>Nombre d’accès</Text>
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
          <Text style={styles.quotaUnit}>
            place{item.quota > 1 ? 's' : ''}
          </Text>
        </View>

        {universe === 'vendre' ? (
          <View style={styles.priceRow}>
            <Text style={styles.quotaLabel}>Prix unitaire (FCFA)</Text>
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
            {item.quota > 0 && (item.price ?? 0) > 0 ? (
              <Text style={styles.lineTotal}>
                Sous-total · {((item.price ?? 0) * item.quota).toLocaleString('fr-FR')} FCFA
              </Text>
            ) : null}
          </View>
        ) : null}

        {item.quota <= 0 ? (
          <Text style={styles.warn}>Indiquez combien de places pour ce type (obligatoire).</Text>
        ) : null}
      </LinearGradient>
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  idleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 64,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  idleCopy: { flex: 1, gap: 2, minWidth: 0 },
  idleLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  idleHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  activatePill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  activateTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  dotLg: {
    width: 10,
    height: 10,
    borderRadius: 5,
    flexShrink: 0,
  },
  activeOuter: {
    borderRadius: radius.lg,
  },
  activeOuterFocus: {
    shadowColor: colors.gold,
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
  },
  activeCard: {
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  activeHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nameInput: {
    flex: 1,
    minWidth: 0,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
    paddingVertical: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quotaLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepGlyph: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    lineHeight: 24,
    color: colors.foreground,
  },
  quotaValue: {
    minWidth: 72,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: `${colors.accent}88`,
    backgroundColor: colors.accentSubtle,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 22,
    color: colors.foreground,
    paddingHorizontal: 8,
  },
  quotaUnit: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
  },
  priceRow: {
    gap: 6,
  },
  priceInput: {
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgBase,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  lineTotal: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.goldSoft,
  },
  warn: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    color: colors.destructive,
  },
}));
