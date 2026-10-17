import { useEffect, useState } from "react";
import { comeWithMeBanner, openedInsideWhatsApp, venueAppDeepLink, type PublicOffer, type PublicVenue } from "@/lib/invora";

type Props = {
  eventId: string;
  come?: boolean;
  fromName?: string | null;
  venue: PublicVenue | null;
  offers: PublicOffer[];
};

function formatFcfa(value: number): string {
  return `${Math.round(value).toLocaleString("fr-FR")} F`;
}

function venueFlagBullets(flags: Record<string, unknown> | null): string[] {
  if (!flags) return [];
  const out: string[] = [];
  if (flags.ticketsAtEntry === true) {
    const detail =
      typeof flags.ticketsAtEntryDetail === "string" ? flags.ticketsAtEntryDetail.trim() : "";
    out.push(
      detail ? `Tickets remis à l'entrée : ${detail}` : "Tickets ou bracelets remis à l'entrée",
    );
  }
  if (flags.cashOnSite === true) {
    out.push("Extras payables en espèces sur place");
  }
  if (typeof flags.physicalTicketing === "string" && flags.physicalTicketing.trim()) {
    out.push(`Guichet : ${flags.physicalTicketing.trim()}`);
  }
  if (typeof flags.multiStepAccess === "string" && flags.multiStepAccess.trim()) {
    out.push(flags.multiStepAccess.trim());
  }
  return out;
}

export function ComeWithMePage({ eventId, come, fromName, venue, offers }: Props) {
  const deepLink = venueAppDeepLink(eventId, { come: come ?? true, fromName });
  const title = venue?.title ?? "Un lieu sur INVORA";
  const who = fromName?.trim();
  const [inWhatsApp, setInWhatsApp] = useState(false);

  useEffect(() => {
    setInWhatsApp(openedInsideWhatsApp());
  }, []);

  function openInvora(event: React.MouseEvent) {
    event.preventDefault();
    window.location.href = deepLink;
    window.setTimeout(() => {
      const iframe = document.createElement("iframe");
      iframe.src = deepLink;
      iframe.style.display = "none";
      iframe.setAttribute("aria-hidden", "true");
      document.body.appendChild(iframe);
      window.setTimeout(() => iframe.remove(), 1500);
    }, 80);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 pb-12 pt-10">
      {venue?.coverUrl ? (
        <img
          src={venue.coverUrl}
          alt=""
          className="mb-6 h-48 w-full rounded-3xl object-cover"
        />
      ) : null}

      <span className="text-xs font-semibold tracking-[0.28em] text-muted-foreground">
        INVORA · LIEU
      </span>
      <div className="mt-2 flex items-center gap-3">
        {venue?.logoUrl ? (
          <img
            src={venue.logoUrl}
            alt=""
            className="h-14 w-14 shrink-0 rounded-xl border border-border bg-muted/30 object-contain p-1"
          />
        ) : null}
        <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
      </div>
      {venue?.location ? (
        <p className="mt-2 text-sm text-muted-foreground">{venue.location}</p>
      ) : null}
      {venue?.openingHours ? (
        <p className="mt-1 text-sm text-muted-foreground">{venue.openingHours}</p>
      ) : null}

      {come ? (
        <p className="mt-4 rounded-2xl border border-border bg-muted/40 p-3 text-sm leading-relaxed text-foreground">
          {comeWithMeBanner(title, who)}
        </p>
      ) : null}

      {venue?.description ? (
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{venue.description}</p>
      ) : null}

      {venue?.minPriceFcfa ? (
        <p className="mt-4 text-sm font-medium text-foreground">
          À partir de {formatFcfa(venue.minPriceFcfa)}
        </p>
      ) : null}

      {venue?.afterPurchaseInvora ? (
        <section className="mt-4 rounded-2xl border border-border bg-muted/30 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Après votre achat
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {venue.afterPurchaseInvora}
          </p>
        </section>
      ) : null}

      {venue?.onSiteOnly ? (
        <section className="mt-3 rounded-2xl border border-border bg-muted/20 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
            Sur place
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{venue.onSiteOnly}</p>
          {venueFlagBullets(venue.venueFlags).map((line) => (
            <p key={line} className="mt-1 text-xs text-muted-foreground">
              · {line}
            </p>
          ))}
        </section>
      ) : null}

      {offers.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2">
          {offers.slice(0, 6).map((offer) => (
            <li
              key={offer.id}
              className="flex items-center justify-between rounded-2xl border border-border px-3 py-2 text-sm"
            >
              <span className="text-foreground">{offer.name}</span>
              <span className="text-muted-foreground">{formatFcfa(offer.priceFcfa)}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {offers.length > 0 ? (
        <a
          href={`/billetterie/${encodeURIComponent(eventId)}/acheter`}
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          Acheter directement
        </a>
      ) : null}

      {inWhatsApp ? null : (
      <a
        href={deepLink}
        onClick={openInvora}
        className={`${offers.length > 0 ? "mt-3" : "mt-6"} inline-flex min-h-12 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground`}
      >
        Ouvrir dans INVORA
      </a>
      )}
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {inWhatsApp
          ? "Cette page reste dans WhatsApp. Récupérez l’accès ici."
          : offers.length > 0
          ? "Sans application : payez sur cette page. Avec INVORA : ouvrez l’app pour gérer vos accès."
          : "La réservation se fait dans l’app. Installe INVORA, puis rouvre ce lien."}
      </p>
    </main>
  );
}
