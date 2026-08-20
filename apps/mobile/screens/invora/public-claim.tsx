import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { InviteClaimScreen } from '@/screens/invora/invite-claim';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { CtaButton } from '@/components/ux/CtaButton';
import { claimRefFromClaimUrl, normalizeClaimRef } from '@/lib/claim-ref';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PublicClaimScreen() {
  useTheme();
  const params = useLocalSearchParams<{
    event?: string | string[];
    slug?: string | string[];
    code?: string | string[];
  }>();
  const eventParam = Array.isArray(params.event) ? params.event[0] : params.event;
  const slugParam = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const codeParam = Array.isArray(params.code) ? params.code[0] : params.code;
  const fromParams = normalizeClaimRef(eventParam || slugParam || '');

  const [typed, setTyped] = useState('');
  const [resolved, setResolved] = useState(fromParams);
  const [secretFromLink, setSecretFromLink] = useState(codeParam?.trim() || null);
  const [error, setError] = useState<string | null>(null);

  if (resolved) {
    return <InviteClaimScreen eventRef={resolved} initialSecret={secretFromLink} />;
  }

  function onContinue() {
    const ref = claimRefFromClaimUrl(typed);
    if (!ref) {
      setError('Colle le lien WhatsApp, ou le nom de l’événement.');
      return;
    }
    const codeMatch = typed.match(/[?&]code=([^&\s#]+)/i);
    if (codeMatch?.[1]) {
      try {
        setSecretFromLink(decodeURIComponent(codeMatch[1]).trim());
      } catch {
        setSecretFromLink(codeMatch[1].trim());
      }
    }
    setError(null);
    setResolved(ref);
  }

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/accueil" eyebrow="Invitation" title="Récupérer ma carte" />}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.wrap}>
          <Text style={styles.lead}>
            Colle le lien reçu par WhatsApp. Ensuite tu entres le code secret et ton numéro.
          </Text>
          <TextInput
            value={typed}
            onChangeText={(value) => {
              setTyped(value);
              setError(null);
            }}
            placeholder="Lien ou nom de l’événement"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <CtaButton label="Continuer" onPress={onContinue} />
        </View>
      </KeyboardAvoidingView>
    </MobileShell>
  );
}

const styles = createThemedStyles(() => ({
  flex: { flex: 1 },
  wrap: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedForeground,
  },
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
    color: colors.destructive,
  },
}));
