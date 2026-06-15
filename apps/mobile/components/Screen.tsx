import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { PageHeader } from '@/components/PageHeader';
import { colors, spacing } from '@/constants/theme';

/** Hauteur BottomNav (inner) + marge — aligné BottomNav.tsx */
const TAB_BAR_HEIGHT = 80;

export function Screen({
  eyebrow,
  title,
  description,
  headerAction,
  children,
  scroll = true,
  keyboard = false,
  style,
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  /** KeyboardAvoidingView pour formulaires (login, scanner). */
  keyboard?: boolean;
  style?: ViewStyle;
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = TAB_BAR_HEIGHT + insets.bottom + spacing.md;

  const header = title ? (
    <PageHeader
      eyebrow={eyebrow ?? 'INVORA'}
      title={title}
      description={description}
      action={headerAction}
    />
  ) : null;

  const body = (
    <>
      {header}
      {children}
    </>
  );

  const content = scroll ? (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      bounces
    >
      {body}
    </ScrollView>
  ) : (
    <View style={[styles.bodyFixed, { paddingBottom: bottomPad }]}>{body}</View>
  );

  const wrapped = keyboard ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <SafeAreaView style={[styles.safe, style]} edges={['top', 'left', 'right']}>
      {wrapped}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: spacing.md,
  },
  bodyFixed: {
    flex: 1,
    minHeight: 0,
    padding: spacing.md,
  },
});

/** Shell Event OS — layout tabs sans PageHeader legacy */
export function EventOsScreen({
  children,
  scroll = true,
  keyboard = false,
  style,
  noPad = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  keyboard?: boolean;
  style?: ViewStyle;
  noPad?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const bottomPad = TAB_BAR_HEIGHT + insets.bottom + spacing.md;
  const pad = noPad ? 0 : spacing.lg;

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad, paddingHorizontal: pad, paddingTop: spacing.sm }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { paddingBottom: bottomPad, paddingHorizontal: pad }, style]}>
      {children}
    </View>
  );

  const content = keyboard ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {content}
    </SafeAreaView>
  );
}
