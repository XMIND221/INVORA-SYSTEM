import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccueilAmbient } from '@/components/ux/AccueilAmbient';
import { InvoraFineScrollView } from '@/components/ux/InvoraFineScrollView';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { colors, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { shellGradient, type ShellBg } from './theme';

type Props = {
  children: ReactNode;
  showTabs?: boolean;
  header?: ReactNode;
  style?: ViewStyle;
  bg?: ShellBg;
  /** Couleur de fond explicite (ex. `#0B0E13` pour les écrans luxe sombres). */
  backgroundColor?: string;
  scroll?: boolean;
  /** Remonte le contenu au-dessus du clavier (formulaires). */
  keyboard?: boolean;
  /** Atmosphere Accueil (glow) — défaut true hors fonds universe/hero */
  ambient?: boolean;
};

export function MobileShell({
  children,
  showTabs,
  header,
  style,
  bg = 'default',
  backgroundColor,
  scroll = true,
  keyboard = false,
  ambient,
}: Props) {
  const insets = useSafeAreaInsets();
  useTheme();
  const grad = shellGradient(bg);
  const keyboardVisible = useKeyboardVisible(true);
  const tabReserve = showTabs ? 112 : Math.max(insets.bottom, 32);
  const bottomPad = keyboardVisible ? spacing.xl : tabReserve;
  const showAmbient = ambient ?? bg === 'default';

  const body = scroll ? (
    <InvoraFineScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scroll, { paddingBottom: bottomPad }, style]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      nestedScrollEnabled
      automaticallyAdjustKeyboardInsets
      contentInsetAdjustmentBehavior="automatic"
    >
      {children}
    </InvoraFineScrollView>
  ) : (
    <View style={[styles.scroll, { paddingBottom: bottomPad, flex: 1 }, style]}>{children}</View>
  );

  const avoided = keyboard ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  const chrome = (
    <>
      {showAmbient ? <AccueilAmbient /> : null}
      <View
        style={[
          styles.foreground,
          // Tabs / pages sans ScreenHeader : respecter la barre système
          !header ? { paddingTop: insets.top } : null,
        ]}
      >
        {header}
        {avoided}
      </View>
    </>
  );

  if (grad) {
    return (
      <LinearGradient colors={[...grad]} style={styles.root}>
        {chrome}
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: backgroundColor ?? colors.bgBase }]}>
      {chrome}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  foreground: { flex: 1, zIndex: 1 },
  scroll: { flexGrow: 1 },
});
