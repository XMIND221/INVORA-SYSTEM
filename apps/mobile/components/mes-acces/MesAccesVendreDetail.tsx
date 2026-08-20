import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { MesAccesActionRow } from '@/components/mes-acces/MesAccesActionRow';
import { PublicDistributionCenter } from '@/components/distribution/PublicDistributionCenter';
import { accessRoleMeta } from '@/lib/access-role-meta';
import { vendreActionsForAccess, type MesAccesRow } from '@/lib/mes-acces-hub';
import { formatFcfa } from '@/lib/format-fcfa';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Panel = 'link' | 'qr' | null;

type Props = {
  eventId: string;
  eventTitle: string;
  slug: string;
  row: MesAccesRow;
};

export function MesAccesVendreDetail({ eventId, eventTitle, slug, row }: Props) {
  useTheme();
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>(null);
  const meta = accessRoleMeta(row.code);
  const actions = vendreActionsForAccess();

  function onAction(id: string) {
    switch (id) {
      case 'price':
      case 'stock':
        if (row.ticketTypeId) {
          router.push(`/(tabs)/evenements/${eventId}/billets/${row.ticketTypeId}` as never);
        }
        break;
      case 'sold':
        Alert.alert('Billets vendus', `${row.sold ?? 0} billet${(row.sold ?? 0) > 1 ? 's' : ''} ${row.label} vendu${(row.sold ?? 0) > 1 ? 's' : ''}.`);
        break;
      case 'remaining':
        Alert.alert(
          'Stock restant',
          row.remaining != null
            ? `${row.remaining} place${row.remaining > 1 ? 's' : ''} disponible${row.remaining > 1 ? 's' : ''}.`
            : 'Stock illimité ou non défini.',
        );
        break;
      case 'link':
        setPanel((p) => (p === 'link' ? null : 'link'));
        break;
      case 'qr':
        setPanel((p) => (p === 'qr' ? null : 'qr'));
        break;
      default:
        break;
    }
  }

  return (
    <View style={styles.wrap}>
      <View style={[styles.hero, { borderColor: `${meta.accent}44` }]}>
        <Text style={[styles.heroLabel, { color: meta.accent }]}>{row.label.toUpperCase()}</Text>
        <Text style={styles.heroDesc}>{meta.description}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatFcfa(row.priceFcfa ?? 0)}</Text>
          <Text style={styles.priceMeta}>· public</Text>
        </View>
        <View style={styles.stats}>
          <Stat label="Vendus" value={row.sold ?? 0} />
          <Stat label="Restants" value={row.remaining ?? '∞'} />
          <Stat label="Stock" value={row.configured || '—'} />
        </View>
      </View>

      <Text style={styles.sectionTitle}>Gestion billet</Text>
      {actions.map((action) => (
        <MesAccesActionRow
          key={action.id}
          label={action.label}
          subtitle={
            action.id === 'price'
              ? formatFcfa(row.priceFcfa ?? 0)
              : action.id === 'sold'
                ? `${row.sold ?? 0} vendus`
                : action.id === 'remaining'
                  ? `${row.remaining ?? '—'} restants`
                  : action.subtitle
          }
          icon={action.icon}
          accent={meta.accent}
          active={(action.id === 'link' && panel === 'link') || (action.id === 'qr' && panel === 'qr')}
          onPress={() => onAction(action.id)}
        />
      ))}

      {panel === 'link' || panel === 'qr' ? (
        <View style={styles.panel}>
          <PublicDistributionCenter eventId={eventId} eventTitle={eventTitle} slug={slug} />
        </View>
      ) : null}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  useTheme();
  return (
    <View style={styles.stat}>
      <Text style={styles.statVal}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  hero: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  heroLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, letterSpacing: 1.6 },
  heroDesc: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground, lineHeight: 18 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { fontFamily: fonts.monoSemiBold, fontSize: 28, color: colors.textPrimary },
  priceMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  stat: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.sm,
    alignItems: 'center',
  },
  statVal: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  statLabel: { fontFamily: fonts.sans, fontSize: 10, color: colors.mutedForeground, marginTop: 2 },
  sectionTitle: {
    marginTop: spacing.sm,
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  panel: { marginTop: spacing.xs },
}));
