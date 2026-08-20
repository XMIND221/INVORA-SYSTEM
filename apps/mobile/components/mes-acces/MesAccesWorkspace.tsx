import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { PressableClean } from '@/components/PressableClean';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { hapticLight } from '@/lib/haptics';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  rows: MesAccesRow[];
  categorySlug?: string;
  onRefresh: () => void;
};

export function MesAccesWorkspace({ eventId, rows, categorySlug, onRefresh }: Props) {
  useTheme();
  const router = useRouter();
  const [showQuotas, setShowQuotas] = useState(false);

  const totalRegistered = rows.reduce((sum, row) => sum + row.issued, 0);

  function openType(code: string) {
    hapticLight();
    router.push(`/(tabs)/evenements/${eventId}/mes-acces/${code}` as never);
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.hint}>
        Vos types d&apos;accès configurés à la création — choisissez-en un pour enregistrer vos invités.
      </Text>

      {totalRegistered > 0 ? (
        <Text style={styles.count}>
          {totalRegistered} invité{totalRegistered !== 1 ? 's' : ''} enregistré
          {totalRegistered !== 1 ? 's' : ''}
        </Text>
      ) : null}

      {rows.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Aucun type configuré</Text>
          <PressableClean
            style={styles.emptyBtn}
            onPress={() => setShowQuotas(true)}
            pressedOpacity={0.9}
          >
            <Text style={styles.emptyBtnTxt}>Définir les quotas</Text>
          </PressableClean>
        </View>
      ) : (
        <View style={styles.list}>
          {rows.map((row) => (
            <PressableClean
              key={row.code}
              style={styles.row}
              onPress={() => openType(row.code)}
              pressedOpacity={0.92}
            >
              <View style={[styles.dot, { backgroundColor: row.accent }]} />
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{row.label}</Text>
                <Text style={styles.rowMeta}>
                  {row.issued} enregistré{row.issued !== 1 ? 's' : ''} · quota {row.configured}
                </Text>
              </View>
              <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
            </PressableClean>
          ))}
        </View>
      )}

      <PressableClean
        style={styles.quotaLink}
        onPress={() => setShowQuotas((v) => !v)}
        pressedOpacity={0.85}
      >
        <Text style={styles.quotaLinkTxt}>
          {showQuotas ? 'Masquer les quotas' : 'Ajuster les quotas'}
        </Text>
      </PressableClean>

      {showQuotas ? (
        <GuestCapacityPanel
          eventId={eventId}
          categorySlug={categorySlug}
          compact
          onSaved={onRefresh}
        />
      ) : null}
    </View>
  );
}

const GOLD = colors.accent;

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
  },
  count: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
    textAlign: 'center',
  },
  list: { gap: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rowBody: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  rowMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  quotaLink: { alignItems: 'center', paddingVertical: spacing.xs },
  quotaLinkTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.mutedForeground },
  empty: {
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  emptyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  emptyBtn: {
    paddingVertical: 10,
    paddingHorizontal: spacing.lg,
    borderRadius: 999,
    backgroundColor: `${GOLD}22`,
  },
  emptyBtnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: GOLD },
}));
