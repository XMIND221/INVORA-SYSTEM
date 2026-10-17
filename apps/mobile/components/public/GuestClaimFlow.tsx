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
import { AccessEventStory } from '@/components/access-catalog/AccessEventStory';
import { OfficialInvoraCard } from '@/components/official-card/OfficialInvoraCard';
import { GuestPassExperience } from '@/components/public/GuestPassExperience';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { CtaButton } from '@/components/ux/CtaButton';
import { FadeInView } from '@/components/ux/FadeInView';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { useAuth } from '@/contexts/AuthContext';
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
  verifyEventClaimSecret,
} from '@/services/guest-claim.service';
import { listGuestPassesForDevice } from '@/services/guest-access.service';
import { reconcileUserInvitations } from '@/services/in-app-invite.service';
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
  const { profile, user } = useAuth();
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

  const sessionPhone = useMemo(() => {
    const fromProfile = profile?.phone?.trim() ?? '';
    const fromUser = user?.phone?.trim() ?? '';
    return fromProfile || fromUser || '';
  }, [profile?.phone, user?.phone]);

  const sessionPhoneParsed = useMemo(
    () => (sessionPhone ? parseAuthIdentifier(sessionPhone) : null),
    [sessionPhone],
  );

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
      .then(async (result) => {
        if (cancelled) return;
        if (result.ok) {
          setPreview(result.preview);
          setPreviewError(null);
          try {
            const rows = await listGuestPassesForDevice(result.preview.id);
            const token = rows[0]?.publicToken ?? rows[0]?.reference;
            if (!token) return;
            const existing = await fetchDigitalPass(token);
            if (cancelled || !existing) return;
            setPass(existing);
            setFirstName(existing.holderName.split(' ')[0] || null);
            setAccessLabel(existing.accessTypeLabel);
            setStep('pass');
          } catch {
            /* continuer le claim normal */
          }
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

  async function finishClaimWithPhone(phoneE164: string) {
    const claimResult = await claimInviterGuestAccess(
      eventKey,
      secretCode.trim(),
      phoneE164,
    );

    if (!claimResult.ok) {
      setErrorCode(productErrorFromClaimReason(claimResult.reason));
      return;
    }

    setFirstName(claimResult.firstName ?? null);
    setAccessLabel(inviterAccessLabel(claimResult.accessTypeCode ?? 'standard'));

    if (user) {
      try {
        await reconcileUserInvitations();
      } catch {
        /* best-effort */
      }
    }

    const digitalPass = await fetchDigitalPass(claimResult.reference);
    if (!digitalPass) {
      setErrorCode('service_unavailable');
      return;
    }

    setPass(digitalPass);
    setStep('pass');
  }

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
      if (sessionPhoneParsed?.kind === 'phone') {
        await finishClaimWithPhone(sessionPhoneParsed.identifier);
        return;
      }
      setStep('whatsapp');
    } catch {
      setErrorCode('service_unavailable');
    } finally {
      setBusy(false);
    }
  }

  async function onSubmitWhatsapp() {
    setError(null);
    setErrorCode(null);
    if (!parsedWhatsapp || parsedWhatsapp.kind !== 'phone') {
      setErrorCode('phone_not_found');
      return;
    }

    setBusy(true);
    try {
      await finishClaimWithPhone(parsedWhatsapp.identifier);
    } catch {
      setErrorCode('service_unavailable');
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
        : 'link_invalid';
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
        <GuestPassExperience
          pass={pass}
          redirectPath={user ? '/(tabs)/wallet' : '/public/passes'}
        />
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
        <InvoraBrandMark variant="symbole" height={56} luminous chroma style={styles.brandMark} />
        {step === 'secret' ? (
          <View style={styles.section}>
            {cardProps && !keyboardVisible ? (
              <View style={[styles.cardFrame, { width: cardSize.width, height: cardSize.height }]}>
                <OfficialInvoraCard {...cardProps} width={cardSize.width} height={cardSize.height} />
              </View>
            ) : null}

            <AccessEventStory
              input={{
                eventTitle: preview.title,
                startsAt: preview.startsAt,
                location: preview.location,
                coverUrl: preview.coverUrl,
              }}
            />

            <Text style={styles.stepTitle}>Code secret</Text>
            <Text style={styles.hint}>
              {sessionPhoneParsed?.kind === 'phone'
                ? 'Saisissez le code secret — votre numéro de compte sera utilisé pour récupérer la carte.'
                : 'Saisissez le code secret reçu avec votre invitation sur WhatsApp.'}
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
              Entrez le WhatsApp que l’organisateur a enregistré pour vous.
              {'\n'}Format Sénégal : +221 77 123 45 67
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
  brandMark: {
    alignSelf: 'center',
    marginBottom: spacing.xs,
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
