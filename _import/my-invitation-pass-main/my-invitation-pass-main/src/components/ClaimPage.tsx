import { useEffect, useMemo, useRef, useState } from "react";
import {
  appDeepLink,
  formatPassDate,
  getDeviceId,
  messageFromError,
  pick,
  rpc,
  toClaimPhone,
  unwrap,
} from "@/lib/invora";
import { AccessCard, formatPassSerial, type Tier } from "@/components/AccessCard";
import { OpeningReveal, prefetchOpeningFamily, resolveOpeningFamily } from "@/components/MariageReveal";
import { PassStoryShell } from "@/components/PassStoryShell";
import { resolveAccessPassType } from "@/lib/access-pass-config";
import { captureElementPng } from "@/lib/capture-card";
import { qrToDataUrl } from "@/lib/compose-access-card";

type Step = "home" | "form" | "success";

type Preview = {
  title: string | undefined;
  venue: string | undefined;
  date: string | undefined;
};

type Pass = {
  qrPayload: string;
  firstName: string | undefined;
  accessType: string | undefined;
  eventTitle: string | undefined;
  dateLabel: string | undefined;
  location: string | undefined;
  coverUrl: string | undefined;
  reference: string | undefined;
  holderName: string | undefined;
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
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [revealDone, setRevealDone] = useState(false);

  const [saveHint, setSaveHint] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);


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
    if (!pass?.qrPayload) return;
    let active = true;
    setQrDataUrl(null);
    qrToDataUrl(pass.qrPayload)
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [pass]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    const cleanedPhone = toClaimPhone(phone);
    if (!secret.trim()) return setFormError("Entrez votre code secret.");
    if (cleanedPhone.length < 8) return setFormError("Entrez un numéro WhatsApp valide.");

    setSubmitting(true);
    const deviceId = getDeviceId();
    const secretCode = secret.trim().replace(/[^A-Za-z0-9]/g, "");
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
        eventTitle: pick(eventObj ?? undefined, ["title", "event_title", "name"]),
        dateLabel: formatPassDate(
          pick(eventObj ?? undefined, ["startsAt", "starts_at", "date"]),
        ),
        location: pick(eventObj ?? undefined, ["location", "venue", "place"]),
        coverUrl: pick(eventObj ?? undefined, ["coverUrl", "cover_url"]),
        reference: pick(result, ["reference", "publicToken", "passId"]),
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
    const accessHost = cardRef.current;
    const accessEl = accessHost?.querySelector("article") ?? accessHost;
    if (!accessEl) {
      setSaveHint("Capture d’écran : bouton latéral + volume haut, puis recadrez la carte.");
      return;
    }
    setSaveHint(null);
    setSaving(true);
    try {
      const accessBlob = await captureElementPng(accessEl);
      await shareBlob(accessBlob, "invora-acces.png", "Carte Accès INVORA");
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

    return (
      <PassStoryShell
        input={{
          eventTitle,
          dateLabel: pass.dateLabel || preview?.date || null,
          location: pass.location || preview?.venue || null,
          coverUrl: pass.coverUrl || null,
          holderName: pass.holderName || pass.firstName || null,
          accessTypeLabel: pass.accessType || null,
        }}
        card={
          <div className="flex w-full flex-col items-center gap-3">
            <div className="flex w-full items-center justify-end px-1">
              <a
                href={deepLink}
                onClick={openInvora}
                className="text-xs text-[rgba(245,236,216,0.55)] underline-offset-4 hover:underline"
              >
                J'ai INVORA
              </a>
            </div>
            <div
              ref={cardRef}
              className="access-card-scale"
              style={{
                width: 340,
                height: 580,
                textAlign: "left",
                maxWidth: "100%",
              }}
            >
              <AccessCard
                tier={resolveAccessPassType(pass.accessType || "Invité") as Tier}
                name={pass.holderName || pass.firstName || "Invité"}
                role={pass.accessType || "Invité"}
                serial={formatPassSerial(
                  resolveAccessPassType(pass.accessType || "Invité") as Tier,
                  pass.reference,
                )}
                eventName={eventTitle}
                eventDate={pass.dateLabel || preview?.date}
                qrDataUrl={qrDataUrl}
              />
            </div>
          </div>
        }
        cardActions={
          <div className="w-full space-y-3">
            <p className="text-center text-sm text-[rgba(245,236,216,0.65)]">
              Enregistrez la carte Accès affichée.
            </p>
            {saveHint ? <p className="text-center text-sm text-destructive">{saveHint}</p> : null}
            <button
              type="button"
              onClick={() => void saveImage()}
              disabled={saving}
              className="w-full rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground disabled:opacity-60"
            >
              {saving ? "Préparation…" : "Enregistrer la carte Accès"}
            </button>
            <a
              href={deepLink}
              onClick={openInvora}
              className="block w-full rounded-full border border-[rgba(245,236,216,0.25)] px-6 py-4 text-center text-base font-medium text-[#F5ECD8]"
            >
              Ouvrir dans l'app INVORA
            </a>
          </div>
        }
      />
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col gap-6 px-5 pb-14 pt-10">
      <header className="flex items-center justify-between">
        <img
          src="/brand/invora-logo-lockup.png"
          alt="INVORA"
          className="h-11 w-auto object-contain drop-shadow-[0_0_12px_rgba(255,240,184,0.4)]"
        />
        <a
          href={deepLink}
          onClick={openInvora}
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
        >
          J'ai INVORA
        </a>
      </header>

      <section className="rounded-3xl bg-card p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]">
        {loadingPreview ? (
          <p className="text-sm text-muted-foreground">Chargement de l'invitation…</p>
        ) : previewError ? (
          <p className="text-sm text-destructive">{previewError}</p>
        ) : (
          <>
            <p className="text-xs uppercase tracking-[0.25em] text-primary">Invitation</p>
            <h1 className="mt-2 text-2xl font-semibold leading-tight text-foreground">
              {preview?.title ?? "Événement"}
            </h1>
            <div className="mt-3 space-y-1 text-sm text-muted-foreground">
              {preview?.venue ? <p>{preview.venue}</p> : null}
              {preview?.date ? <p>{preview.date}</p> : null}
            </div>
          </>
        )}
      </section>

      {step === "home" ? (
        <section className="space-y-4">
          <button
            type="button"
            onClick={() => setStep("form")}
            className="w-full rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Récupérer ma carte ici
          </button>
          <a
            href={deepLink}
            onClick={openInvora}
            className="block w-full rounded-full border border-border px-6 py-4 text-center text-base font-medium text-foreground transition-colors hover:bg-card"
          >
            J'ai INVORA — ouvrir l'app
          </a>
        </section>
      ) : null}

      {step === "form" ? (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl bg-card p-6">
          <div className="space-y-2">
            <label htmlFor="secret" className="text-sm text-muted-foreground">
              Code secret
            </label>
            <input
              id="secret"
              value={secret}
              onChange={(e) => setSecret(e.target.value)}
              autoComplete="one-time-code"
              maxLength={64}
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-primary"
              placeholder="Code reçu de l'organisateur"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="phone" className="text-sm text-muted-foreground">
              Numéro WhatsApp
            </label>
            <input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              maxLength={20}
              className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-base text-foreground outline-none focus:border-primary"
              placeholder="+221 77 000 00 00"
            />
          </div>
          {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Vérification…" : "Valider"}
          </button>
          <button
            type="button"
            onClick={() => setStep("home")}
            className="w-full text-sm text-muted-foreground"
          >
            Retour
          </button>
        </form>
      ) : null}
    </main>
  );
}
