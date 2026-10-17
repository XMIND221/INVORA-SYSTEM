import { useEffect, useRef } from 'react';
import { Modal, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  url: string | null;
  onClose: () => void;
};

function checkoutOutcome(url: string): 'done' | 'cancel' | null {
  if (/mode=cancel|purchase\/cancel|status=cancel/i.test(url)) return 'cancel';
  if (/credit-payment-return|mode=success|purchase\/success/i.test(url)) return 'done';
  return null;
}

/** Paiement PayTech dans l’application. Aucune ouverture du navigateur. */
export function PaytechCheckoutSheet({ url, onClose }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const webRef = useRef<WebView>(null);
  const closed = useRef(false);

  useEffect(() => {
    closed.current = false;
  }, [url]);

  function finish(nextUrl: string) {
    if (!checkoutOutcome(nextUrl) || closed.current) return;
    closed.current = true;
    onClose();
  }

  function onNav(nav: WebViewNavigation) {
    finish(nav.url ?? '');
  }

  return (
    <Modal visible={url != null} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={[styles.sheet, { paddingTop: insets.top }]}>
        <View style={styles.bar}>
          <Text style={styles.title}>Paiement</Text>
          <PressableClean onPress={onClose} pressedOpacity={0.8} accessibilityRole="button" accessibilityLabel="Fermer le paiement">
            <Text style={styles.close}>Fermer</Text>
          </PressableClean>
        </View>
        {url ? (
          <WebView
            ref={webRef}
            source={{ uri: url }}
            style={styles.web}
            originWhitelist={['*']}
            setSupportMultipleWindows={false}
            javaScriptCanOpenWindowsAutomatically={false}
            startInLoadingState
            onNavigationStateChange={onNav}
            onShouldStartLoadWithRequest={(request) => {
              finish(request.url);
              return checkoutOutcome(request.url) == null;
            }}
            onOpenWindow={(event) => {
              const next = event.nativeEvent.targetUrl;
              if (!next) return;
              webRef.current?.injectJavaScript(
                `window.location.href = ${JSON.stringify(next)}; true;`,
              );
            }}
          />
        ) : null}
        <View style={{ height: Math.max(insets.bottom, spacing.sm) }} />
      </View>
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  sheet: {
    flex: 1,
    backgroundColor: colors.background,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    color: colors.textPrimary,
  },
  close: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.accentText,
  },
  web: {
    flex: 1,
    backgroundColor: colors.background,
  },
}));
