import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { VenueSocialNetworkMark } from '@/components/professional/VenueSocialNetworkMark';
import {
  venueSocialStudioLabel,
  venueSocialStudioNetworks,
  type VenueSocialNetworkId,
} from '@/lib/venue-social-constellations';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  selectedId?: VenueSocialNetworkId | null;
  onClose: () => void;
  onPick: (id: VenueSocialNetworkId) => void;
};

const NETWORKS = venueSocialStudioNetworks();

/** Liste des 4 réseaux de publication — une ligne, puis le carrousel du format choisi. */
export function VenueSocialNetworkSheet({ visible, selectedId, onClose, onPick }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.md) }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>Aperçu social</Text>
          <Text style={styles.hint}>Les cartes s’affichent ensuite en slides, au format du réseau.</Text>

          <View style={styles.list}>
            {NETWORKS.map((n) => {
              const on = n.id === selectedId;
              const nCards = n.pageRoles.length;
              return (
                <PressableClean
                  key={n.id}
                  onPress={() => onPick(n.id)}
                  pressedOpacity={0.92}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={[styles.row, on ? styles.rowOn : styles.rowOff]}
                >
                  <VenueSocialNetworkMark id={n.id} size={36} />
                  <View style={styles.rowText}>
                    <Text style={styles.rowTitle}>{venueSocialStudioLabel(n.id)}</Text>
                    <Text style={styles.rowMeta}>
                      {n.formatLabel} · {nCards} carte{nCards > 1 ? 's' : ''}
                    </Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </PressableClean>
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: colors.foreground,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: -4,
  },
  list: { gap: 8, paddingTop: spacing.xs, paddingBottom: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
  },
  rowOff: {
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  rowOn: {
    borderColor: colors.gold,
    backgroundColor: colors.accentSubtle,
  },
  rowText: { flex: 1, gap: 2 },
  rowTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.foreground,
  },
  rowMeta: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.textMuted,
  },
  chevron: {
    fontSize: 22,
    lineHeight: 24,
    color: colors.textMuted,
  },
}));
