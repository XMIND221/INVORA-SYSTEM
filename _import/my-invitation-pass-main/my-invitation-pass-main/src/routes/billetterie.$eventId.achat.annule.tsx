import { createFileRoute } from "@tanstack/react-router";
import { WebTicketPurchaseCancel } from "@/components/WebTicketPurchaseCancel";

export const Route = createFileRoute("/billetterie/$eventId/achat/annule")({
  component: BilletterieCancelRoute,
});

function BilletterieCancelRoute() {
  const { eventId } = Route.useParams();
  return <WebTicketPurchaseCancel eventId={eventId} />;
}
