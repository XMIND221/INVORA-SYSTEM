import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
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
  const { user } = useAuth();
  const signedIn = Boolean(user?.id);
  const [codeOpen, setCodeOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const onLoaded = useCallback(() => setRefreshing(false), []);
  const showCodeForm = !signedIn || codeOpen || Boolean(error);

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
        refreshControl={
          signedIn ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                setRefreshKey((k) => k + 1);
              }}
              tintColor={colors.mutedForeground}
            />
          ) : undefined
        }
      >
        <InvoraPageHeader
          size="hero"
          title="Accès"
          subtitle={
            signedIn
              ? 'Les invitations enregistrées sur votre numéro arrivent ici automatiquement.'
              : 'Collez le lien ou le code reçu pour récupérer votre invitation.'
          }
          monoEyebrow
        />

        <PhoneInvitationsList refreshKey={refreshKey} onLoaded={onLoaded} />

        {signedIn ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showCodeForm }}
            onPress={() => setCodeOpen((o) => !o)}
            style={styles.codeToggle}
          >
            <Ionicons name="link-outline" size={18} color={colors.foreground} />
            <View style={styles.codeToggleText}>
              <Text style={styles.codeToggleTitle}>Vous avez un lien ou un code ?</Text>
              <Text style={styles.codeToggleSub}>Pour une invitation reçue sur un autre numéro.</Text>
            </View>
            <Ionicons
              name={showCodeForm ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.mutedForeground}
            />
          </Pressable>
        ) : null}

        {!showCodeForm ? null : error ? (
          <ProductErrorScreen code={error} onAction={() => setError(null)} />
        ) : (
          <View style={styles.form}>
            {!signedIn ? (
              <Text style={styles.lead}>
                {showEstablishmentSurfaces()
                  ? 'Invitation organisateur, lien événement ou code LIEU d’un établissement. Un lieu visiteur s’ouvre dans l’espace visiteur.'
                  : 'Collez le lien ou le code reçu avec votre invitation.'}
              </Text>
            ) : null}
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
  codeToggle: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed' as const,
  },
  codeToggleText: { flex: 1, gap: 2 },
  codeToggleTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  codeToggleSub: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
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
