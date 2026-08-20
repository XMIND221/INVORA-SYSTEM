import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { TicketStockProgress } from '@/components/experience-hub/TicketStockProgress';
import { CtaButton } from '@/components/ux/CtaButton';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { formatFcfa } from '@/lib/format-fcfa';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const GOLD = colors.accent;

type Props = {
  eventId: string;
  universe: 'inviter' | 'vendre';
  rows: MesAccesRow[];
  onSelectCode?: (code: string) => void;
  selectedCode?: string;
};

export function MesAccesHub({ eventId, universe, rows, onSelectCode, selectedCode }: Props) {
  useTheme();
  const router = useRouter();
  const isVendre = universe === 'vendre';

  if (rows.length === 0) {
    return (
      <View style={styles.empty}>
        <InvoraIcon name="key" size={32} color={GOLD} />
        <Text style={styles.emptyTitle}>Aucun accès configuré</Text>
        <Text style={styles.emptyHint}>
          {isVendre
            ? 'Créez votre premier type de billet pour ouvrir la vente.'
            : 'Définissez les capacités invités ci-dessous ou lors de la création.'}
        </Text>
        {isVendre ? (
          <CtaButton
            label="Créer un billet"
            onPress={() => router.push(`/(tabs)/evenements/${eventId}/billets/create` as never)}
            style={{ marginTop: spacing.sm, alignSelf: 'stretch' }}
          />
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {rows.map((row) => {
        const pending = !isVendre ? Math.max(0, row.configured - row.sent) : 0;
        const statusLabel = isVendre
          ? row.isActive === false
            ? 'Inactif'
            : (row.remaining ?? 0) <= 0 && (row.sold ?? 0) > 0
              ? 'Complet'
              : 'En vente'
          : pending > 0
            ? `${pending} à envoyer`
            : row.sent > 0
              ? 'Distribué'
              : 'À configurer';

        return (
        <PressableClean
          key={row.code}
          style={[
            styles.card,
            { borderColor: `${row.accent}44` },
            selectedCode === row.code && { borderColor: row.accent, backgroundColor: `${row.accent}08` },
          ]}
          onPress={() => {
            hapticLight();
            if (onSelectCode) {
              onSelectCode(row.code);
              return;
            }
            router.push(`/(tabs)/evenements/${eventId}/mes-acces/${row.code}` as never);
          }}
          pressedOpacity={0.94}
        >
          <View style={styles.cardHead}>
            <View style={styles.cardTitleRow}>
              <View style={[styles.badge, { backgroundColor: `${row.accent}18` }]}>
                <Text style={[styles.badgeTxt, { color: row.accent }]}>{row.label}</Text>
              </View>
              <Text style={[styles.status, { color: row.accent }]}>{statusLabel}</Text>
            </View>
            <InvoraIcon name="chevron-forward" size={18} color={colors.mutedForeground} />
          </View>

          {isVendre ? (
            <View style={styles.metaRow}>
              <Text style={styles.meta}>{formatFcfa(row.priceFcfa ?? 0)}</Text>
              <Text style={styles.metaSep}>·</Text>
              <Text style={styles.meta}>
                {row.sold ?? 0} vendu{(row.sold ?? 0) > 1 ? 's' : ''}
              </Text>
              <Text style={styles.metaSep}>·</Text>
              <Text style={styles.meta}>{row.remaining ?? '—'} restants</Text>
            </View>
          ) : (
            <TicketStockProgress
              label="Distribués / capacité"
              current={row.sent}
              total={row.configured}
              accent={row.accent}
              footerLabel="distribués"
              idleLabel="Capacité non définie"
            />
          )}

          {!isVendre && row.sent > 0 ? (
            <Text style={styles.footer}>
              {row.sent} envoyé{row.sent > 1 ? 's' : ''} · {row.used} présent{row.used > 1 ? 's' : ''}
              {row.pending > 0 ? ` · ${row.pending} sans réponse` : ''}
            </Text>
          ) : null}
        </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minWidth: 0 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
  badgeTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12 },
  status: { fontFamily: fonts.sansMedium, fontSize: 11 },
  metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  meta: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  metaSep: { color: colors.mutedForeground },
  footer: { fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  empty: {
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  emptyHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.mutedForeground, textAlign: 'center' },
}));
