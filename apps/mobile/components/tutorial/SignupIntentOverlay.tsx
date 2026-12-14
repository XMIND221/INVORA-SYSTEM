import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { parseInviteEntry, inviteEntryHref } from '@/lib/invite-entry';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { SIGNUP_INTENT_CHOICES, type SignupIntentId } from '@/lib/signup-tutorial';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  visible: boolean;
  onResolved: (intent: SignupIntentId, href?: string) => void;
};

export function SignupIntentOverlay({ visible, onResolved }: Props) {
  useTheme();
  const insets = useSafeAreaInsets();
  const [pasteOpen, setPasteOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!visible) return null;

  function onPick(id: SignupIntentId) {
    if (id === 'invitation') {
      setPasteOpen(true);
      setError(null);
      return;
    }
    onResolved(id);
  }

  function onSubmitInvite() {
    const entry = parseInviteEntry(typed);
    const href = inviteEntryHref(entry);
    if (!href) {
      setError('Lien ou code non reconnu. Collez le lien reçu, ou le nom de l’événement.');
      return;
    }
    setError(null);
    onResolved('invitation', href);
  }

  const card = (
    <KeyboardAvoidingView
      style={[styles.root, Platform.OS === 'web' ? styles.webHost : null]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.scrim, StyleSheet.absoluteFill]} />
      <View style={[styles.card, { marginTop: insets.top + 72, marginHorizontal: spacing.lg }]}>
        <Text style={styles.kicker}>Bienvenue</Text>
        <Text style={styles.title}>Comment veux-tu commencer ?</Text>
        <Text style={styles.body}>
          Choisis une option pour ouvrir le bon espace. Tu pourras changer ensuite.
        </Text>
        <View style={styles.choices}>
          {SIGNUP_INTENT_CHOICES.filter((choice) => showEstablishmentSurfaces() || choice.id !== 'explorer').map((choice) => (
            <PressableClean
              key={choice.id}
              style={[styles.choice, pasteOpen && choice.id === 'invitation' && styles.choiceOn]}
              onPress={() => onPick(choice.id)}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel={choice.title}
            >
              <Text style={styles.choiceTitle}>{choice.title}</Text>
              <Text style={styles.choiceBody}>{choice.body}</Text>
            </PressableClean>
          ))}
        </View>
        {pasteOpen ? (
          <View style={styles.paste}>
            <TextInput
              value={typed}
              onChangeText={(v) => {
                setTyped(v);
                setError(null);
              }}
              placeholder="Colle le lien ou le code"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.input}
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <CtaButton label="Continuer" onPress={onSubmitInvite} />
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );

  if (Platform.OS === 'web') return card;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => undefined}>
      {card}
    </Modal>
  );
}

const styles = createThemedStyles(() => ({
  root: { flex: 1, backgroundColor: 'transparent' },
  webHost: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2147483000,
  },
  scrim: { backgroundColor: 'rgba(6,8,11,0.78)' },
  card: {
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  kicker: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1,
    color: colors.accentText,
    textTransform: 'uppercase' as const,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    lineHeight: 28,
    color: colors.foreground,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedForeground,
  },
  choices: { gap: spacing.sm, marginTop: spacing.xs },
  choice: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    minHeight: 56,
    gap: 4,
  },
  choiceOn: { borderColor: colors.accent },
  choiceTitle: {
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.foreground,
  },
  choiceBody: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.mutedForeground,
  },
  paste: { gap: spacing.sm, marginTop: spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.foreground,
    backgroundColor: colors.card,
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.danger,
  },
}));
