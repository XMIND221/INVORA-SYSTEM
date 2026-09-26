import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { AccessTypeItem } from '@/lib/access-types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { formatFcfa } from '@/lib/invora-credits';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import {
  teamQuickPacksForCategory,
  teamRoleGroupsForCategory,
  teamRoleLabelForCategory,
} from '@/lib/team-presets';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  roles: AccessTypeItem[];
  categorySlug?: CreativeCategorySlug | string;
  onUpdate: (code: string, quantity: number) => void;
  unitPriceFcfa?: number;
};

export function AccessTeamPanel({ roles, categorySlug, onUpdate, unitPriceFcfa = 0 }: Props) {
  useTheme();
  const roleGroups = useMemo(() => teamRoleGroupsForCategory(categorySlug), [categorySlug]);
  const byCode = useMemo(() => new Map(roles.map((r) => [r.code, r])), [roles]);
  const teamTotal = roles.reduce((sum, r) => sum + r.quantity, 0);
  const activeRoles = roles.filter((r) => r.quantity > 0);
  const groupedCodes = useMemo(
    () => new Set(roleGroups.flatMap((group) => group.codes)),
    [roleGroups],
  );
  const leftoverRoles = roles.filter((r) => !groupedCodes.has(r.code));
  const packs = useMemo(() => {
    return teamQuickPacksForCategory(categorySlug).filter((pack) => {
      if (pack.id === 'full') {
        return roles.some((r) => r.quantity === 0);
      }
      return Object.keys(pack.quantities).some((code) => byCode.has(code));
    });
  }, [byCode, categorySlug, roles]);

  function applyPack(packId: string) {
    hapticLight();
    const pack = packs.find((p) => p.id === packId);
    if (!pack) return;

    if (pack.id === 'full') {
      for (const role of roles) {
        if (role.quantity === 0) onUpdate(role.code, role.defaultQty || 1);
      }
      return;
    }

    for (const [code, qty] of Object.entries(pack.quantities)) {
      if (byCode.has(code)) onUpdate(code, qty);
    }
  }

  function clearAll() {
    hapticLight();
    for (const role of roles) {
      if (role.quantity > 0) onUpdate(role.code, 0);
    }
  }

  return (
    <View style={styles.wrap}>
      {teamTotal > 0 ? (
        <View style={styles.toolbar}>
          <Text style={styles.toolbarMeta}>
            {teamTotal} badge{teamTotal > 1 ? 's' : ''} · {activeRoles.length} rôle
            {activeRoles.length > 1 ? 's' : ''}
          </Text>
          <PressableClean onPress={clearAll} pressedOpacity={0.85} hitSlop={8}>
            <Text style={styles.clearTxt}>Tout retirer</Text>
          </PressableClean>
        </View>
      ) : null}

      {packs.length > 0 ? (
        <View style={styles.packRow}>
          {packs.map((pack) => (
            <PressableClean
              key={pack.id}
              style={styles.packChip}
              onPress={() => applyPack(pack.id)}
              pressedOpacity={0.92}
            >
              <Text style={styles.packChipTitle}>{pack.label}</Text>
            </PressableClean>
          ))}
        </View>
      ) : null}

      <View style={styles.list}>
        {roleGroups.map((group) => {
          const groupRoles = group.codes
            .map((code) => byCode.get(code))
            .filter((r): r is AccessTypeItem => !!r);
          if (groupRoles.length === 0) return null;

          return (
            <View key={group.id} style={styles.group}>
              <Text style={styles.groupTitle}>{group.label}</Text>
              <View style={styles.groupList}>
                {groupRoles.map((role) => (
                  <TeamRoleRow
                    key={role.code}
                    role={role}
                    categorySlug={categorySlug}
                    onUpdate={onUpdate}
                    unitPriceFcfa={unitPriceFcfa}
                  />
                ))}
              </View>
            </View>
          );
        })}

        {leftoverRoles.length > 0 ? (
          <View style={styles.group}>
            <Text style={styles.groupTitle}>Autres</Text>
            <View style={styles.groupList}>
              {leftoverRoles.map((role) => (
                <TeamRoleRow
                  key={role.code}
                  role={role}
                  categorySlug={categorySlug}
                  onUpdate={onUpdate}
                  unitPriceFcfa={unitPriceFcfa}
                />
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function TeamRoleRow({
  role,
  categorySlug,
  onUpdate,
  unitPriceFcfa = 0,
}: {
  role: AccessTypeItem;
  categorySlug?: CreativeCategorySlug | string;
  onUpdate: (code: string, quantity: number) => void;
  unitPriceFcfa?: number;
}) {
  const active = role.quantity > 0;
  const meta = accessRoleMeta(role.code);
  const label = teamRoleLabelForCategory(role.code, categorySlug, role.label);

  if (!active) {
    return (
      <PressableClean
        style={styles.idleCard}
        onPress={() => {
          hapticLight();
          onUpdate(role.code, role.defaultQty || 1);
        }}
        pressedOpacity={0.92}
      >
        <View style={[styles.dot, { backgroundColor: meta.accent }]} />
        <View style={styles.rowCopy}>
          <Text style={styles.idleLabel} numberOfLines={1}>
            {label}
          </Text>
          <Text style={styles.rowDesc} numberOfLines={1}>
            {meta.description}
          </Text>
        </View>
        <View style={styles.activatePill}>
          <Text style={styles.activateTxt}>Activer</Text>
        </View>
      </PressableClean>
    );
  }

  return (
    <View style={styles.activeCard}>
      <View style={styles.activeRow}>
        <View style={[styles.dot, { backgroundColor: meta.accent }]} />
        <View style={styles.rowCopy}>
          <Text style={styles.activeLabel} numberOfLines={1}>
            {label}
          </Text>
          <Text style={styles.rowDesc} numberOfLines={1}>
            {meta.description}
          </Text>
        </View>
        <View style={styles.stepper}>
          <PressableClean
            style={styles.stepBtn}
            onPress={() => {
              hapticSelection();
              onUpdate(role.code, Math.max(0, role.quantity - 1));
            }}
          >
            <Text style={styles.stepGlyph}>−</Text>
          </PressableClean>
          <Text style={styles.stepVal}>{role.quantity}</Text>
          <PressableClean
            style={styles.stepBtn}
            onPress={() => {
              hapticSelection();
              onUpdate(role.code, role.quantity + 1);
            }}
          >
            <Text style={styles.stepGlyph}>+</Text>
          </PressableClean>
        </View>
        <PressableClean
          onPress={() => {
            hapticLight();
            onUpdate(role.code, 0);
          }}
          pressedOpacity={0.85}
          style={styles.closeBtn}
          hitSlop={8}
        >
          <InvoraIcon name="close" size={14} color={colors.mutedForeground} />
        </PressableClean>
      </View>
      {role.quantity > 0 && unitPriceFcfa > 0 ? (
        <Text style={styles.lineTotalLive} numberOfLines={1}>
          {role.quantity} × {formatFcfa(unitPriceFcfa)} = {formatFcfa(role.quantity * unitPriceFcfa)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  toolbarMeta: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
  },
  clearTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  packRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  packChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  packChipTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  list: { gap: spacing.md },
  group: { gap: spacing.xs },
  groupTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  groupList: { gap: spacing.xs },
  idleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  idleLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  activatePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: `${colors.gold}66`,
    backgroundColor: `${colors.gold}18`,
  },
  activateTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.goldSoft,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0,
  },
  activeCard: {
    paddingVertical: 8,
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: `${colors.gold}55`,
    backgroundColor: colors.surface,
  },
  activeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowCopy: { flex: 1, minWidth: 0, gap: 1 },
  activeLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  rowDesc: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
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
  stepVal: {
    minWidth: 22,
    textAlign: 'center',
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.goldSoft,
  },
  closeBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lineTotalLive: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.goldSoft,
    paddingLeft: 16,
    paddingTop: 4,
  },
}));
