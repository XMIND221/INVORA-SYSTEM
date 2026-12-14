import { StyleSheet, Text, View } from 'react-native';
import type { AccessTypeItem } from '@/lib/access-types';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { formatFcfa } from '@/lib/format-fcfa';
import {
  PROFESSIONAL_PACK_FCFA,
  breakdownVendreUnit,
} from '@/lib/vendre-pricing';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  roles: AccessTypeItem[];
  totalRevenue: number;
};

/** Récap billetterie VENDRE — +10 % visiteur, 100 % du prix pour le lieu. */
export function VendrePricingSummary({ roles, totalRevenue }: Props) {
  useTheme();
  const active = roles.filter((r) => r.group === 'guest' && r.quantity > 0);

  if (active.length === 0) return null;

  let venueNetTotal = 0;
  let visitorFeeTotal = 0;
  let invoraGrossTotal = 0;

  for (const role of active) {
    const price = role.priceFcfa ?? 0;
    const qty = role.quantity;
    const b = breakdownVendreUnit(price);
    venueNetTotal += b.venueNetFcfa * qty;
    visitorFeeTotal += b.visitorFeeFcfa * qty;
    invoraGrossTotal += b.invoraGrossFcfa * qty;
  }

  return (
    <View style={styles.shell}>
      <Text style={styles.eyebrow}>Billetterie · grille officielle</Text>
      <Text style={styles.title}>Prix & répartition</Text>
      <Text style={styles.pack}>
        Présence {formatFcfa(PROFESSIONAL_PACK_FCFA)} · +10 % visiteur · 100 % du billet pour le lieu
      </Text>

      <View style={styles.list}>
        {active.map((role) => {
          const meta = accessRoleMeta(role.code);
          const price = role.priceFcfa ?? 0;
          const b = breakdownVendreUnit(price);
          return (
            <View key={role.code} style={styles.roleBlock}>
              <View style={styles.row}>
                <View style={[styles.dot, { backgroundColor: meta.accent }]} />
                <Text style={styles.rowLabel}>{role.label}</Text>
                <Text style={styles.rowQty}>{role.quantity} pl.</Text>
                <Text style={[styles.rowPrice, { color: meta.accent }]}>
                  {price > 0 ? formatFcfa(price) : 'Gratuit'}
                </Text>
              </View>
              {price > 0 ? (
                <Text style={styles.roleHint}>
                  Prix {formatFcfa(b.priceFcfa)} · frais {formatFcfa(b.visitorFeeFcfa)} · visiteur{' '}
                  {formatFcfa(b.visitorTotalFcfa)} · lieu {formatFcfa(b.venueNetFcfa)}
                </Text>
              ) : (
                <Text style={styles.roleHint}>Billet 0 F — aucun frais</Text>
              )}
            </View>
          );
        })}
      </View>

      {totalRevenue > 0 ? (
        <View style={styles.totals}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>CA billets (si tout vendu)</Text>
            <Text style={styles.totalVal}>{formatFcfa(totalRevenue)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Frais visiteurs (cumul)</Text>
            <Text style={styles.totalVal}>{formatFcfa(visitorFeeTotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>INVORA brut (cumul)</Text>
            <Text style={styles.totalVal}>{formatFcfa(invoraGrossTotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, styles.highlight]}>Net établissement (cumul)</Text>
            <Text style={[styles.totalVal, styles.highlight]}>{formatFcfa(venueNetTotal)}</Text>
          </View>
          <Text style={styles.footnote}>
            INVORA net = brut − frais Bictorys (communiqués après paiement · mode test).
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${colors.accent}44`,
    backgroundColor: `${colors.accent}08`,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.foreground,
  },
  pack: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
  list: { gap: 10 },
  roleBlock: { gap: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rowLabel: { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  rowQty: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  rowPrice: { fontFamily: fonts.sansSemiBold, fontSize: 13 },
  roleHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    paddingLeft: 16,
  },
  totals: {
    gap: 6,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, flex: 1 },
  totalVal: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  highlight: { color: colors.accent },
  footnote: {
    marginTop: 4,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    lineHeight: 16,
  },
}));
