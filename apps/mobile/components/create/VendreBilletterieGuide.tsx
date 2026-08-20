import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { AccessCapacityDial } from '@/components/create/AccessCapacityDial';
import { VendrePriceDial } from '@/components/create/VendrePriceDial';
import { VendrePricingSummary } from '@/components/create/VendrePricingSummary';
import { PressableClean } from '@/components/PressableClean';
import type { AccessTypeItem } from '@/lib/access-types';
import { defaultVendrePriceForCode } from '@/lib/access-types';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { vendreRoleGuideCopy } from '@/lib/vendre-ticket-role-guide';
import { formatFcfa } from '@/lib/format-fcfa';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Phase = 'configure' | 'recap';

type Props = {
  guestRoles: AccessTypeItem[];
  ticketQty: number;
  totalRevenue: number;
  phase?: Phase;
  onPhaseChange?: (phase: Phase) => void;
  onUpdateRole: (code: string, quantity: number) => void;
  onUpdateRolePrice: (code: string, priceFcfa: number) => void;
  onApplyRecommended: () => void;
};

/** Parcours guidé VENDRE — un type de billet à la fois, avec explication claire. */
export function VendreBilletterieGuide({
  guestRoles,
  ticketQty,
  totalRevenue,
  phase: phaseProp,
  onPhaseChange,
  onUpdateRole,
  onUpdateRolePrice,
  onApplyRecommended,
}: Props) {
  useTheme();
  const startIndex = Math.max(0, guestRoles.findIndex((r) => r.code === 'standard'));
  const [internalPhase, setInternalPhase] = useState<Phase>('configure');
  const [roleIndex, setRoleIndex] = useState(startIndex);

  const phase = phaseProp ?? internalPhase;

  function setPhase(next: Phase) {
    if (phaseProp === undefined) setInternalPhase(next);
    onPhaseChange?.(next);
  }

  useEffect(() => {
    if (roleIndex >= guestRoles.length) {
      setRoleIndex(Math.max(0, guestRoles.length - 1));
    }
  }, [guestRoles.length, roleIndex]);

  const activeRoles = useMemo(
    () => guestRoles.filter((r) => r.quantity > 0),
    [guestRoles],
  );

  const current = guestRoles[roleIndex] ?? guestRoles[0];
  const meta = current ? accessRoleMeta(current.code) : null;
  const guide = current ? vendreRoleGuideCopy(current.code) : null;
  const isEnabled = (current?.quantity ?? 0) > 0;
  const price = current
    ? current.priceFcfa ?? defaultVendrePriceForCode(current.code)
    : 0;

  function goTo(index: number) {
    hapticLight();
    setRoleIndex(Math.max(0, Math.min(index, guestRoles.length - 1)));
    setPhase('configure');
  }

  function applyPack() {
    onApplyRecommended();
    hapticLight();
    setPhase('recap');
  }

  function toggleRole(enabled: boolean) {
    if (!current) return;
    hapticLight();
    if (enabled) {
      const qty = current.quantity > 0 ? current.quantity : current.defaultQty || 100;
      onUpdateRole(current.code, qty);
      if ((current.priceFcfa ?? 0) < 100) {
        onUpdateRolePrice(current.code, defaultVendrePriceForCode(current.code));
      }
    } else {
      onUpdateRole(current.code, 0);
    }
  }

  function nextRole() {
    if (roleIndex < guestRoles.length - 1) {
      goTo(roleIndex + 1);
      return;
    }
    hapticLight();
    setPhase('recap');
  }

  function prevRole() {
    if (phase === 'recap') {
      setPhase('configure');
      goTo(guestRoles.length - 1);
      return;
    }
    if (roleIndex > 0) goTo(roleIndex - 1);
  }

  if (!current || !meta || !guide) return null;

  if (phase === 'recap') {
    if (activeRoles.length === 0) {
      return (
        <View style={styles.shell}>
          <Text style={styles.phaseEyebrow}>Étape finale</Text>
          <Text style={styles.phaseTitle}>Aucun billet en vente</Text>
          <Text style={styles.phaseHint}>
            Activez au moins Standard avec un prix (min. 100 FCFA) pour continuer.
          </Text>
          <PressableClean
            style={styles.navPrimary}
            onPress={() => {
              goTo(startIndex);
              setPhase('configure');
            }}
            pressedOpacity={0.9}
          >
            <Text style={styles.navPrimaryTxt}>Configurer Standard</Text>
          </PressableClean>
        </View>
      );
    }

    return (
      <View style={styles.shell}>
        <Text style={styles.phaseEyebrow}>Étape finale</Text>
        <Text style={styles.phaseTitle}>Votre billetterie</Text>
        <Text style={styles.phaseHint}>
          {activeRoles.length} type{activeRoles.length > 1 ? 's' : ''} en vente · {ticketQty} place
          {ticketQty > 1 ? 's' : ''}
        </Text>

        <View style={styles.recapList}>
          {activeRoles.map((role) => {
            const roleMeta = accessRoleMeta(role.code);
            const rolePrice = role.priceFcfa ?? defaultVendrePriceForCode(role.code);
            return (
              <PressableClean
                key={role.code}
                style={styles.recapRow}
                onPress={() => goTo(guestRoles.findIndex((r) => r.code === role.code))}
                pressedOpacity={0.9}
              >
                <View style={[styles.recapDot, { backgroundColor: roleMeta.accent }]} />
                <View style={styles.recapBody}>
                  <Text style={styles.recapLabel}>{role.label}</Text>
                  <Text style={styles.recapSub}>
                    {role.quantity} pl. · {rolePrice >= 100 ? formatFcfa(rolePrice) : 'Gratuit'}
                  </Text>
                </View>
                <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
              </PressableClean>
            );
          })}
        </View>

        <VendrePricingSummary roles={activeRoles} totalRevenue={totalRevenue} />

        <PressableClean style={styles.editLink} onPress={prevRole} pressedOpacity={0.88}>
          <Text style={styles.editLinkTxt}>← Modifier un type</Text>
        </PressableClean>
      </View>
    );
  }

  const nextLabel =
    roleIndex < guestRoles.length - 1
      ? `${guestRoles[roleIndex + 1]?.label ?? 'Suivant'} →`
      : 'Voir le récap →';

  return (
    <View style={styles.shell}>
      <View style={styles.progressRow}>
        <Text style={styles.progressTxt}>
          Type {roleIndex + 1}/{guestRoles.length}
        </Text>
        <PressableClean style={styles.packBtn} onPress={applyPack} pressedOpacity={0.9}>
          <Text style={styles.packBtnTxt}>Pack recommandé</Text>
        </PressableClean>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dotRow}
      >
        {guestRoles.map((role, idx) => {
          const roleMeta = accessRoleMeta(role.code);
          const active = role.quantity > 0;
          const selected = idx === roleIndex;
          return (
            <PressableClean
              key={role.code}
              style={[
                styles.dotChip,
                selected && { borderColor: roleMeta.accent, backgroundColor: `${roleMeta.accent}18` },
                active && !selected && styles.dotChipActive,
              ]}
              onPress={() => goTo(idx)}
              pressedOpacity={0.9}
            >
              <Text
                style={[
                  styles.dotChipTxt,
                  selected && { color: roleMeta.accent },
                  active && !selected && styles.dotChipTxtActive,
                ]}
              >
                {role.label}
              </Text>
              {active ? (
                <View style={[styles.dotChipBadge, { backgroundColor: roleMeta.accent }]}>
                  <InvoraIcon name="checkmark" size={8} color="#0A0A0A" />
                </View>
              ) : null}
            </PressableClean>
          );
        })}
      </ScrollView>

      <View style={[styles.roleCard, { borderColor: `${meta.accent}55` }]}>
        <View style={[styles.roleIcon, { backgroundColor: meta.soft }]}>
          <InvoraIcon name={iconForCode(current.code)} size={22} color={meta.accent} />
        </View>
        <Text style={styles.roleLabel}>{current.label}</Text>
        <Text style={styles.roleHeadline}>{guide.headline}</Text>
        <Text style={styles.roleAudience}>{guide.audience}</Text>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Mettre en vente</Text>
          <Switch
            value={isEnabled}
            onValueChange={toggleRole}
            trackColor={{ false: colors.border, true: `${meta.accent}88` }}
            thumbColor={isEnabled ? meta.accent : colors.mutedForeground}
          />
        </View>
      </View>

      {isEnabled ? (
        <View style={styles.configBlock}>
          <Text style={styles.configTip}>{guide.tip}</Text>
          <AccessCapacityDial
            label="Places disponibles"
            value={current.quantity}
            accent={meta.accent}
            compact
            onChange={(quantity) => onUpdateRole(current.code, quantity)}
          />
          <VendrePriceDial
            label="Prix public"
            value={price}
            accent={meta.accent}
            compact
            onChange={(priceFcfa) => onUpdateRolePrice(current.code, priceFcfa)}
          />
        </View>
      ) : (
        <View style={styles.skipBlock}>
          <Text style={styles.skipTxt}>
            Ce type n'est pas proposé à la vente. Activez-le ou passez au suivant.
          </Text>
        </View>
      )}

      <View style={styles.navRow}>
        {roleIndex > 0 ? (
          <PressableClean style={styles.navSecondary} onPress={prevRole} pressedOpacity={0.88}>
            <Text style={styles.navSecondaryTxt}>← Précédent</Text>
          </PressableClean>
        ) : (
          <View style={styles.navSpacer} />
        )}
        <PressableClean style={styles.navPrimary} onPress={nextRole} pressedOpacity={0.9}>
          <Text style={styles.navPrimaryTxt}>{nextLabel}</Text>
        </PressableClean>
      </View>
    </View>
  );
}

function iconForCode(code: string): InvoraIconName {
  const map: Record<string, InvoraIconName> = {
    standard: 'ticket',
    vip: 'star',
    vvip: 'diamond',
    backstage: 'musical-notes',
    loge: 'business',
    press: 'newspaper',
    staff: 'briefcase',
    artist: 'musical-notes',
    famille: 'heart',
  };
  return map[code] ?? 'ticket';
}

const styles = createThemedStyles(() => ({
  shell: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  packBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: `${colors.accent}44`,
    backgroundColor: `${colors.accent}10`,
  },
  packBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 10, color: colors.accent },
  dotRow: { gap: spacing.xs, paddingVertical: 2 },
  dotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  dotChipActive: { borderColor: colors.mutedForeground },
  dotChipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground },
  dotChipTxtActive: { color: colors.foreground },
  dotChipBadge: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleCard: {
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  roleLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  roleHeadline: {
    fontFamily: fonts.serif,
    fontSize: 24,
    color: colors.foreground,
    textAlign: 'center',
  },
  roleAudience: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  toggleLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  configBlock: { gap: spacing.xs },
  configTip: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  skipBlock: {
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
  },
  skipTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  navSpacer: { flex: 1 },
  navSecondary: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  navSecondaryTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
  navPrimary: {
    flex: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.foreground,
    alignItems: 'center',
  },
  navPrimaryTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.background },
  phaseEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  phaseTitle: { fontFamily: fonts.serif, fontSize: 26, color: colors.foreground },
  phaseHint: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  recapList: { gap: spacing.xs },
  recapRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recapDot: { width: 10, height: 10, borderRadius: 5 },
  recapBody: { flex: 1 },
  recapLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  recapSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
  recapTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  recapTotalLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  recapTotalVal: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  editLink: { alignSelf: 'center', paddingVertical: spacing.xs },
  editLinkTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.accent },
}));
