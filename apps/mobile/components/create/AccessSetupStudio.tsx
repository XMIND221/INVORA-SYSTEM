import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AccessCapacityDial } from '@/components/create/AccessCapacityDial';
import { AccessTeamPanel } from '@/components/create/AccessTeamPanel';
import { VendrePriceDial } from '@/components/create/VendrePriceDial';
import { PressableClean } from '@/components/PressableClean';
import type { AccessTypeItem } from '@/lib/access-types';
import { defaultVendrePriceForCode } from '@/lib/access-types';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const GOLD = colors.gold;

type Tab = 'guests' | 'team';

type Props = {
  categoryLabel: string;
  categorySlug?: string;
  isVendre: boolean;
  guestRoles: AccessTypeItem[];
  teamRoles: AccessTypeItem[];
  guestTotal: number;
  teamTotal: number;
  ticketQty?: number;
  onUpdateRole: (code: string, quantity: number) => void;
  onUpdateRolePrice?: (code: string, priceFcfa: number) => void;
  onApplyRecommended: () => void;
};

export function AccessSetupStudio({
  categoryLabel,
  categorySlug,
  isVendre,
  guestRoles,
  teamRoles,
  guestTotal,
  teamTotal,
  ticketQty = 0,
  onUpdateRole,
  onUpdateRolePrice,
  onApplyRecommended,
}: Props) {
  useTheme();
  const [tab, setTab] = useState<Tab>('guests');
  const [selectedGuestCode, setSelectedGuestCode] = useState(guestRoles[0]?.code ?? 'standard');

  const selectedGuest = useMemo(
    () => guestRoles.find((r) => r.code === selectedGuestCode) ?? guestRoles[0],
    [guestRoles, selectedGuestCode],
  );

  const activeGuestTypes = guestRoles.filter((r) => r.quantity > 0).length;
  const activeTeamTypes = teamRoles.filter((r) => r.quantity > 0).length;

  return (
    <View style={styles.shell}>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.eyebrow}>{categoryLabel || 'Événement'}</Text>
          <Text style={styles.headline}>
            {isVendre
              ? ticketQty > 0
                ? `${ticketQty} billets · ${activeGuestTypes} type${activeGuestTypes > 1 ? 's' : ''}`
                : 'Définir prix & stock par type'
              : guestTotal > 0
                ? `${guestTotal} invités`
                : 'Définir les capacités'}
            {!isVendre && guestTotal > 0 && teamTotal > 0 ? ` · ${teamTotal} équipe` : ''}
            {isVendre && totalsPremiumLabel(guestTotal, teamTotal)}
          </Text>
        </View>
        <PressableClean style={styles.packBtn} onPress={onApplyRecommended} pressedOpacity={0.9}>
          <Text style={styles.packBtnTxt}>Pack auto</Text>
        </PressableClean>
      </View>

      <View style={styles.tabs}>
        <TabBtn
          label={isVendre ? 'Accès premium' : 'Invités'}
          active={tab === 'guests'}
          count={activeGuestTypes}
          onPress={() => setTab('guests')}
        />
        <TabBtn
          label="Équipe"
          active={tab === 'team'}
          count={activeTeamTypes}
          optional
          onPress={() => setTab('team')}
        />
      </View>

      {tab === 'guests' ? (
        <View style={styles.panel}>
          {guestRoles.length > 1 ? (
            <View style={styles.typeRow}>
              {guestRoles.map((role) => {
                const meta = accessRoleMeta(role.code);
                const selected = role.code === selectedGuest?.code;
                const active = role.quantity > 0;
                return (
                  <PressableClean
                    key={role.code}
                    style={[
                      styles.typeChip,
                      selected && { borderColor: meta.accent, backgroundColor: `${meta.accent}14` },
                    ]}
                    onPress={() => {
                      hapticLight();
                      setSelectedGuestCode(role.code);
                      if (role.quantity === 0) {
                        onUpdateRole(role.code, role.defaultQty || 1);
                        if (isVendre && onUpdateRolePrice && (role.priceFcfa ?? 0) < 100) {
                          onUpdateRolePrice(role.code, defaultVendrePriceForCode(role.code));
                        }
                      }
                    }}
                    pressedOpacity={0.92}
                  >
                    <Text style={[styles.typeChipTxt, selected && { color: meta.accent }]}>{role.label}</Text>
                    {active ? (
                      <Text style={[styles.typeChipQty, { color: meta.accent }]}>{role.quantity}</Text>
                    ) : null}
                  </PressableClean>
                );
              })}
            </View>
          ) : null}

          {selectedGuest ? (
            <>
              <AccessCapacityDial
                label={`Stock · ${selectedGuest.label}`}
                value={selectedGuest.quantity}
                accent={accessRoleMeta(selectedGuest.code).accent}
                onChange={(quantity) => onUpdateRole(selectedGuest.code, quantity)}
              />
              {isVendre && onUpdateRolePrice && selectedGuest.quantity > 0 ? (
                <VendrePriceDial
                  label={`Prix · ${selectedGuest.label}`}
                  value={selectedGuest.priceFcfa ?? defaultVendrePriceForCode(selectedGuest.code)}
                  accent={accessRoleMeta(selectedGuest.code).accent}
                  onChange={(priceFcfa) => onUpdateRolePrice(selectedGuest.code, priceFcfa)}
                />
              ) : null}
            </>
          ) : null}

          <Text style={styles.panelHint}>
            {isVendre
              ? 'Chaque type (Standard, VIP, Loge…) a son propre prix et stock.'
              : 'Chaque type génère des cartes INVORA Light séparées.'}
          </Text>
        </View>
      ) : (
        <View style={styles.panel}>
          <AccessTeamPanel roles={teamRoles} categorySlug={categorySlug} onUpdate={onUpdateRole} />
        </View>
      )}
    </View>
  );
}

function totalsPremiumLabel(guestTotal: number, teamTotal: number): string {
  const parts: string[] = [];
  if (guestTotal > 0) parts.push(`${guestTotal} premium`);
  if (teamTotal > 0) parts.push(`${teamTotal} équipe`);
  return parts.length > 0 ? ` · ${parts.join(' · ')}` : '';
}

function TabBtn({
  label,
  active,
  count,
  optional,
  onPress,
}: {
  label: string;
  active: boolean;
  count: number;
  optional?: boolean;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={[styles.tab, active && styles.tabActive]}
      onPress={() => {
        hapticLight();
        onPress();
      }}
      pressedOpacity={0.92}
    >
      <Text style={[styles.tabTxt, active && styles.tabTxtActive]}>{label}</Text>
      {optional ? <Text style={styles.tabOptional}>opt.</Text> : null}
      {count > 0 ? (
        <View style={[styles.tabBadge, active && styles.tabBadgeActive]}>
          <Text style={[styles.tabBadgeTxt, active && styles.tabBadgeTxtActive]}>{count}</Text>
        </View>
      ) : null}
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  headline: { fontFamily: fonts.serif, fontSize: 22, color: colors.foreground, marginTop: 2 },
  packBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: `${GOLD}55`,
    backgroundColor: `${GOLD}12`,
  },
  packBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: GOLD, letterSpacing: 0.3 },
  tabs: { flexDirection: 'row', padding: spacing.xs, gap: spacing.xs },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  tabActive: { backgroundColor: colors.background },
  tabTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
  tabTxtActive: { fontFamily: fonts.sansSemiBold, color: colors.foreground },
  tabOptional: { fontFamily: fonts.sans, fontSize: 9, color: colors.mutedForeground },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeActive: { backgroundColor: `${GOLD}22` },
  tabBadgeTxt: { fontFamily: fonts.sansSemiBold, fontSize: 10, color: colors.mutedForeground },
  tabBadgeTxtActive: { color: GOLD },
  panel: { padding: spacing.md, paddingTop: spacing.sm },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginBottom: spacing.sm },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  typeChipTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.mutedForeground },
  typeChipQty: { fontFamily: fonts.sansSemiBold, fontSize: 11 },
  panelHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
}));
