import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { InviteClaimScreen } from '@/screens/invora/invite-claim';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { inviteEntryHref, parseInviteEntry } from '@/lib/invite-entry';
import { looksLikeGuestCode, resolveGuestCodeEvent } from '@/services/guest-claim.service';
import { normalizeClaimRef } from '@/lib/claim-ref';
import type { ProductErrorCode } from '@/lib/error-states';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function PublicClaimScreen() {
  useTheme();
  const router = useRouter();
  const { setExperience } = useInvoraExperience();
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
  const [error, setError] = useState<ProductErrorCode | null>(null);

  if (resolved) {
    return <InviteClaimScreen eventRef={resolved} initialSecret={secretFromLink} />;
  }

  async function onContinue() {
    if (looksLikeGuestCode(typed)) {
      const eventRef = await resolveGuestCodeEvent(typed);
      if (eventRef) {
        setSecretFromLink(typed.trim().toUpperCase());
        setError(null);
        setResolved(eventRef);
        return;
      }
    }
    const entry = parseInviteEntry(typed);
    if (entry.kind === 'visitor_venue') {
      if (!showEstablishmentSurfaces()) {
        setError('link_invalid');
        return;
      }
      const href = inviteEntryHref(entry);
      if (href) {
        await setExperience('visiteur', { navigate: false });
        router.replace(href as never);
        return;
      }
    }
    if (entry.kind !== 'organizer_claim' || !entry.claimRef) {
      setError('link_invalid');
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
    setResolved(entry.claimRef);
  }

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/accueil" eyebrow="Invitation" title="Récupérer ma carte" />}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.wrap}>
          {error ? (
            <ProductErrorScreen
              code={error}
              onAction={() => setError(null)}
            />
          ) : (
            <>
          <Text style={styles.lead}>
            Collez le lien reçu — invitation organisateur ou lieu visiteur. On vous emmène au bon endroit.
          </Text>
          <TextInput
            value={typed}
            onChangeText={(value) => {
              setTyped(value);
              setError(null);
            }}
            placeholder="Lien, code, ou nom de l’événement"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={styles.input}
          />
          <CtaButton label="Continuer" onPress={() => void onContinue()} />
            </>
          )}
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
}));
