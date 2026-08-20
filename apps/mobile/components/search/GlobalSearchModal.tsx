import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import {
  buildSearchIndex,
  globalSearchKindLabel,
  searchGlobal,
  type GlobalSearchResult,
} from '@/lib/global-search';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function GlobalSearchModal({ visible, onClose }: Props) {
  useTheme();
  const router = useRouter();
  const eventsQuery = useOrganizerEvents();
  const [query, setQuery] = useState('');

  const index = useMemo(
    () => buildSearchIndex(eventsQuery.data ?? []),
    [eventsQuery.data],
  );

  const results = useMemo(() => searchGlobal(index, query), [index, query]);

  function onSelect(item: GlobalSearchResult) {
    onClose();
    setQuery('');
    if (item.route) router.push(item.route as never);
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <PressableClean style={styles.backdrop} onPress={onClose}>
        <PressableClean style={styles.sheet} onPress={() => undefined}>
          <View style={styles.head}>
            <InvoraIcon name="search" size={18} color={colors.mutedForeground} />
            <TextInput
              style={styles.input}
              placeholder="Événement, invité, billet…"
              placeholderTextColor={colors.mutedForeground}
              value={query}
              onChangeText={setQuery}
              autoFocus
            />
            <PressableClean onPress={onClose}>
              <InvoraIcon name="close" size={20} color={colors.foreground} />
            </PressableClean>
          </View>

          {query.length < 2 ? (
            <Text style={styles.hint}>Tapez au moins 2 caractères</Text>
          ) : results.length === 0 ? (
            <Text style={styles.hint}>Aucun résultat</Text>
          ) : (
            <View style={styles.list}>
              {results.map((item) => (
                <PressableClean key={item.id} style={styles.row} onPress={() => onSelect(item)}>
                  <Text style={styles.kind}>{globalSearchKindLabel(item.kind)}</Text>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.sub}>{item.subtitle}</Text>
                </PressableClean>
              ))}
            </View>
          )}
        </PressableClean>
      </PressableClean>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-start',
    paddingTop: 80,
    paddingHorizontal: spacing.md,
  },
  sheet: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    maxHeight: '70%',
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.foreground,
    paddingVertical: spacing.sm,
  },
  hint: {
    marginTop: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  list: { marginTop: spacing.sm, gap: spacing.xs },
  row: {
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface2,
  },
  kind: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground, marginTop: 2 },
  sub: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
}));
