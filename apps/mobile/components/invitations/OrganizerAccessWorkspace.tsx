import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraPageHeader } from '@/components/ux/InvoraPageHeader';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { normalizeClaimRef } from '@/lib/claim-ref';
import type { ProductErrorCode } from '@/lib/error-states';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { inviteEntryHref, parseInviteEntry } from '@/lib/invite-entry';
import { looksLikeGuestCode, resolveGuestCodeEvent } from '@/services/guest-claim.service';
import { InviteClaimScreen } from '@/screens/invora/invite-claim';
import { PhoneInvitationsList } from '@/components/invitations/PhoneInvitationsList';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/**
 * Accès organisateur — coller le lien ou le code pour récupérer
 * une invitation d’événement de cet espace (pas un lieu visiteur).
 */
export function OrganizerAccessWorkspace() {
  useTheme();
  const router = useRouter();
  const { setExperience } = useInvoraExperience();
  const [typed, setTyped] = useState('');
  const [resolved, setResolved] = useState('');
  const [secretFromLink, setSecretFromLink] = useState<string | null>(null);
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
    setResolved(normalizeClaimRef(entry.claimRef));
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <InvoraPageHeader
          size="hero"
          title="Accès"
          subtitle="Vos invitations arrivent ici. Vous pouvez aussi coller un lien ou un code reçu."
          monoEyebrow
        />

        <PhoneInvitationsList />

        {error ? (
          <ProductErrorScreen code={error} onAction={() => setError(null)} />
        ) : (
          <View style={styles.form}>
            <Text style={styles.lead}>
              {showEstablishmentSurfaces()
                ? 'Invitation organisateur, lien événement ou code LIEU d’un établissement. Un lieu visiteur s’ouvre dans l’espace visiteur.'
                : 'Collez le lien ou le code reçu avec votre invitation.'}
            </Text>
            <TextInput
              value={typed}
              onChangeText={(value) => {
                setTyped(value);
                setError(null);
              }}
              placeholder={
                showEstablishmentSurfaces()
                  ? 'Lien, LIEU-XXXXXX, ou code événement'
                  : 'Lien ou code de l’invitation'
              }
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.input}
            />
            <CtaButton label="Récupérer l’invitation" onPress={() => void onContinue()} />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles(() => ({
  flex: { flex: 1 },
  body: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 120,
    gap: spacing.md,
  },
  form: {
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
