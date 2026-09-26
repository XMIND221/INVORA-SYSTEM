import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  clampSeats,
  fetchCheckoutOffers,
  fetchPricingQuote,
  formatFcfa,
  initiateWebTicketPurchase,
  offerAvailability,
  type CheckoutOffer,
} from "@/lib/web-ticket-checkout";
import { toClaimPhone } from "@/lib/invora";
import type { PublicVenue } from "@/lib/invora";

type Props = {
  eventId: string;
  venue: PublicVenue | null;
  fromName?: string | null;
};

export function WebTicketCheckoutPage({ eventId, venue, fromName }: Props) {
  const [offers, setOffers] = useState<CheckoutOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [seatsById, setSeatsById] = useState<Record<string, number>>({});
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("+221");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [totalFcfa, setTotalFcfa] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    void fetchCheckoutOffers(eventId)
      .then((rows) => {
        if (!active) return;
        setOffers(rows);
        const initial: Record<string, number> = {};
        for (const offer of rows) {
          initial[offer.id] = 0;
        }
        if (rows[0] && offerAvailability(rows[0]) == null) {
          initial[rows[0].id] = 1;
        }
        setSeatsById(initial);
      })
      .catch((e) => {
        if (!active) return;
        setLoadError(e instanceof Error ? e.message : "Impossible de charger les offres.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [eventId]);

  const lines = useMemo(
    () =>
      offers
        .map((offer) => ({
          ticketTypeId: offer.id,
          seats: seatsById[offer.id] ?? 0,
          offer,
        }))
        .filter((row) => row.seats > 0),
    [offers, seatsById],
  );

  const cardCount = lines.reduce((sum, row) => sum + row.seats, 0);

  useEffect(() => {
    if (cardCount <= 0) {
      setTotalFcfa(0);
      return;
    }
    let active = true;
    void (async () => {
      let sum = 0;
      for (const row of lines) {
        const quote = await fetchPricingQuote(eventId, row.offer.priceFcfa, row.seats);
        sum += quote.clientTotalFcfa;
      }
      if (active) setTotalFcfa(sum);
    })().catch(() => {
      if (active) setTotalFcfa(0);
    });
    return () => {
      active = false;
    };
  }, [cardCount, eventId, lines]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (cardCount <= 0) {
      setSubmitError("Sélectionnez au moins une carte.");
      return;
    }
    if (!buyerName.trim() || !toClaimPhone(buyerPhone)) {
      setSubmitError("Nom et téléphone valides requis.");
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    try {
      const session = await initiateWebTicketPurchase({
        eventId,
        lines: lines.map((row) => ({ ticketTypeId: row.ticketTypeId, seats: row.seats })),
        buyerName,
        buyerPhone,
        buyerEmail,
      });
      if (session.free || !session.checkoutUrl) {
        const q = session.paymentAttemptId
          ? `?attempt=${encodeURIComponent(session.paymentAttemptId)}`
          : `?transactionId=${encodeURIComponent(session.transactionId)}`;
        window.location.href = `/billetterie/${encodeURIComponent(eventId)}/achat/success${q}`;
        return;
      }
      window.location.href = session.checkoutUrl;
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Paiement impossible.");
    } finally {
      setSubmitting(false);
    }
  }

  const title = venue?.title ?? "Achat INVORA";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 pb-12 pt-10">
      <Link
        to="/billetterie/$eventId/"
        params={{ eventId }}
        search={{ come: true, from: fromName ?? undefined }}
        className="mb-4 text-sm text-muted-foreground underline-offset-2 hover:underline"
      >
        ← Retour au lieu
      </Link>

      <span className="text-xs font-semibold tracking-[0.28em] text-muted-foreground">
        INVORA · ACHAT WEB
      </span>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Payez en ligne sans installer l&apos;application. Votre carte d&apos;accès s&apos;affichera
        ici après confirmation du paiement.
      </p>

      {venue?.afterPurchaseInvora ? (
        <p className="mt-4 rounded-2xl border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
          {venue.afterPurchaseInvora}
        </p>
      ) : null}

      {loading ? <p className="mt-6 text-sm text-muted-foreground">Chargement des offres…</p> : null}
      {loadError ? <p className="mt-6 text-sm text-rose-400">{loadError}</p> : null}

      {!loading && !loadError ? (
        <form onSubmit={(e) => void onSubmit(e)} className="mt-6 flex flex-col gap-4">
          <ul className="flex flex-col gap-2">
            {offers.map((offer) => {
              const blocked = offerAvailability(offer);
              const seats = seatsById[offer.id] ?? 0;
              return (
                <li
                  key={offer.id}
                  className="rounded-2xl border border-border px-3 py-3 text-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">{offer.name}</p>
                      <p className="text-muted-foreground">{formatFcfa(offer.priceFcfa)}</p>
                      {blocked ? (
                        <p className="mt-1 text-xs text-amber-500">{blocked}</p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-border"
                        disabled={!!blocked || seats <= 0}
                        onClick={() =>
                          setSeatsById((prev) => ({
                            ...prev,
                            [offer.id]: clampSeats(seats - 1, offer.remaining),
                          }))
                        }
                      >
                        −
                      </button>
                      <span className="min-w-6 text-center font-medium">{seats}</span>
                      <button
                        type="button"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-border"
                        disabled={!!blocked}
                        onClick={() =>
                          setSeatsById((prev) => ({
                            ...prev,
                            [offer.id]: clampSeats(seats + 1, offer.remaining),
                          }))
                        }
                      >
                        +
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Nom complet</span>
            <input
              className="rounded-xl border border-border bg-background px-3 py-2"
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Téléphone</span>
            <input
              className="rounded-xl border border-border bg-background px-3 py-2"
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              inputMode="tel"
              required
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted-foreground">Email (optionnel)</span>
            <input
              className="rounded-xl border border-border bg-background px-3 py-2"
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              type="email"
            />
          </label>

          {cardCount > 0 ? (
            <p className="text-sm font-medium text-foreground">
              Total estimé · {formatFcfa(totalFcfa)} ({cardCount} carte{cardCount > 1 ? "s" : ""})
            </p>
          ) : null}

          {submitError ? <p className="text-sm text-rose-400">{submitError}</p> : null}

          <button
            type="submit"
            disabled={submitting || cardCount <= 0}
            className="inline-flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {submitting ? "Redirection vers le paiement…" : "Payer maintenant"}
          </button>
        </form>
      ) : null}
    </main>
  );
}
