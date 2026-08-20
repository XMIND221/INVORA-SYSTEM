import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { AccessTypeItem } from '@/lib/access-types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { hapticLight } from '@/lib/haptics';
import {
  teamPanelTitleForCategory,
  teamQuickPacksForCategory,
  teamRoleGroupsForCategory,
  teamRoleLabelForCategory,
} from '@/lib/team-presets';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PURPLE = '#8B5CF6';

type Props = {
  roles: AccessTypeItem[];
  categorySlug?: CreativeCategorySlug | string;
  onUpdate: (code: string, quantity: number) => void;
};

export function AccessTeamPanel({ roles, categorySlug, onUpdate }: Props) {
  useTheme();
  const [showAllRoles, setShowAllRoles] = useState(false);
  const roleGroups = useMemo(() => teamRoleGroupsForCategory(categorySlug), [categorySlug]);
  const quickPacks = useMemo(() => teamQuickPacksForCategory(categorySlug), [categorySlug]);
  const panelTitle = teamPanelTitleForCategory(categorySlug);
  const byCode = useMemo(() => new Map(roles.map((r) => [r.code, r])), [roles]);
  const teamTotal = roles.reduce((sum, r) => sum + r.quantity, 0);
  const activeRoles = roles.filter((r) => r.quantity > 0);
  const visibleRoles = showAllRoles ? roles : activeRoles;

  function applyPack(packId: string) {
    hapticLight();
    const pack = quickPacks.find((p) => p.id === packId);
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
      <View style={styles.summary}>
        <View style={[styles.summaryIcon, teamTotal > 0 && styles.summaryIconActive]}>
          <InvoraIcon name="id-card" size={18} color={teamTotal > 0 ? PURPLE : colors.mutedForeground} />
        </View>
        <View style={styles.summaryCopy}>
          <Text style={styles.summaryTitle}>
            {teamTotal > 0 ? `${teamTotal} badge${teamTotal > 1 ? 's' : ''}` : panelTitle}
          </Text>
          <Text style={styles.summaryHint} numberOfLines={1}>
            {teamTotal > 0
              ? `${activeRoles.length} rôle${activeRoles.length > 1 ? 's' : ''} actif${activeRoles.length > 1 ? 's' : ''}`
              : 'Packs rapides ou ajustement fin ci-dessous'}
          </Text>
        </View>
        {teamTotal > 0 ? (
          <PressableClean onPress={clearAll} pressedOpacity={0.85}>
            <Text style={styles.clearTxt}>Effacer</Text>
          </PressableClean>
        ) : null}
      </View>

      <View style={styles.packRow}>
        {quickPacks.map((pack) => (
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

      {visibleRoles.length > 0 ? (
        <View style={styles.list}>
          {showAllRoles
            ? roleGroups.map((group) => {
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
                          compact
                        />
                      ))}
                    </View>
                  </View>
                );
              })
            : activeRoles.map((role) => (
                <TeamRoleRow
                  key={role.code}
                  role={role}
                  categorySlug={categorySlug}
                  onUpdate={onUpdate}
                  compact
                />
              ))}
        </View>
      ) : null}

      <PressableClean
        style={styles.toggleBtn}
        onPress={() => {
          hapticLight();
          setShowAllRoles((v) => !v);
        }}
        pressedOpacity={0.9}
      >
        <Text style={styles.toggleTxt}>
          {showAllRoles ? 'Masquer les rôles' : teamTotal > 0 ? 'Ajuster tous les rôles' : 'Choisir les rôles'}
        </Text>
        <InvoraIcon
          name={showAllRoles ? 'chevron-back' : 'chevron-forward'}
          size={16}
          color={colors.mutedForeground}
        />
      </PressableClean>
    </View>
  );
}

function TeamRoleRow({
  role,
  categorySlug,
  onUpdate,
  compact,
}: {
  role: AccessTypeItem;
  categorySlug?: CreativeCategorySlug | string;
  onUpdate: (code: string, quantity: number) => void;
  compact?: boolean;
}) {
  const active = role.quantity > 0;
  const meta = accessRoleMeta(role.code);
  const label = teamRoleLabelForCategory(role.code, categorySlug, role.label);

  return (
    <View style={[styles.row, compact && styles.rowCompact, active && { borderColor: `${meta.accent}55`, backgroundColor: `${meta.accent}08` }]}>
      <View style={[styles.rowIcon, compact && styles.rowIconCompact, { backgroundColor: meta.soft }]}>
        <InvoraIcon
          name={role.icon}
          size={compact ? 16 : 18}
          color={active ? meta.accent : colors.mutedForeground}
        />
      </View>

      <View style={styles.rowCopy}>
        <Text style={[styles.rowLabel, active && styles.rowLabelActive]} numberOfLines={1}>
          {label}
        </Text>
        {!compact ? (
          <Text style={styles.rowDesc} numberOfLines={1}>
            {meta.description}
          </Text>
        ) : null}
      </View>

      {active ? (
        <View style={styles.stepper}>
          <PressableClean
            style={[styles.stepBtn, compact && styles.stepBtnCompact]}
            onPress={() => {
              hapticLight();
              onUpdate(role.code, Math.max(0, role.quantity - 1));
            }}
          >
            <Text style={styles.stepBtnTxt}>−</Text>
          </PressableClean>
          <Text style={[styles.stepVal, { color: meta.accent }]}>{role.quantity}</Text>
          <PressableClean
            style={[styles.stepBtn, styles.stepBtnPlus, compact && styles.stepBtnCompact, { backgroundColor: meta.accent }]}
            onPress={() => {
              hapticLight();
              onUpdate(role.code, role.quantity + 1);
            }}
          >
            <Text style={[styles.stepBtnTxt, styles.stepBtnTxtOn]}>+</Text>
          </PressableClean>
        </View>
      ) : (
        <PressableClean
          style={[styles.activate, compact && styles.activateCompact, { borderColor: `${meta.accent}44` }]}
          onPress={() => {
            hapticLight();
            onUpdate(role.code, role.defaultQty || 1);
          }}
          pressedOpacity={0.9}
        >
          <Text style={[styles.activateTxt, { color: meta.accent }]}>+</Text>
        </PressableClean>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: `${PURPLE}10`,
    borderWidth: 1,
    borderColor: `${PURPLE}22`,
  },
  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryIconActive: { backgroundColor: `${PURPLE}18` },
  summaryCopy: { flex: 1, minWidth: 0 },
  summaryTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  summaryHint: { fontFamily: fonts.sans, fontSize: 11, lineHeight: 14, color: colors.mutedForeground, marginTop: 1 },
  clearTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  packRow: { flexDirection: 'row', gap: spacing.xs },
  packChip: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
  },
  packChipTitle: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.foreground },
  list: { gap: spacing.xs },
  group: { gap: spacing.xs },
  groupTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  groupList: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  rowCompact: { paddingVertical: 8, paddingHorizontal: spacing.sm },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconCompact: { width: 30, height: 30 },
  rowCopy: { flex: 1, minWidth: 0 },
  rowLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.mutedForeground },
  rowLabelActive: { color: colors.foreground },
  rowDesc: { fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground, marginTop: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnCompact: { width: 28, height: 28, borderRadius: 14 },
  stepBtnPlus: { borderWidth: 0 },
  stepBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  stepBtnTxtOn: { color: '#0A0A0A' },
  stepVal: { fontFamily: fonts.sansSemiBold, fontSize: 14, minWidth: 22, textAlign: 'center' },
  activate: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.card,
  },
  activateCompact: { width: 30, height: 30, borderRadius: 15 },
  activateTxt: { fontFamily: fonts.sansSemiBold, fontSize: 20, marginTop: -1 },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  toggleTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
}));
