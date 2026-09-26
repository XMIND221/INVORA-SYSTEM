import { createFileRoute } from "@tanstack/react-router";
import { WebTicketPurchaseSuccess } from "@/components/WebTicketPurchaseSuccess";

type SuccessSearch = {
  attempt?: string;
  transactionId?: string;
};

export const Route = createFileRoute("/billetterie/$eventId/achat/success")({
  validateSearch: (search: Record<string, unknown>): SuccessSearch => ({
    attempt: typeof search.attempt === "string" ? search.attempt : undefined,
    transactionId: typeof search.transactionId === "string" ? search.transactionId : undefined,
  }),
  component: BilletterieSuccessRoute,
});

function BilletterieSuccessRoute() {
  const { eventId } = Route.useParams();
  const { attempt, transactionId } = Route.useSearch();
  return (
    <WebTicketPurchaseSuccess
      eventId={eventId}
      attempt={attempt}
      transactionId={transactionId}
    />
  );
}
