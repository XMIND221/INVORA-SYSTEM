import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { InvoraCardPreview } from '@/components/invora-card/InvoraCardPreview';
import type { InvoraCardProps } from '@/lib/invora-card/types';
import { colors, fonts, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  onClose: () => void;
  card: InvoraCardProps;
};

export function CommunicationPreviewSheet({ visible, onClose, card }: Props) {
  useTheme();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={styles.shell}>
        <View style={styles.header}>
          <Text style={styles.title}>Mother Card</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={styles.close}>Fermer</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          <InvoraCardPreview card={card} maxHeight={420} />
          <Text style={styles.hint}>
            Cette carte est partagée avec le lien sécurisé — pas les passes nominatifs.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  shell: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.foreground },
  close: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.gold },
  body: {
    padding: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
}));
