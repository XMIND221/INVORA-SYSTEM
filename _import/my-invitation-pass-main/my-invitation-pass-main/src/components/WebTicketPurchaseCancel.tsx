import { Link } from "@tanstack/react-router";
import { venueAppDeepLink } from "@/lib/invora";

type Props = {
  eventId: string;
};

export function WebTicketPurchaseCancel({ eventId }: Props) {
  const deepLink = venueAppDeepLink(eventId, { come: true });

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col px-6 pb-12 pt-10">
      <span className="text-xs font-semibold tracking-[0.28em] text-muted-foreground">
        INVORA · PAIEMENT
      </span>
      <h1 className="mt-2 text-2xl font-semibold text-foreground">Paiement annulé</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Aucun débit n&apos;a été effectué. Vous pouvez réessayer depuis le web ou ouvrir INVORA.
      </p>

      <Link
        to="/billetterie/$eventId/acheter"
        params={{ eventId }}
        className="mt-6 inline-flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-medium text-primary-foreground"
      >
        Réessayer l&apos;achat web
      </Link>
      <a
        href={deepLink}
        className="mt-3 inline-flex min-h-12 items-center justify-center rounded-2xl border border-border px-4 text-sm font-medium text-foreground"
      >
        Ouvrir dans INVORA
      </a>
    </main>
  );
}
