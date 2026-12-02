import { useEffect, useMemo, useRef, useState } from "react";
import {
  appDeepLink,
  formatPassDate,
  openedInsideWhatsApp,
  getDeviceId,
  messageFromError,
  pick,
  rpc,
  toClaimPhone,
  unwrap,
} from "@/lib/invora";
import { ClaimCoverShell, ClaimGuestExperience } from "@/components/ClaimGuestExperience";
import { ClaimSeatPicker } from "@/components/ClaimSeatPicker";
import { OpeningReveal, prefetchOpeningFamily, resolveOpeningFamily } from "@/components/MariageReveal";
import { captureElementPng } from "@/lib/capture-card";

type Step = "home" | "secret" | "whatsapp" | "success";

type Preview = {
  title: string | undefined;
  venue: string | undefined;
  date: string | undefined;
  coverUrl: string | undefined;
};

type Pass = {
  qrPayload: string;
  firstName: string | undefined;
  accessType: string | undefined;
  accessTypeCode: string | undefined;
  eventTitle: string | undefined;
  dateLabel: string | undefined;
  location: string | undefined;
  coverUrl: string | undefined;
  reference: string | undefined;
  holderName: string | undefined;
  whatsapp: string | undefined;
};

export function ClaimPage({ slug }: { slug: string }) {
  const [step, setStep] = useState<Step>("home");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(true);

  const [secret, setSecret] = useState("");
  const [phone, setPhone] = useState("+221");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [pass, setPass] = useState<Pass | null>(null);
  const [seatLabel, setSeatLabel] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [revealDone, setRevealDone] = useState(false);

  const [saveHint, setSaveHint] = useState<string | null>(null);
  const [inWhatsApp, setInWhatsApp] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const stepRef = useRef(step);
  stepRef.current = step;

  useEffect(() => {
    setInWhatsApp(openedInsideWhatsApp());
  }, []);


  const deepLink = useMemo(() => appDeepLink(slug), [slug]);

  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get("code");
      if (code?.trim()) {
        setSecret(code.trim().replace(/[^A-Za-z0-9]/g, "").toUpperCase());
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingPreview(true);
    setPreviewError(null);
    rpc<Record<string, unknown> | Record<string, unknown>[]>("get_public_claim_preview", {
      p_key: slug,
    })
      .then((raw) => {
        if (!active) return;
        const data = unwrap(raw);
        if (!data || data.found === false) {
          setPreviewError("Invitation introuvable.");
          return;
        }
        setPreview({
          title: pick(data, ["title", "event_title", "name", "event_name"]),
          venue: pick(data, ["venue", "location", "place", "venue_name", "address"]),
          date: formatPassDate(
            pick(data, ["startsAt", "starts_at", "date", "event_date", "start_date"]),
          ),
          coverUrl: pick(data, ["coverUrl", "cover_url"]),
        });
      })
      .catch((e) => active && setPreviewError(messageFromError(e)))
      .finally(() => active && setLoadingPreview(false));
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!preview?.title) return;
    prefetchOpeningFamily(resolveOpeningFamily(preview.title));
  }, [preview?.title]);

  useEffect(() => {
    let active = true;
    rpc<Record<string, unknown>>("resume_guest_claim", {
      p_event_key: slug,
      p_device_id: getDeviceId(),
    })
      .then(async (raw) => {
        if (!active) return;
        const resumed = unwrap(raw);
        if (!resumed || resumed.ok !== true) return;
        const reference = pick(resumed, ["reference", "publicToken", "passId"]);
        if (!reference) return;
        const result =
          unwrap(
            await rpc<Record<string, unknown> | Record<string, unknown>[]>(
              "get_digital_pass_by_reference",
              { p_reference: reference, p_device_id: getDeviceId() },
            ),
          ) ?? resumed;
        const qrPayload = pick(result, ["qrPayload", "qr_payload", "qr", "payload"]);
        if (!qrPayload || !active || stepRef.current !== "home") return;
        const eventObj =
          result.event && typeof result.event === "object"
            ? (result.event as Record<string, unknown>)
            : null;
        setPass({
          qrPayload,
          firstName: pick(resumed, ["firstName", "first_name"]) || pick(result, ["firstName", "holderName"]),
          holderName: pick(resumed, ["holderName"]) || pick(result, ["holderName", "firstName"]),
          accessType: pick(result, ["accessTypeLabel", "accessType", "access_type"]),
          accessTypeCode: pick(resumed, ["accessTypeCode", "access_type_code"]),
          eventTitle: pick(eventObj ?? undefined, ["title", "event_title", "name"]),
          dateLabel: formatPassDate(pick(eventObj ?? undefined, ["startsAt", "starts_at", "date"])),
          location: pick(eventObj ?? undefined, ["location", "venue", "place"]),
          coverUrl: pick(eventObj ?? undefined, ["coverUrl", "cover_url"]) || pick(result, ["coverUrl"]),
          reference: pick(result, ["reference", "publicToken", "passId"]) || reference,
          whatsapp: pick(resumed, ["whatsapp", "guest_phone"]),
        });
        setRevealDone(true);
        setStep("success");
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [slug]);

  async function continueSecret(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const secretCode = secret.trim().replace(/[^A-Za-z0-9]/g, "");
    if (secretCode.length < 4) {
      setFormError("Entrez le code secret reçu avec votre invitation.");
      return;
    }
    setSubmitting(true);
    try {
      const verify = unwrap(
        await rpc<Record<string, unknown> | Record<string, unknown>[]>(
          "verify_event_claim_secret",
          {
            p_event_key: slug,
            p_secret_code: secretCode,
          },
        ),
      );
      if (!verify || verify.ok !== true) {
        throw new Error(String(verify?.reason || "invalid_secret"));
      }
      setSecret(secretCode);
      setStep("whatsapp");
    } catch (err) {
      setFormError(messageFromError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function submitClaim(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const cleanedPhone = toClaimPhone(phone);
    const secretCode = secret.trim().replace(/[^A-Za-z0-9]/g, "");
    if (secretCode.length < 4) return setFormError("Entrez votre code secret.");
    if (cleanedPhone.length < 8) return setFormError("Entrez un numéro WhatsApp valide.");

    setSubmitting(true);
    const deviceId = getDeviceId();
    try {
      const claimed = unwrap(
        await rpc<Record<string, unknown> | Record<string, unknown>[]>(
          "claim_inviter_guest_access",
          {
            p_event_key: slug,
            p_secret_code: secretCode,
            p_whatsapp: cleanedPhone,
            p_device_id: deviceId,
          },
        ),
      );
      if (!claimed || claimed.ok !== true) {
        throw new Error(String(claimed?.reason || "unknown"));
      }

      let result: Record<string, unknown> | null = claimed;
      const reference = pick(claimed, ["reference", "pass_reference", "ref", "code"]);
      if (reference) {
        try {
          result =
            unwrap(
              await rpc<Record<string, unknown> | Record<string, unknown>[]>(
                "get_digital_pass_by_reference",
                { p_reference: reference, p_device_id: deviceId },
              ),
            ) ?? claimed;
        } catch {
          result = claimed;
        }
      }

      const qrPayload = pick(result, ["qrPayload", "qr_payload", "qr", "payload"]);
      if (!qrPayload) {
        setFormError(messageFromError(result));
        return;
      }
      const eventObj =
        result.event && typeof result.event === "object"
          ? (result.event as Record<string, unknown>)
          : null;
      setPass({
        qrPayload,
        firstName: pick(result, [
          "firstName",
          "first_name",
          "holderName",
          "guest_first_name",
          "name",
        ]),
        holderName: pick(result, ["holderName", "firstName", "name"]),
        accessType: pick(result, [
          "accessTypeLabel",
          "accessType",
          "access_type",
        ]),
        accessTypeCode: pick(result, [
          "accessTypeCode",
          "access_type_code",
          "ticket_type",
        ]),
        eventTitle: pick(eventObj ?? undefined, ["title", "event_title", "name"]),
        dateLabel: formatPassDate(
          pick(eventObj ?? undefined, ["startsAt", "starts_at", "date"]),
        ),
        location: pick(eventObj ?? undefined, ["location", "venue", "place"]),
        coverUrl:
          pick(eventObj ?? undefined, ["coverUrl", "cover_url"]) ||
          pick(result, ["coverUrl", "cover_url"]),
        reference: pick(result, ["reference", "publicToken", "passId"]),
        whatsapp: cleanedPhone,
      });
      setStep("success");
    } catch (err) {
      setFormError(messageFromError(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function shareBlob(blob: Blob, filename: string, title: string) {
    const file = new File([blob], filename, { type: "image/png" });
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
    };
    if (typeof nav.share === "function") {
      const payload: ShareData = { title, files: [file] };
      if (!nav.canShare || nav.canShare(payload)) {
        await nav.share(payload);
        return true;
      }
    }
    if (openedInsideWhatsApp()) return false;
    const url = URL.createObjectURL(blob);
    const opened = window.open(url, "_blank");
    if (!opened) {
      window.location.href = url;
    } else {
      window.setTimeout(() => URL.revokeObjectURL(url), 8000);
    }
    return true;
  }

  async function saveImage() {
    const accessEl = cardRef.current;
    if (!accessEl) {
      setSaveHint("Capture d’écran : bouton latéral + volume haut, puis recadrez la carte.");
      return;
    }
    setSaveHint(null);
    setSaving(true);
    try {
      const accessBlob = await captureElementPng(
        accessEl,
        pass.coverUrl || preview?.coverUrl || null,
      );
      const shared = await shareBlob(accessBlob, "invora-acces.png", "Carte Accès INVORA");
      if (!shared) {
        setSaveHint("Capture d’écran : bouton latéral + volume haut, puis recadrez la carte.");
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
      setSaveHint("Capture d’écran : bouton latéral + volume haut, puis recadrez la carte.");
    } finally {
      setSaving(false);
    }
  }

  function openInvora(event: React.MouseEvent) {
    event.preventDefault();
    const link = deepLink;
    window.location.href = link;
    window.setTimeout(() => {
      const iframe = document.createElement("iframe");
      iframe.src = link;
      iframe.style.display = "none";
      iframe.setAttribute("aria-hidden", "true");
      document.body.appendChild(iframe);
      window.setTimeout(() => iframe.remove(), 1500);
    }, 80);
  }

  if (step === "success" && pass) {
    const eventTitle = pass.eventTitle || preview?.title || "Événement";
    const openingFamily = resolveOpeningFamily(eventTitle);
    if (openingFamily && !revealDone) {
      return (
        <OpeningReveal
          family={openingFamily}
          guestLabel={pass.firstName ? `Bienvenue ${pass.firstName}` : null}
          onComplete={() => setRevealDone(true)}
        />
      );
    }

    const eventWhen = pass.dateLabel || preview?.date || "";
    const eventWhere = pass.location || preview?.venue || "";
    const holderName = pass.holderName || pass.firstName || "Invité";
    const appLink = inWhatsApp ? null : (
      <a href={deepLink} onClick={openInvora} className="claim-btn-secondary">
        J'ai INVORA — ouvrir l'app
      </a>
    );

    return (
      <ClaimGuestExperience
        accessLabel={pass.accessType || "Invité"}
        eventTitle={eventTitle}
        eventWhen={eventWhen}
        eventWhere={eventWhere}
        holderName={holderName}
        serial={pass.reference || pass.qrPayload}
        qrPayload={pass.qrPayload}
        story={{
          eventTitle,
          dateLabel: eventWhen || null,
          location: eventWhere || null,
          coverUrl: pass.coverUrl || preview?.coverUrl || null,
          holderName,
          accessTypeLabel: pass.accessType || null,
        }}
        cardRef={cardRef}
        appLink={appLink}
        seatLabel={seatLabel}
        seatPicker={
          <ClaimSeatPicker
            eventKey={slug}
            accessCode={pass.accessTypeCode}
            whatsapp={pass.whatsapp}
            onSeat={setSeatLabel}
          />
        }
        actions={
          <div className="w-full space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              Enregistrez la carte Accès affichée.
            </p>
            {saveHint ? <p className="text-center text-sm text-destructive">{saveHint}</p> : null}
            <button
              type="button"
              onClick={() => void saveImage()}
              disabled={saving}
              className="claim-btn disabled:opacity-40"
            >
              {saving ? "Préparation…" : "Enregistrer la carte Accès"}
            </button>
            {appLink}
          </div>
        }
      />
    );
  }

  return (
    <ClaimCoverShell
      coverUrl={preview?.coverUrl}
      className="invora-claim mx-auto flex w-full max-w-md flex-col gap-6 px-5 pb-14 pt-10"
    >
      <img
        src="/brand/invora-symbole-transparent.png"
        alt="INVORA"
        className="mx-auto h-14 w-auto object-contain"
      />

      {step !== "whatsapp" ? (
        <section className="rounded-2xl border border-border bg-card p-4">
          {loadingPreview ? (
            <p className="text-sm text-muted-foreground">Chargement de votre invitation…</p>
          ) : previewError ? (
            <p className="text-sm text-destructive">{previewError}</p>
          ) : (
            <>
              <p className="claim-kicker text-xs uppercase tracking-[0.22em]">Invitation</p>
              <h1 className="mt-2 text-lg font-semibold leading-tight text-foreground">
                {preview?.title ?? "Événement"}
              </h1>
              <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                {preview?.venue ? <p>{preview.venue}</p> : null}
                {preview?.date ? <p>{preview.date}</p> : null}
              </div>
            </>
          )}
        </section>
      ) : null}

      {step === "home" ? (
        <section className="space-y-3">
          <button type="button" onClick={() => setStep("secret")} className="claim-btn">
            Récupérer ma carte ici
          </button>
          {inWhatsApp ? null : (
          <a href={deepLink} onClick={openInvora} className="claim-btn-secondary">
            J'ai INVORA — ouvrir l'app
          </a>
          )}
        </section>
      ) : null}

      {step === "secret" ? (
        <form onSubmit={continueSecret} className="space-y-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Code secret</h1>
          <p className="text-sm leading-5 text-muted-foreground">
            Saisissez le code secret reçu avec votre invitation sur WhatsApp.
          </p>
          <input
            id="secret"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            autoComplete="one-time-code"
            autoCapitalize="characters"
            maxLength={64}
            className="w-full rounded-xl border border-border bg-card px-4 py-3 text-center text-[22px] uppercase tracking-[0.12em] text-foreground outline-none focus:border-[#E4703A]"
            placeholder="ABCD1234"
          />
          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
          <button type="submit" disabled={submitting} className="claim-btn">
            {submitting ? "Vérification…" : "Continuer"}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setStep("home");
            }}
            className="w-full text-sm text-muted-foreground"
          >
            Retour
          </button>
        </form>
      ) : null}

      {step === "whatsapp" ? (
        <form onSubmit={submitClaim} className="space-y-4">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Numéro WhatsApp</h1>
          <p className="text-sm leading-5 text-muted-foreground">
            Entrez le WhatsApp que l’organisateur a enregistré pour vous.
            <br />
            Format Sénégal : +221 77 123 45 67
          </p>
          <input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            maxLength={20}
            className="w-full rounded-xl border border-border bg-card px-4 py-3 text-lg text-foreground outline-none focus:border-[#E4703A]"
            placeholder="+221 77 123 45 67"
          />
          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
          <button type="submit" disabled={submitting} className="claim-btn">
            {submitting ? "Récupération…" : "Récupérer mon accès"}
          </button>
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setStep("secret");
            }}
            className="claim-btn-secondary"
          >
            Modifier le code secret
          </button>
        </form>
      ) : null}

      <p className="text-center text-xs text-muted-foreground">
        Sécurisé par lien unique · code secret · numéro WhatsApp enregistré
      </p>
    </ClaimCoverShell>
  );
}
