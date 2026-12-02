import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { OfficialAccessPassWeb } from '@/components/claim/OfficialAccessPassWeb';
import {
  LoadingPage,
  NetworkErrorState,
  NotFoundState,
} from '@/components/lovable/ui-states';
import {
  claimInviterGuestAccess,
  fetchDigitalPassByReference,
  guestClaimErrorMessage,
  parsePhoneIdentifier,
  PHONE_NOT_FOUND_DETAIL,
  verifyEventClaimSecret,
  type DigitalPassView,
} from '@/services/guest-claim.service';
import {
  fetchPublicClaimPreview,
  formatClaimEventDateTime,
  type PublicClaimPreview,
} from '@/services/public-claim.service';

type Step = 'welcome' | 'secret' | 'whatsapp' | 'pass';

export default function InviteClaimBySlugPage() {
  const { slug } = useParams<{ slug: string }>();
  const eventRef = decodeURIComponent(slug?.trim() ?? '');

  const [step, setStep] = useState<Step>('secret');
  const [preview, setPreview] = useState<PublicClaimPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState<'not_found' | 'service_unavailable' | 'network' | null>(
    null,
  );
  const [secretCode, setSecretCode] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneNotFound, setPhoneNotFound] = useState(false);
  const [secretInvalid, setSecretInvalid] = useState(false);
  const [firstName, setFirstName] = useState<string | null>(null);
  const [pass, setPass] = useState<DigitalPassView | null>(null);

  const eventKey = preview?.id ?? eventRef;
  const parsedWhatsapp = useMemo(() => parsePhoneIdentifier(whatsapp), [whatsapp]);
  const { date, time } = formatClaimEventDateTime(preview?.startsAt ?? null);

  const loadPreview = async () => {
    if (!eventRef) return;
    setPreviewLoading(true);
    setPreviewError(null);
    const result = await fetchPublicClaimPreview(eventRef);
    if (result.ok) {
      setPreview(result.preview);
    } else {
      setPreview(null);
      setPreviewError(result.reason);
    }
    setPreviewLoading(false);
  };

  useEffect(() => {
    void loadPreview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventRef]);

  async function onSubmitSecret() {
    setError(null);
    setSecretInvalid(false);
    const code = secretCode.trim();
    if (code.length < 4) {
      setError('Entrez le code secret reçu avec votre invitation.');
      return;
    }

    setBusy(true);
    try {
      const result = await verifyEventClaimSecret(eventKey, code);
      if (!result.ok) {
        setSecretInvalid(true);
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
    setPhoneNotFound(false);
    if (!parsedWhatsapp) {
      setError('Entrez un numéro WhatsApp valide (+221…).');
      return;
    }

    setBusy(true);
    try {
      const claimResult = await claimInviterGuestAccess(eventKey, secretCode.trim(), parsedWhatsapp);
      if (!claimResult.ok) {
        if (claimResult.reason === 'phone_not_found') {
          setPhoneNotFound(true);
          return;
        }
        if (claimResult.reason === 'invalid_secret') {
          setSecretInvalid(true);
          setStep('secret');
          return;
        }
        setError(guestClaimErrorMessage(claimResult.reason));
        return;
      }

      setFirstName(claimResult.firstName ?? null);

      const digitalPass = await fetchDigitalPassByReference(claimResult.reference);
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

  if (!eventRef) {
    return (
      <div className="min-h-screen bg-background">
        <NotFoundState title="Lien invalide" backTo="/" />
      </div>
    );
  }

  if (previewLoading) {
    return (
      <div className="min-h-screen bg-background">
        <LoadingPage />
      </div>
    );
  }

  if (!preview) {
    if (previewError === 'network' || previewError === 'service_unavailable') {
      return (
        <div className="min-h-screen bg-background px-6 flex items-center">
          <NetworkErrorState
            message="Impossible de charger l'invitation."
            onRetry={() => void loadPreview()}
          />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-background">
        <NotFoundState
          title="Lien expiré ou introuvable"
          description="Ce lien ne correspond à aucune invitation. Vérifiez le message reçu. Aide :"
          helpEmail="bonjour@invoravenue.com"
          backTo="/legal/privacy"
          backLabel="Confidentialité"
        />
      </div>
    );
  }

  if (phoneNotFound) {
    return (
      <div className="min-h-screen bg-background px-6 pt-16 max-w-md mx-auto">
        <h1 className="font-serif italic text-2xl">Numéro introuvable.</h1>
        <p className="text-sm text-muted-foreground mt-4 leading-relaxed whitespace-pre-line">
          {PHONE_NOT_FOUND_DETAIL}
        </p>
        <button
          type="button"
          className="w-full mt-8 py-3 rounded-xl bg-foreground text-background text-sm uppercase tracking-widest"
          onClick={() => {
            setPhoneNotFound(false);
            setWhatsapp('');
          }}
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (secretInvalid) {
    return (
      <div className="min-h-screen bg-background px-6 pt-16 max-w-md mx-auto">
        <h1 className="font-serif italic text-2xl">Code secret invalide</h1>
        <p className="text-sm text-muted-foreground mt-4">
          Le code saisi ne correspond pas à cet événement.
        </p>
        <button
          type="button"
          className="w-full mt-8 py-3 rounded-xl bg-foreground text-background text-sm uppercase tracking-widest"
          onClick={() => {
            setSecretInvalid(false);
            setSecretCode('');
            setStep('secret');
          }}
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (step === 'pass' && pass) {
    const eventDateLabel = pass.eventDate
      ? new Date(pass.eventDate).toLocaleString('fr-FR')
      : '';

    return (
      <div className="min-h-screen bg-background pb-8">
        <div className="px-6 pt-12">
          <p className="eyebrow mb-2">Votre carte d&apos;accès</p>
          <h1 className="font-serif italic text-3xl">{pass.eventTitle}</h1>
          <p className="font-mono text-[10px] tracking-widest text-muted-foreground mt-2 uppercase">
            {eventDateLabel}
            {pass.eventLocation ? ` · ${pass.eventLocation}` : ''}
          </p>

          <div className="mt-6">
            <OfficialAccessPassWeb
              accessLabel={pass.accessTypeLabel}
              eventTitle={pass.eventTitle}
              eventWhen={[eventDateLabel, pass.eventLocation].filter(Boolean).join(' · ')}
              holderName={pass.holderName}
              serial={pass.reference}
              qrPayload={pass.qrPayload}
            />
          </div>
          <div className="mt-6 space-y-2 rounded-2xl border border-border bg-surface p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Votre soirée</p>
            <p className="text-sm leading-relaxed text-foreground">
              {pass.holderName}, votre accès {pass.accessTypeLabel || 'Invité'} est prêt pour {pass.eventTitle}
              {eventDateLabel ? ` · ${eventDateLabel}` : ''}
              {pass.eventLocation ? ` · ${pass.eventLocation}` : ''}.
            </p>
            <p className="text-[9px] text-muted-foreground">Présentez le QR circulaire à l&apos;entrée.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="px-6 pt-12 max-w-md mx-auto">
        {step === 'welcome' ? (
          <div className="space-y-6">
            <div className="text-center">
              <p className="eyebrow mb-2">INVORA</p>
              <h1 className="font-serif italic text-3xl">Bienvenue</h1>
              <p className="text-sm text-muted-foreground mt-3">
                Vous avez reçu une invitation.
                <br />
                Récupérez votre accès sécurisé.
              </p>
            </div>

            <div className="rounded-2xl overflow-hidden border border-border bg-surface">
              {preview.coverUrl ? (
                <img
                  src={preview.coverUrl}
                  alt=""
                  className="w-full h-40 object-cover"
                />
              ) : (
                <div className="w-full h-40 bg-muted" />
              )}
              <div className="p-5 space-y-2">
                <p className="font-serif italic text-xl">{preview.title}</p>
                <p className="text-sm text-muted-foreground">📅 {date}</p>
                <p className="text-sm text-muted-foreground">🕐 {time}</p>
                {preview.location ? (
                  <p className="text-sm text-muted-foreground">📍 {preview.location}</p>
                ) : null}
              </div>
            </div>

            <button
              type="button"
              className="w-full py-3 rounded-xl bg-foreground text-background text-sm uppercase tracking-widest"
              onClick={() => setStep('secret')}
            >
              Continuer
            </button>
          </div>
        ) : null}

        {step === 'secret' ? (
          <div className="space-y-4">
            <h2 className="font-serif italic text-2xl">Code secret</h2>
            <p className="text-sm text-muted-foreground">
              Saisissez le code secret reçu avec votre Mother Card ou votre message d&apos;invitation.
            </p>
            <input
              type="text"
              className="w-full px-4 py-3 rounded-xl border border-border bg-surface text-center text-xl tracking-widest uppercase"
              placeholder="ABCD1234"
              value={secretCode}
              onChange={(e) => setSecretCode(e.target.value)}
              autoFocus
            />
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <button
              type="button"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-foreground text-background text-sm uppercase tracking-widest disabled:opacity-50"
              onClick={() => void onSubmitSecret()}
            >
              {busy ? 'Vérification…' : 'Continuer'}
            </button>
            <button
              type="button"
              className="w-full py-3 text-sm text-muted-foreground"
              onClick={() => setStep('welcome')}
            >
              Retour
            </button>
          </div>
        ) : null}

        {step === 'whatsapp' ? (
          <div className="space-y-4">
            <h2 className="font-serif italic text-2xl">Numéro WhatsApp</h2>
            <p className="text-sm text-muted-foreground">
              Numéro WhatsApp utilisé lors de votre inscription.
            </p>
            {firstName ? (
              <p className="text-sm text-[color:var(--color-gold,#c9a227)]">Bonjour {firstName}</p>
            ) : null}
            <input
              type="tel"
              className="w-full px-4 py-3 rounded-xl border border-border bg-surface"
              placeholder="+221 77 123 45 67"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              autoFocus
            />
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <button
              type="button"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-foreground text-background text-sm uppercase tracking-widest disabled:opacity-50"
              onClick={() => void onSubmitWhatsapp()}
            >
              {busy ? 'Récupération…' : 'Récupérer mon accès'}
            </button>
            <button
              type="button"
              className="w-full py-3 text-sm text-muted-foreground"
              onClick={() => {
                setStep('secret');
                setWhatsapp('');
                setError(null);
              }}
            >
              Modifier le code secret
            </button>
          </div>
        ) : null}

        <p className="text-[10px] text-muted-foreground text-center mt-8">
          Sécurisé par lien unique · code secret · numéro WhatsApp enregistré
        </p>
      </div>
    </div>
  );
}
