import { useEffect, useState } from "react";
import { openedInsideWhatsApp, rpc } from "@/lib/invora";

type Offer = {
  valid?: boolean;
  code?: string;
  activityName?: string;
  category?: string;
  discountFromPct?: number;
  discountToPct?: number;
};

const CATEGORY: Record<string, string> = {
  traiteur: "Traiteur",
  restaurant: "Restaurant",
  agence_event: "Agence événementielle",
  photographe: "Photographe événementiel",
  animateur: "Animateur événementiel",
  hotel: "Hôtel",
  salle: "Salle de réception",
  conference: "Centre de conférence",
  coworking: "Coworking",
  agence_voyage: "Agence de voyage",
  agence_tourisme: "Agence de tourisme",
  guide: "Guide touristique",
};

export function ReferralOfferPage({ code }: { code: string }) {
  const clean = code.trim().toUpperCase();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [inWhatsApp, setInWhatsApp] = useState(false);

  useEffect(() => {
    setInWhatsApp(openedInsideWhatsApp());
  }, []);

  useEffect(() => {
    if (!clean) {
      setError("Lien incomplet.");
      return;
    }
    try {
      localStorage.setItem("invora_referral_code", clean);
    } catch {
      /* ignore */
    }
    rpc<Offer>("get_public_referral_offer", { p_code: clean })
      .then((row) => {
        setOffer(row);
        if (!row?.valid) setError("Ce code Parrainage n’est plus actif.");
      })
      .catch((e: unknown) => {
        setError(e instanceof Error ? e.message : "Lien indisponible.");
      });
  }, [clean]);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-4 px-6 text-center">
      <span className="text-lg font-semibold tracking-[0.35em] text-foreground">INVORA</span>
      {error ? (
        <p className="text-sm text-muted-foreground">{error}</p>
      ) : !offer ? (
        <p className="text-sm text-muted-foreground">Chargement du code…</p>
      ) : (
        <>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{offer.code}</p>
          <h1 className="text-xl font-semibold text-foreground">
            {offer.discountFromPct ?? 5}–{offer.discountToPct ?? 10} % sur vos crédits
          </h1>
          <p className="text-sm text-muted-foreground">
            {offer.activityName}
            {offer.category ? ` · ${CATEGORY[offer.category] ?? offer.category}` : ""}
          </p>
          <p className="text-sm text-muted-foreground">
            Ouvrez INVORA pour acheter des crédits avec cette réduction. Attribution 12 mois.
          </p>
          {inWhatsApp ? (
            <p className="text-sm text-muted-foreground">Cette offre reste ouverte dans WhatsApp.</p>
          ) : (
          <a
            href={`invora://r/${encodeURIComponent(offer.code ?? clean)}`}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Ouvrir dans INVORA
          </a>
          )}
        </>
      )}
    </main>
  );
}
