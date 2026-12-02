import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  claimPublicSeat,
  fetchPublicSeating,
  seatPlaceLabel,
  type OccupiedSeat,
  type PublicSeat,
} from '@/services/guest-seat.service';

type Props = {
  eventKey?: string | null;
  accessCode?: string | null;
  whatsapp?: string | null;
};

export function useGuestSeatLabel(eventKey?: string | null, accessCode?: string | null, whatsapp?: string | null) {
  const query = useQuery({
    queryKey: ['guest-seat', eventKey, accessCode, whatsapp],
    enabled: !!eventKey,
    queryFn: () => fetchPublicSeating(eventKey!, accessCode, whatsapp),
    staleTime: 8_000,
  });
  return seatPlaceLabel(query.data?.mine ?? null);
}

export function GuestSeatPicker({ eventKey, accessCode, whatsapp }: Props) {
  useTheme();
  const client = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const query = useQuery({
    queryKey: ['guest-seat', eventKey, accessCode, whatsapp],
    enabled: !!eventKey,
    queryFn: () => fetchPublicSeating(eventKey!, accessCode, whatsapp),
    staleTime: 8_000,
  });

  const occupied = useMemo(() => {
    const map = new Map<string, OccupiedSeat>();
    for (const row of query.data?.occupied ?? []) map.set(row.seatId, row);
    return map;
  }, [query.data?.occupied]);

  if (!eventKey || query.isLoading || !query.data?.active || query.data.seats.length === 0) return null;

  const byTable = new Map<string, PublicSeat[]>();
  for (const seat of query.data.seats) {
    const key = seat.tableLabel || 'Table';
    const list = byTable.get(key) ?? [];
    list.push(seat);
    byTable.set(key, list);
  }
  const mineLabel = seatPlaceLabel(query.data.mine);

  async function pick(seatId: string) {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await claimPublicSeat(eventKey!, seatId, whatsapp);
      await client.invalidateQueries({ queryKey: ['guest-seat', eventKey] });
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      setError(
        message.includes('seat_taken')
          ? 'Cette place vient d’être prise. Choisissez-en une autre.'
          : message.includes('wrong_zone')
            ? 'Cette place n’est pas dans votre zone.'
            : message.includes('invitation_not_found')
              ? 'Ouvrez d’abord votre carte avec ce téléphone.'
              : 'La place n’a pas pu être retenue.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.kicker}>Votre place</Text>
      <Text style={styles.title}>Plan de salle</Text>
      <Text style={styles.body}>Vous voyez uniquement votre zone. Une place libre est retenue dès que vous la choisissez.</Text>
      {mineLabel ? <Text style={styles.mine}>{mineLabel}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {[...byTable.entries()].map(([table, rows]) => (
        <View key={table} style={styles.table}>
          <Text style={styles.tableLabel}>{table}</Text>
          <View style={styles.grid}>
            {rows.map((seat) => {
              const taken = occupied.get(seat.id);
              const isMine = Boolean(taken?.mine) || query.data?.mine?.seatId === seat.id;
              return (
                <PressableClean
                  key={seat.id}
                  style={[styles.seat, isMine ? styles.seatMine : taken ? styles.seatTaken : null]}
                  disabled={Boolean(taken && !isMine) || busy}
                  onPress={() => void pick(seat.id)}
                  pressedOpacity={0.9}
                >
                  <Text style={styles.seatNo}>{seat.number}</Text>
                  <Text style={styles.seatName} numberOfLines={1}>
                    {isMine ? 'Vous' : taken ? taken.guestName : 'Libre'}
                  </Text>
                </PressableClean>
              );
            })}
          </View>
        </View>
      ))}
      {busy ? <ActivityIndicator color={colors.foreground} /> : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: 8,
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.textPrimary },
  body: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  mine: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: '#1F7A4D' },
  error: { fontFamily: fonts.sans, fontSize: 13, color: '#B42318' },
  table: { gap: 6 },
  tableLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  seat: {
    width: 72,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  seatMine: { borderColor: '#1F7A4D', backgroundColor: 'rgba(31,122,77,0.12)' },
  seatTaken: { opacity: 0.55 },
  seatNo: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  seatName: { fontFamily: fonts.sans, fontSize: 11, color: colors.textSecondary },
}));
