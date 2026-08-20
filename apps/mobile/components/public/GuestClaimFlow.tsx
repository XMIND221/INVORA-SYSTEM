import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import { GuestPassExperience } from '@/components/public/GuestPassExperience';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadeInView } from '@/components/ux/FadeInView';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { inviterAccessLabel } from '@/lib/invora-supports';
import { productErrorFromClaimReason, type ProductErrorCode } from '@/lib/error-states';
import { invoraCardPropsFromLive } from '@/lib/invora-card/build-props-from-live';
import { INVORA_CARD_HEIGHT, INVORA_CARD_WIDTH } from '@/lib/invora-card/types';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { parseAuthIdentifier } from '@/services/passwordless-auth.service';
import { fetchDigitalPass } from '@/services/digital-pass.service';
import {
  claimInviterGuestAccess,
  guestClaimErrorMessage,
  verifyEventClaimSecret,
} from '@/services/guest-claim.service';
import {
  fetchPublicClaimPreview,
  formatClaimEventDateTime,
  type PublicClaimPreview,
} from '@/services/public-claim.service';
import type { DigitalPass } from '@/types/digital-pass';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Step = 'welcome' | 'secret' | 'whatsapp' | 'pass';

const CARD_ASPECT = INVORA_CARD_HEIGHT / INVORA_CARD_WIDTH;
const CARD_H_PAD = spacing.lg * 2;
const CARD_MAX_HEIGHT = 420;

function claimCardDimensions(screenWidth: number) {
  const maxWidth = Math.max(260, screenWidth - CARD_H_PAD);
  let width = maxWidth;
  let height = width * CARD_ASPECT;
  if (height > CARD_MAX_HEIGHT) {
    height = CARD_MAX_HEIGHT;
    width = height / CARD_ASPECT;
  }
  return { width, height };
}

type Props = {
  eventRef: string;
  /** Prérempli depuis `?code=` du lien WhatsApp. */
  initialSecret?: string | null;
};

export function GuestClaimFlow({ eventRef, initialSecret }: Props) {
  useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const cardSize = useMemo(() => claimCardDimensions(screenWidth), [screenWidth]);
  const keyboardVisible = useKeyboardVisible();
  const [step, setStep] = useState<Step>('secret');
  const [preview, setPreview] = useState<PublicClaimPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState<'not_found' | 'service_unavailable' | 'network' | null>(null);
  const [secretCode, setSecretCode] = useState(() =>
    (initialSecret ?? '').trim().replace(/[^A-Za-z0-9]/g, '').toUpperCase(),
  );
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ProductErrorCode | null>(null);
  const [firstName, setFirstName] = useState<string | null>(null);
  const [accessLabel, setAccessLabel] = useState<string | null>(null);
  const [pass, setPass] = useState<DigitalPass | null>(null);

  useEffect(() => {
    const next = (initialSecret ?? '').trim().replace(/[^A-Za-z0-9]/g, '').toUpperCase();
    if (next) setSecretCode((prev) => prev || next);
  }, [initialSecret]);

  const eventKey = preview?.id ?? eventRef;

  const loadPreview = () => {
    setPreviewLoading(true);
    setPreviewError(null);
    return fetchPublicClaimPreview(eventRef)
      .then((result) => {
        if (result.ok) {
          setPreview(result.preview);
          setPreviewError(null);
        } else {
          setPreview(null);
          setPreviewError(result.reason);
        }
      })
      .finally(() => setPreviewLoading(false));
  };

  useEffect(() => {
    let cancelled = false;
    setPreviewLoading(true);
    void fetchPublicClaimPreview(eventRef)
      .then((result) => {
        if (cancelled) return;
        if (result.ok) {
          setPreview(result.preview);
          setPreviewError(null);
        } else {
          setPreview(null);
          setPreviewError(result.reason);
        }
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [eventRef]);

  const parsedWhatsapp = useMemo(() => parseAuthIdentifier(whatsapp), [whatsapp]);
  const { date, time } = formatClaimEventDateTime(preview?.startsAt ?? null);

  const cardProps = useMemo(() => {
    if (!preview) return null;
    return invoraCardPropsFromLive({
      title: preview.title,
      dateLabel: date,
      location: preview.location,
      coverUri: resolveEventCoverUri(preview.coverUrl),
      coverUrl: preview.coverUrl,
      universe: 'inviter',
      mode: 'communication',
      eventId: preview.id,
      eventSlug: preview.slug,
    });
  }, [preview, date]);

  async function onSubmitSecret() {
    setError(null);
    setErrorCode(null);
    const code = secretCode.trim();
    if (code.length < 4) {
      setError('Entrez le code secret reçu avec votre invitation.');
      return;
    }

    setBusy(true);
    try {
      const result = await verifyEventClaimSecret(eventKey, code);
      if (!result.ok) {
        setErrorCode(productErrorFromClaimReason(result.reason));
        return;
      }
      setStep('whatsapp');
    } catch {
      setError('Vérification impossible. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  async function onSubmitWhatsapp() {
    setError(null);
    setErrorCode(null);
    if (!parsedWhatsapp || parsedWhatsapp.kind !== 'phone') {
      setError('Entrez un numéro WhatsApp valide (+221…).');
      return;
    }

    setBusy(true);
    try {
      const claimResult = await claimInviterGuestAccess(
        eventKey,
        secretCode.trim(),
        parsedWhatsapp.identifier,
      );

      if (!claimResult.ok) {
        const knownReasons = [
          'invalid_phone',
          'invalid_secret',
          'phone_not_found',
          'rate_limited',
          'service_unavailable',
          'insufficient_credits',
          'already_claimed',
          'already_claimed_other_device',
          'missing_device_id',
        ];
        if (claimResult.reason && knownReasons.includes(claimResult.reason)) {
          if (
            claimResult.reason === 'phone_not_found' ||
            claimResult.reason === 'invalid_secret' ||
            claimResult.reason === 'already_claimed' ||
            claimResult.reason === 'already_claimed_other_device'
          ) {
            setErrorCode(productErrorFromClaimReason(claimResult.reason));
          } else {
            setError(guestClaimErrorMessage(claimResult.reason));
          }
        } else {
          setError(guestClaimErrorMessage(claimResult.reason));
        }
        return;
      }

      setFirstName(claimResult.firstName ?? null);
      setAccessLabel(inviterAccessLabel(claimResult.accessTypeCode ?? 'standard'));

      const digitalPass = await fetchDigitalPass(claimResult.reference);
      if (!digitalPass) {
        setError('Impossible de générer votre carte d\'accès.');
        return;
      }

      setPass(digitalPass);
      setStep('pass');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Génération impossible.');
    } finally {
      setBusy(false);
    }
  }

  if (previewLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.accent} />
        <Text style={styles.loadingTxt}>Chargement de votre invitation…</Text>
      </View>
    );
  }

  if (!preview) {
    const code =
      previewError === 'service_unavailable' || previewError === 'network'
        ? 'service_unavailable'
        : 'link_expired';
    return (
      <ProductErrorScreen
        code={code}
        onAction={() => void loadPreview()}
        onSecondary={() => undefined}
        secondaryLabel=""
      />
    );
  }

  if (step === 'pass' && pass) {
    return (
      <View style={styles.passFull}>
        <GuestPassExperience pass={pass} redirectPath="/(tabs)/wallet" />
      </View>
    );
  }

  if (errorCode) {
    return (
      <ProductErrorScreen
        code={errorCode}
        onAction={() => {
          setErrorCode(null);
          setError(null);
          if (errorCode === 'secret_code_invalid') {
            setStep('secret');
          }
        }}
        onSecondary={() => {
          setErrorCode(null);
          setError(null);
          setStep('whatsapp');
          setWhatsapp('');
        }}
        secondaryLabel={
          errorCode === 'phone_not_found'
            ? 'Réessayer'
            : errorCode === 'duplicate_claim'
              ? ''
              : 'Changer de numéro'
        }
      />
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
    <ScrollView
      contentContainerStyle={styles.wrap}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
    >
      <FadeInView>
        {step === 'secret' ? (
          <View style={styles.section}>
            {cardProps && !keyboardVisible ? (
              <View style={[styles.cardFrame, { width: cardSize.width, height: cardSize.height }]}>
                <OfficialInvoraCard {...cardProps} width={cardSize.width} height={cardSize.height} />
              </View>
            ) : null}

            <Text style={styles.stepTitle}>Code secret</Text>
            <Text style={styles.hint}>
              Saisissez le code secret reçu avec votre Mother Card sur WhatsApp.
            </Text>
            <TextInput
              style={[styles.input, styles.secretInput]}
              placeholder="ABCD1234"
              placeholderTextColor={colors.mutedForeground}
              value={secretCode}
              onChangeText={setSecretCode}
              autoCapitalize="characters"
              autoCorrect={false}
              autoFocus
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <CtaButton
              label={busy ? 'Vérification…' : 'Continuer'}
              onPress={() => void onSubmitSecret()}
              disabled={busy}
              loading={busy}
            />
          </View>
        ) : null}

        {step === 'whatsapp' ? (
          <View style={styles.section}>
            <Text style={styles.stepTitle}>Numéro WhatsApp</Text>
            <Text style={styles.hint}>
              Numéro WhatsApp utilisé lors de votre inscription.
              {'\n'}Format international : +221 77 123 45 67
            </Text>
            {firstName ? (
              <Text style={styles.greeting}>
                Bonjour {firstName}
                {accessLabel ? ` · ${accessLabel}` : ''}
              </Text>
            ) : null}
            <TextInput
              style={styles.input}
              placeholder="+221 77 123 45 67"
              placeholderTextColor={colors.mutedForeground}
              value={whatsapp}
              onChangeText={setWhatsapp}
              keyboardType="phone-pad"
              autoComplete="tel"
              autoFocus
            />
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <CtaButton
              label={busy ? 'Récupération…' : 'Récupérer mon accès'}
              onPress={() => void onSubmitWhatsapp()}
              disabled={busy}
              loading={busy}
            />
            <CtaButton
              label="Modifier le code secret"
              variant="secondary"
              onPress={() => {
                setStep('secret');
                setWhatsapp('');
                setError(null);
              }}
            />
          </View>
        ) : null}

        <Text style={styles.footer}>
          Sécurisé par lien unique · code secret · numéro WhatsApp enregistré
        </Text>
      </FadeInView>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    gap: spacing.lg,
  },
  passFull: { flex: 1 },
  passWrap: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
  loadingTxt: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  section: { gap: spacing.md },
  brand: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 26,
    color: colors.foreground,
    textAlign: 'center',
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  cardFrame: {
    alignSelf: 'center',
    overflow: 'hidden',
    borderRadius: radius.lg,
    marginVertical: spacing.sm,
  },
  eventMeta: {
    gap: 6,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  eventTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
    marginBottom: 4,
  },
  metaLine: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
  },
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    letterSpacing: -0.35,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  greeting: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
    color: colors.foreground,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 18,
    color: colors.foreground,
  },
  secretInput: {
    letterSpacing: 2,
    textAlign: 'center',
    fontSize: 22,
    textTransform: 'uppercase',
  },
  error: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: '#E57373',
  },
  footer: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
}));
