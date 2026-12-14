import { useEffect, useMemo, useState } from 'react';
import { useRouter, type Href } from 'expo-router';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useInvoraWayfinder } from '@/hooks/useInvoraWayfinder';
import { GOTO_GROUP_LABEL, matchGotoQuery, type GotoDestination } from '@/lib/invora-wayfinder';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const GROUP_ORDER: GotoDestination['group'][] = ['événement', 'principal', 'pro', 'profil'];

export function InvoraGotoSheet({ visible, onClose }: Props) {
  useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { destinations, crumbs } = useInvoraWayfinder();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!visible) {
      setQuery('');
      Keyboard.dismiss();
    }
  }, [visible]);

  const grouped = useMemo(() => {
    const filtered = destinations.filter((item) => matchGotoQuery(item, query));
    return GROUP_ORDER.map((group) => ({
      group,
      label: GOTO_GROUP_LABEL[group],
      items: filtered.filter((item) => item.group === group),
    })).filter((block) => block.items.length > 0);
  }, [destinations, query]);

  const firstHit = grouped[0]?.items[0];

  function go(href: string) {
    hapticSelection();
    Keyboard.dismiss();
    onClose();
    setQuery('');
    router.push(href as Href);
  }

  const here = crumbs.map((c) => c.label).join(' · ') || 'INVORA';

  const body = (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.head}>
          <View style={styles.headCopy}>
            <Text style={styles.kicker}>Vous êtes ici</Text>
            <Text style={styles.here} numberOfLines={2}>
              {here}
            </Text>
          </View>
          <PressableClean
            style={styles.close}
            onPress={onClose}
            pressedOpacity={0.86}
            accessibilityLabel="Fermer"
          >
            <InvoraIcon name="close" size={16} color={colors.foreground} />
          </PressableClean>
        </View>
        <View style={styles.search}>
          <InvoraIcon name="search" size={16} color={colors.accentText} />
          <TextInput
            style={styles.input}
            placeholder="Où voulez-vous aller ?"
            placeholderTextColor={colors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoFocus={false}
            autoCorrect={false}
            returnKeyType="go"
            onSubmitEditing={() => {
              if (firstHit) go(firstHit.href);
            }}
          />
        </View>
        <ScrollView
          style={styles.scroller}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator
        >
          {grouped.length === 0 ? (
            <Text style={styles.empty}>Aucun écran pour « {query.trim()} ».</Text>
          ) : (
            grouped.map((block) => (
              <View key={block.group} style={styles.block}>
                <Text style={styles.group}>{block.label}</Text>
                {block.items.map((item) => (
                  <PressableClean
                    key={item.id}
                    style={styles.row}
                    onPress={() => go(item.href)}
                    pressedOpacity={0.88}
                    accessibilityRole="button"
                    accessibilityLabel={item.label}
                  >
                    <View style={styles.iconWrap}>
                      <InvoraIcon name={item.icon} size={18} color={colors.accentText} />
                    </View>
                    <View style={styles.copy}>
                      <Text style={styles.label}>{item.label}</Text>
                      <Text style={styles.hint} numberOfLines={1}>
                        {item.hint}
                      </Text>
                    </View>
                    <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
                  </PressableClean>
                ))}
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );

  if (!visible) return null;

  if (Platform.OS === 'web') {
    return (
      <View style={styles.webLayer} pointerEvents="auto">
        {body}
      </View>
    );
  }

  return (
    <Modal visible animationType="fade" transparent={false} onRequestClose={onClose}>
      {body}
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  screen: {
    flex: 1,
    backgroundColor: colors.bgBase,
  },
  webLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 80,
    backgroundColor: colors.bgBase,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  headCopy: { flex: 1, minWidth: 0, gap: 4 },
  close: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    backgroundColor: colors.surfaceElevated,
  },
  kicker: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  here: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    letterSpacing: -0.35,
    color: colors.textPrimary,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.42)',
    backgroundColor: colors.surfaceElevated,
    paddingHorizontal: spacing.sm,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 17,
    color: colors.textPrimary,
    paddingVertical: 12,
  },
  scroller: { flex: 1, minHeight: 0 },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  block: { gap: 2 },
  group: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 11,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.18)',
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  label: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textSecondary,
    paddingVertical: spacing.md,
  },
}));
