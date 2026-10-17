import { Modal, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  url: string | null;
  onClose: () => void;
};

/** Administration web, ouverte dans l’application. */
export function AdminWebSheet({ url, onClose }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={url != null} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={[styles.sheet, { paddingTop: insets.top }]}>
        <View style={styles.bar}>
          <Text style={styles.title}>Administration</Text>
          <PressableClean onPress={onClose} pressedOpacity={0.8} accessibilityRole="button" accessibilityLabel="Fermer l’administration web">
            <Text style={styles.close}>Fermer</Text>
          </PressableClean>
        </View>
        {url ? (
          <WebView
            source={{ uri: url }}
            style={styles.web}
            originWhitelist={['*']}
            setSupportMultipleWindows={false}
            startInLoadingState
          />
        ) : null}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.textPrimary },
  close: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.accentText },
  web: { flex: 1, backgroundColor: colors.background },
}));
