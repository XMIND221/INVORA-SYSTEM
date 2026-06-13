import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  onChangeStarts: (value: string | null) => void;
  onChangeEnds: (value: string | null) => void;
  readOnly?: boolean;
};

function formatDisplay(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function parseDateInput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const match = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const [, dd, mm, yyyy] = match;
  const d = new Date(Number(yyyy), Number(mm) - 1, Number(dd));
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString();
}

export function TicketSalePeriodEditor({
  saleStartsAt,
  saleEndsAt,
  onChangeStarts,
  onChangeEnds,
  readOnly,
}: Props) {
  const [startsText, setStartsText] = useState(() => formatDisplay(saleStartsAt));
  const [endsText, setEndsText] = useState(() => formatDisplay(saleEndsAt));

  useEffect(() => {
    setStartsText(formatDisplay(saleStartsAt));
  }, [saleStartsAt]);

  useEffect(() => {
    setEndsText(formatDisplay(saleEndsAt));
  }, [saleEndsAt]);

  function commitStarts(text: string) {
    setStartsText(text);
    onChangeStarts(parseDateInput(text));
  }

  function commitEnds(text: string) {
    setEndsText(text);
    onChangeEnds(parseDateInput(text));
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Période de vente</Text>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.label}>Début</Text>
          {readOnly ? (
            <Text style={styles.value}>{formatDisplay(saleStartsAt) || '—'}</Text>
          ) : (
            <TextInput
              value={startsText}
              onChangeText={commitStarts}
              style={styles.input}
              placeholder="01/07/2026"
              placeholderTextColor={colors.mutedForeground}
            />
          )}
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Fin</Text>
          {readOnly ? (
            <Text style={styles.value}>{formatDisplay(saleEndsAt) || '—'}</Text>
          ) : (
            <TextInput
              value={endsText}
              onChangeText={commitEnds}
              style={styles.input}
              placeholder="15/08/2026"
              placeholderTextColor={colors.mutedForeground}
            />
          )}
        </View>
      </View>
      {!readOnly ? (
        <Text style={styles.hint}>Format JJ/MM/AAAA — laissez vide pour vente ouverte.</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  field: { flex: 1 },
  label: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginBottom: 4 },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
  },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
});
