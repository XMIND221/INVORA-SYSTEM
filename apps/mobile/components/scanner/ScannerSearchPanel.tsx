import { ActivityIndicator, StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { useScannerSearch } from '@/hooks/useScannerSearch';
import type { ScannerSearchHit } from '@invora-types/scanner';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';

export function ScannerSearchPanel({
  eventId,
  query,
  onChangeQuery,
  onValidateHit,
  disabled,
}: {
  eventId?: string;
  query: string;
  onChangeQuery: (q: string) => void;
  onValidateHit: (hit: ScannerSearchHit) => void;
  disabled?: boolean;
}) {
  const searchQuery = useScannerSearch(eventId, query);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Recherche manuelle</Text>
      <TextInput
        style={styles.input}
        placeholder="Nom, téléphone, email, référence…"
        placeholderTextColor={colors.mutedForeground}
        value={query}
        onChangeText={onChangeQuery}
        editable={!disabled}
      />
      {searchQuery.isLoading ? <ActivityIndicator style={{ marginTop: spacing.sm }} /> : null}
      {searchQuery.data?.map((hit) => {
        const name = [hit.firstName, hit.lastName].filter(Boolean).join(' ');
        return (
          <PressableClean
            key={`${hit.passKind}-${hit.accessId}`}
            style={styles.hit}
            onPress={() => onValidateHit(hit)}
            disabled={disabled}
            pressedOpacity={0.88}
          >
            <Text style={styles.hitName}>{name || hit.uniqueCode || '—'}</Text>
            <Text style={styles.hitMeta}>
              {hit.passKind === 'ticket' ? 'Billet' : 'Invitation'} · {hit.passReference}
            </Text>
          </PressableClean>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginTop: spacing.md },
  label: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    fontFamily: fonts.sans,
  },
  hit: {
    marginTop: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
  },
  hitName: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
  hitMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, marginTop: 2 },
}));
