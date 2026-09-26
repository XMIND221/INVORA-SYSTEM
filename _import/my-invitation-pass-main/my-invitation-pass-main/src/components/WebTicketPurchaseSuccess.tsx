import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getWebTicketPurchaseStatus } from "@/lib/web-ticket-checkout";
import { getDeviceId, rpc, venueAppDeepLink } from "@/lib/invora";

type Props = {
  eventId: string;
  attempt?: string;
  transactionId?: string;
};

type PassView = {
  reference: string;
  holderName: string;
  eventTitle: string;
  qrPayload: string;
};

export function WebTicketPurchaseSuccess({ eventId, attempt, transactionId }: Props) {
  const [statusText, setStatusText] = useState("Confirmation du paiement en cours…");
  const [pass, setPass] = useState<PassView | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!attempt && !transactionId) {
      setError("Référence de paiement manquante.");
      return;
    }

    let active = true;
    let tries = 0;
    const maxTries = 24;

    async function poll() {
      tries += 1;
      try {
        const status = await getWebTicketPurchaseStatus({ paymentAttemptId: attempt, transactionId });
        if (!active) return;

        if (status.reconciled && status.primaryTicketToken) {
          const raw = await rpc<Record<string, unknown> | null>(
            "get_digital_pass_by_reference",
            {
              p_reference: status.primaryTicketToken,
              p_device_id: getDeviceId(),
            },
          );
          if (raw && typeof raw === "object") {
            const event =
              raw.event && typeof raw.event === "object"
                ? (raw.event as Record<string, unknown>)
                : {};
            setPass({
              reference: String(raw.reference ?? status.primaryTicketToken),
              holderName: String(raw.holderName ?? "Visiteur"),
              eventTitle: String(event.title ?? "Votre accès INVORA"),
              qrPayload: String(raw.qrPayload ?? status.primaryTicketToken),
            });
            setStatusText("Paiement confirmé — voici votre accès.");
            return;
          }
        }

        if (status.attemptStatus === "failed" || status.paymentStatus === "failed") {
          setError("Le paiement a échoué. Aucun débit n'a été conservé.");
          return;
        }

        setStatusText("Nous attendons la confirmation PayTech…");
        if (tries < maxTries) {
          window.setTimeout(() => void poll(), 2500);
        } else {
          setError(
            "Le paiement prend plus de temps que prévu. Conservez votre reçu — votre carte apparaîtra dès confirmation.",
          );
        }
      } catch (e) {
        if (!active) return;
        if (tries < maxTries) {
          window.setTimeout(() => void poll(), 2500);
          return;
        }
        setError(e instanceof Error ? e.message : "Impossible de vérifier le paiement.");
      }
    }

    void poll();
    return () => {
      active = false;
    };
  }, [attempt, transactionId]);

  const deepLink = venueAppDeepLink(eventId, { come: true });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 pb-12 pt-10">
      <span className="text-xs font-semibold tracking-[0.28em] text-muted-foreground">
        INVORA · PAIEMENT
      </span>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">Achat confirmé</h1>
      <p className="mt-2 text-sm text-muted-foreground">{statusText}</p>

      {error ? <p className="mt-4 text-sm text-rose-400">{error}</p> : null}

      {pass ? (
        <section className="mt-6 rounded-3xl border border-border bg-muted/20 p-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Votre accès</p>
          <p className="mt-2 text-lg font-semibold text-foreground">{pass.eventTitle}</p>
          <p className="text-sm text-muted-foreground">{pass.holderName}</p>
          <p className="mt-2 text-xs text-muted-foreground">Réf. {pass.reference}</p>
          <p className="mt-4 break-all rounded-xl bg-background p-3 text-xs text-muted-foreground">
            QR · {pass.qrPayload}
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Présentez ce code à l&apos;entrée. Pour le conserver dans votre wallet, ouvrez INVORA
            avec le même téléphone.
          </p>
        </section>
      ) : null}

      <a
        href={deepLink}
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground"
      >
        Ouvrir dans INVORA
      </a>
      <Link
        to="/billetterie/$eventId/"
        params={{ eventId }}
        search={{ come: true }}
        className="mt-3 text-center text-sm text-muted-foreground underline-offset-2 hover:underline"
      >
        Retour au lieu
      </Link>
    </main>
  );
}
