import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { OfficialAccessPassWeb } from '@/components/claim/OfficialAccessPassWeb';
import { ClaimInvitationGlass } from '@/components/claim/ClaimInvitationGlass';
import { ClaimSeatPickerWeb } from '@/components/claim/ClaimSeatPickerWeb';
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
  type DigitalPassView,
} from '@/services/guest-claim.service';
import {
  fetchPublicClaimPreview,
  formatClaimParts,
  type PublicClaimPreview,
} from '@/services/public-claim.service';
import { supabase } from '@/supabase/client';
import { useLiveEntryQr } from '@/hooks/useLiveEntryQr';
import { compactLiveQrPayload } from '@/lib/invora-medallion-qr';

type Step = 'welcome' | 'secret' | 'whatsapp' | 'pass';

function decodeBase64EventId(raw: string): string | null {
  try {
    const clean = decodeURIComponent(raw).replace(/^\/+|\/+$/g, '');
    if (!clean.startsWith('eyJ')) return null;
    const normalized = clean.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const json = JSON.parse(atob(normalized + pad)) as { eventId?: unknown };
    return typeof json?.eventId === 'string' && json.eventId.trim() ? json.eventId.trim() : null;
  } catch {
    return null;
  }
}

export default function InviteClaimBySlugPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const rawSlug = (() => {
    const fromBase64Path = decodeBase64EventId(location.pathname);
    if (fromBase64Path) return fromBase64Path;
    const param = slug?.trim();
    if (param && param.toLowerCase() !== 'i' && param.toLowerCase() !== 'pass') {
      return decodeBase64EventId(param) ?? param;
    }
    const segments = location.pathname
      .split('/')
      .map((s) => s.trim())
      .filter((s) => s && !['i', 'pass', 'invite', 'invora:', 'public', 'claim'].includes(s.toLowerCase()));
    const last = segments[segments.length - 1] ?? searchParams.get('ref')?.trim() ?? searchParams.get('event')?.trim() ?? '';
    return decodeBase64EventId(last) ?? last;
  })();
  const eventRef = decodeURIComponent(rawSlug);
  const codeFromLink = (searchParams.get('code') ?? '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();

  const [step, setStep] = useState<Step>('secret');
  const [preview, setPreview] = useState<PublicClaimPreview | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState<'not_found' | 'service_unavailable' | 'network' | null>(
    null,
  );
  const [secretCode, setSecretCode] = useState(codeFromLink);
  const [whatsapp, setWhatsapp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [phoneNotFound, setPhoneNotFound] = useState(false);
  const [secretInvalid, setSecretInvalid] = useState(false);
  const [pass, setPass] = useState<DigitalPassView | null>(null);
  const [eventCategory, setEventCategory] = useState<string | null>(null);
  // QR de porte signé (HMAC serveur) et renouvelé chaque minute : une capture
  // d'écran expire vite, et le QR ne peut pas être fabriqué à partir de la référence.
  const liveQr = useLiveEntryQr(pass?.publicToken ?? undefined);

  const eventKey = preview?.id ?? eventRef;
  const parsedWhatsapp = useMemo(() => parsePhoneIdentifier(whatsapp), [whatsapp]);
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

  useEffect(() => {
    if (step === 'pass' || phoneNotFound || secretInvalid) {
      window.scrollTo(0, 0);
    }
  }, [step, phoneNotFound, secretInvalid, pass]);

  useEffect(() => {
    const id = preview?.id;
    if (!id) {
      setEventCategory(null);
      return;
    }
    let cancelled = false;
    void supabase
      .from('events')
      .select('creative_category')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (!cancelled) setEventCategory(data?.creative_category ?? null);
      });
    return () => {
      cancelled = true;
    };
  }, [preview?.id]);

  async function onSubmitClaim() {
    setError(null);
    setPhoneNotFound(false);
    setSecretInvalid(false);

    const code = secretCode.trim();
    if (code.length < 4) {
      setError('Entrez la série indiquée au début de votre message.');
      return;
    }
    if (!parsedWhatsapp) {
      setError('Entrez un numéro WhatsApp valide (+221…).');
      return;
    }

    setBusy(true);
    try {
      const claimResult = await claimInviterGuestAccess(eventKey, code, parsedWhatsapp);
      if (!claimResult.ok) {
        if (claimResult.reason === 'phone_not_found') {
          setPhoneNotFound(true);
          return;
        }
        if (claimResult.reason === 'invalid_secret') {
          setSecretInvalid(true);
          return;
        }
        setError(guestClaimErrorMessage(claimResult.reason));
        return;
      }

      const digitalPass = await fetchDigitalPassByReference(claimResult.reference);
      setPass(
        digitalPass ?? {
          reference: claimResult.reference,
          signature: null,
          holderName: claimResult.firstName ?? 'Invité',
          accessTypeLabel: claimResult.accessTypeCode ?? 'Accès',
          qrPayload: claimResult.reference,
          eventTitle: preview?.title ?? 'Événement',
          eventDate: preview?.startsAt ?? null,
          eventLocation: preview?.location ?? null,
        },
      );
      setStep('pass');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Génération impossible.');
    } finally {
      setBusy(false);
    }
  }

  if (!eventRef) {
    return (
      <div className="min-h-screen bg-[#0B0E13] text-[#E9EBEF]">
        <NotFoundState title="Lien invalide" backTo="/" />
      </div>
    );
  }

  if (previewLoading) {
    return (
      <div className="min-h-screen bg-[#0B0E13] text-[#E9EBEF]">
        <LoadingPage />
      </div>
    );
  }

  if (!preview) {
    if (previewError === 'network' || previewError === 'service_unavailable') {
      return (
        <div className="min-h-screen bg-[#0B0E13] px-6 flex items-center text-[#E9EBEF]">
          <NetworkErrorState
            message="Impossible de charger l'invitation."
            onRetry={() => void loadPreview()}
          />
        </div>
      );
    }
    return (
      <div className="min-h-screen bg-[#0B0E13] text-[#E9EBEF]">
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
      <div className="min-h-screen bg-[#0B0E13] px-6 pt-16 max-w-md mx-auto text-[#E9EBEF]">
        <h1 className="text-2xl">Numéro introuvable.</h1>
        <p className="text-sm text-muted-foreground mt-4 leading-relaxed whitespace-pre-line">
          {PHONE_NOT_FOUND_DETAIL}
        </p>
        <button
          type="button"
          className="w-full mt-8 h-[52px] rounded-[22px] border border-[#D4AF37]/70 bg-[#10141B] text-sm tracking-wide text-[#E9EBEF]"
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
      <div className="min-h-screen bg-[#0B0E13] px-6 pt-16 max-w-md mx-auto text-[#E9EBEF]">
        <h1 className="text-2xl">Série introuvable</h1>
        <p className="text-sm text-muted-foreground mt-4">
          La série saisie ne correspond pas à ce message. Reprenez celle indiquée au début de l’invitation.
        </p>
        <button
          type="button"
          className="w-full mt-8 h-[52px] rounded-[22px] border border-[#D4AF37]/70 bg-[#10141B] text-sm tracking-wide text-[#E9EBEF]"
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
    const startsAt = pass.eventDate ?? preview.startsAt;
    const parts = formatClaimParts(startsAt);

    return (
      <div className="min-h-dvh bg-[#0B0E13] pb-28 text-[#E9EBEF]">
        <div className="mx-auto max-w-md space-y-4 px-4 pt-6">
          <OfficialAccessPassWeb
            accessLabel={pass.accessTypeLabel}
            eventTitle={pass.eventTitle || preview.title}
            eventWhen={parts?.when ?? ''}
            eventDate={parts?.when.split(' · ')[0] ?? ''}
            eventTime={parts?.time ?? ''}
            eventStartsAt={startsAt}
            eventLocation={pass.eventLocation || preview.location}
            eventDescription={preview.description}
            holderName={pass.holderName}
            reference={pass.reference}
            qrPayload={liveQr.payload ? compactLiveQrPayload(liveQr.payload) : pass.qrPayload || pass.reference}
            eventCategory={eventCategory}
          />
          <ClaimSeatPickerWeb eventKey={eventKey} whatsapp={parsedWhatsapp} />
        </div>
      </div>
    );
  }

  return (
    <div className="h-dvh overflow-hidden bg-[#0B0E13] text-[#E9EBEF]">
      <div className="mx-auto flex h-full max-w-md flex-col gap-3 px-4 py-3">
        <ClaimInvitationGlass
          title={preview.title}
          startsAt={preview.startsAt}
          location={preview.location}
          coverUrl={preview.coverUrl}
          compact
        />

        <form
          className="shrink-0 space-y-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            void onSubmitClaim();
          }}
        >
          <input
            type="text"
            className="h-11 w-full rounded-2xl border border-white/10 bg-[#161B24] px-4 text-center text-base uppercase tracking-[0.26em] text-[#E9EBEF] outline-none placeholder:text-xs placeholder:tracking-[0.14em] placeholder:text-[#6E7787]"
            placeholder="CODE / SÉRIE (EX. ABCD1234)"
            value={secretCode}
            onChange={(e) => setSecretCode(e.target.value.toUpperCase())}
            autoCapitalize="characters"
            autoCorrect="off"
          />
          <input
            type="tel"
            className="h-11 w-full rounded-2xl border border-white/10 bg-[#161B24] px-4 text-center text-base text-[#E9EBEF] outline-none placeholder:text-sm placeholder:text-[#6E7787]"
            placeholder="Numéro WhatsApp (+221 77 123 45 67)"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
          />
          {error ? (
            <p className="rounded-xl border border-[#E57373]/40 bg-[#E57373]/10 px-3 py-2 text-center text-xs leading-4 text-[#E57373]">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-[20px] border border-[#D4AF37]/70 bg-[#10141B] text-sm font-medium tracking-wide text-[#E9EBEF] disabled:opacity-50"
          >
            {busy ? 'Récupération…' : 'Voir mon accès'}
          </button>
        </form>
      </div>
    </div>
  );
}
