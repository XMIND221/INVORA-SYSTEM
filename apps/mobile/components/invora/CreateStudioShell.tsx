import { Link, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccueilAmbient } from '@/components/ux/AccueilAmbient';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { useCreateFlowRoute } from '@/hooks/useCreateFlowRoute';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { activeCreateFlowSteps, createFlowStepCount } from '@/lib/create-flow-steps';
import { colors, gradients, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Chrome create — accent Braise sur le progress, jamais sur les Mother Cards. */

const STEPS_LEGACY = [
  'Univers',
  'Catégorie',
  'Photo',
  'Gestion',
  'Événement',
  'Accès',
  'Aperçu',
] as const;
const TAB_BAR_RESERVE = 96;

function BackControl({ back, onBack }: { back?: Href; onBack?: () => void }) {
  if (onBack) {
    return (
      <Pressable style={styles.iconBtn} accessibilityLabel="Retour" onPress={onBack}>
        <InvoraIcon name="chevron-back" size={18} color={colors.foreground} />
      </Pressable>
    );
  }
  if (back) {
    return (
      <Link href={back} asChild>
        <Pressable style={styles.iconBtn} accessibilityLabel="Retour">
          <InvoraIcon name="chevron-back" size={18} color={colors.foreground} />
        </Pressable>
      </Link>
    );
  }
  return <View style={styles.spacer} />;
}

function ShellHeader({
  step,
  stepCount,
  stepLabel,
  back,
  onBack,
  close,
  compact,
}: {
  step: number;
  stepCount: number;
  stepLabel: string;
  back?: Href;
  onBack?: () => void;
  close: Href;
  compact?: boolean;
}) {
  useTheme();
  const steps = activeCreateFlowSteps();

  return (
    <View style={[styles.header, compact && styles.headerCompact]}>
      <View style={styles.headerRow}>
        <BackControl back={back} onBack={onBack} />
        <View style={styles.dots}>
          {steps.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i + 1 === step && styles.dotActive,
                i + 1 < step && styles.dotDone,
              ]}
            />
          ))}
        </View>
        <Link href={close} asChild>
          <Pressable style={styles.iconBtn} accessibilityLabel="Fermer">
            <InvoraIcon name="close" size={18} color={colors.foreground} />
          </Pressable>
        </Link>
      </View>
      <SectionEyebrow mono style={styles.stepLabel}>
        {`Étape ${step} / ${stepCount} · ${stepLabel}`}
      </SectionEyebrow>
    </View>
  );
}

export function CreateStudioShell({
  step,
  back,
  onBack,
  close = '/(tabs)/evenements' as Href,
  children,
  footer,
  keyboard,
  scroll = true,
}: {
  step: number;
  back?: Href;
  onBack?: () => void;
  close?: Href;
  children: ReactNode;
  footer?: ReactNode;
  keyboard?: boolean;
  scroll?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const inCreateFlow = useCreateFlowRoute();
  const bottomReserve = inCreateFlow ? 0 : TAB_BAR_RESERVE;
  const keyboardEnabled = keyboard === true;
  const keyboardVisible = useKeyboardVisible(keyboardEnabled);
  const footerPad = keyboardVisible
    ? spacing.sm + Math.max(insets.bottom, 8)
    : Math.max(insets.bottom, 12) + (inCreateFlow ? 0 : bottomReserve);
  const steps = activeCreateFlowSteps();
  const stepCount = createFlowStepCount();
  const stepLabel = steps[step - 1] ?? STEPS_LEGACY[step - 1] ?? '';

  const scrollEnabled = scroll !== false;
  /** En création le tab bar est masqué — footer toujours en flux pour éviter les chevauchements. */
  const footerInline = true;

  const scrollBottomPad = footer
    ? keyboardVisible
      ? spacing.lg
      : spacing.md
    : keyboardEnabled
      ? spacing.xl
      : Math.max(insets.bottom, spacing.md);

  const content = (
    <View
      style={[
        styles.content,
        keyboardEnabled && styles.contentKeyboard,
        !scrollEnabled && styles.contentFixed,
      ]}
    >
      {children}
    </View>
  );

  const bodyContent = scrollEnabled ? (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.scrollContent, { paddingBottom: scrollBottomPad }]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={keyboardEnabled}
      contentInsetAdjustmentBehavior="automatic"
    >
      {!keyboardEnabled ? (
        <SectionEyebrow mono style={styles.stepLabelInline}>
          {`Étape ${step} / ${stepCount} · ${stepLabel}`}
        </SectionEyebrow>
      ) : null}
      {content}
    </ScrollView>
  ) : (
    <View style={[styles.fixedBody, { paddingBottom: footer ? spacing.sm : 0 }]}>
      <SectionEyebrow mono style={styles.stepLabelInline}>
        {`Étape ${step} / ${stepCount} · ${stepLabel}`}
      </SectionEyebrow>
      {content}
    </View>
  );

  const footerNode = footer ? (
    <View
      style={[
        styles.footer,
        footerInline ? styles.footerInline : styles.footerAbsolute,
        { paddingBottom: footerPad },
      ]}
    >
      {footer}
    </View>
  ) : null;

  const header = (
    <ShellHeader
      step={step}
      stepCount={stepCount}
      stepLabel={stepLabel}
      back={back}
      onBack={onBack}
      close={close}
      compact={keyboardVisible}
    />
  );

  const body = keyboardEnabled ? (
    <>
      {header}
      {bodyContent}
      {footerNode}
    </>
  ) : (
    <>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BackControl back={back} onBack={onBack} />
          <View style={styles.dots}>
            {steps.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  i + 1 === step && styles.dotActive,
                  i + 1 < step && styles.dotDone,
                ]}
              />
            ))}
          </View>
          <Link href={close} asChild>
            <Pressable style={styles.iconBtn} accessibilityLabel="Fermer">
              <InvoraIcon name="close" size={18} color={colors.foreground} />
            </Pressable>
          </Link>
        </View>
      </View>
      {bodyContent}
      {footerNode}
    </>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <LinearGradient colors={[...gradients.hero]} style={styles.root}>
        <AccueilAmbient />
        {keyboardEnabled ? (
          <KeyboardAvoidingView
            style={styles.foreground}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 8 : 0}
          >
            {body}
          </KeyboardAvoidingView>
        ) : (
          <View style={styles.foreground}>{body}</View>
        )}
      </LinearGradient>
    </SafeAreaView>
  );
}

const PAD = spacing.screenGutter;

const styles = createThemedStyles(() => ({
  safe: { flex: 1, backgroundColor: colors.bgBase },
  root: { flex: 1, backgroundColor: colors.bgBase },
  foreground: { flex: 1, zIndex: 1 },
  header: {
    paddingHorizontal: PAD,
    paddingBottom: spacing.sm,
    backgroundColor: colors.bgBase,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(157,136,230,0.28)',
    gap: spacing.xs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerCompact: {
    paddingBottom: 4,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.32)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  spacer: { width: 40 },
  dots: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(157,136,230,0.18)' },
  dotActive: { width: 22, backgroundColor: colors.gold },
  dotDone: { backgroundColor: 'rgba(157,136,230,0.55)' },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: PAD, paddingTop: 12, flexGrow: 1 },
  fixedBody: {
    flex: 1,
    paddingHorizontal: PAD,
    paddingTop: 4,
    overflow: 'hidden',
    minHeight: 0,
  },
  stepLabel: {
    marginTop: 2,
  },
  stepLabelInline: {
    marginBottom: spacing.sm,
  },
  content: { marginTop: 12 },
  contentKeyboard: { marginTop: 8 },
  contentFixed: { flex: 1, marginTop: 4, minHeight: 0 },
  footer: {
    paddingHorizontal: PAD,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(157,136,230,0.22)',
    backgroundColor: colors.bgBase,
  },
  footerAbsolute: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
  },
  footerInline: {
    position: 'relative',
  },
}));
