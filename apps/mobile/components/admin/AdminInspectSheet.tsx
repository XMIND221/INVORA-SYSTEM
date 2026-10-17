import type { ReactNode } from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  onBack?: () => void;
  children: ReactNode;
};

/** Fiche plein écran. Pas d’adresse, pas de navigateur. */
export function AdminInspectSheet({ visible, title, onClose, onBack, children }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onBack ?? onClose} presentationStyle="fullScreen">
      <View style={[styles.sheet, { paddingTop: insets.top }]}>
        <View style={styles.bar}>
          {onBack ? (
            <PressableClean onPress={onBack} pressedOpacity={0.8} accessibilityRole="button" accessibilityLabel="Retour">
              <Text style={styles.action}>Retour</Text>
            </PressableClean>
          ) : (
            <View />
          )}
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
          <PressableClean onPress={onClose} pressedOpacity={0.8} accessibilityRole="button" accessibilityLabel="Fermer">
            <Text style={styles.action}>Fermer</Text>
          </PressableClean>
        </View>
        <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + spacing.lg }]}>
          {children}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  sheet: { flex: 1, backgroundColor: colors.background },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  title: { flex: 1, textAlign: 'center', fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  action: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentText },
  body: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.sm },
}));
