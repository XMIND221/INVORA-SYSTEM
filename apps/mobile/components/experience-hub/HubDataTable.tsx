import { StyleSheet, Text, View } from 'react-native';
import type { HubTableRow } from '@/types/hub-operations';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  title?: string;
  columns?: [string, string, string?];
  rows: HubTableRow[];
  emptyLabel?: string;
};

export function HubDataTable({
  title,
  columns = ['Élément', 'Valeur'],
  rows,
  emptyLabel = 'Aucune donnée pour le moment',
}: Props) {
  useTheme();
  return (
    <View style={styles.wrap}>
      {title ? <Text style={styles.title}>{title}</Text> : null}
      <View style={styles.table}>
        <View style={[styles.row, styles.header]}>
          <Text style={[styles.cell, styles.headerTxt, styles.colLabel]}>{columns[0]}</Text>
          <Text style={[styles.cell, styles.headerTxt, styles.colValue]}>{columns[1]}</Text>
          {columns[2] ? (
            <Text style={[styles.cell, styles.headerTxt, styles.colMeta]}>{columns[2]}</Text>
          ) : null}
        </View>
        {rows.length === 0 ? (
          <Text style={styles.empty}>{emptyLabel}</Text>
        ) : (
          rows.map((row) => (
            <View key={row.id} style={styles.row}>
              <Text style={[styles.cell, styles.colLabel]}>{row.label}</Text>
              <Text style={[styles.cell, styles.colValue, styles.valueTxt]}>{row.value}</Text>
              {columns[2] ? (
                <Text style={[styles.cell, styles.colMeta, styles.metaTxt]}>{row.meta ?? '—'}</Text>
              ) : null}
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.md },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
    marginBottom: spacing.sm,
  },
  table: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.card,
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  header: { backgroundColor: colors.background },
  headerTxt: { fontFamily: fonts.sansMedium, fontSize: 10, textTransform: 'uppercase', color: colors.mutedForeground },
  cell: { fontFamily: fonts.sans, fontSize: 13, color: colors.foreground },
  colLabel: { flex: 2 },
  colValue: { flex: 1, textAlign: 'right' },
  colMeta: { flex: 1, textAlign: 'right' },
  valueTxt: { fontFamily: fonts.sansSemiBold },
  metaTxt: { color: colors.mutedForeground, fontSize: 12 },
  empty: {
    padding: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
