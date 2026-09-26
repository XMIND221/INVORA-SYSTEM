import { createFileRoute } from "@tanstack/react-router";
import { WebTicketCheckoutPage } from "@/components/WebTicketCheckoutPage";
import { loadComeWithMe } from "@/lib/invora";
import { isComeShareSearch, readVenueShareSearch } from "@/lib/venue-share-search";

export const Route = createFileRoute("/billetterie/$eventId/acheter")({
  validateSearch: readVenueShareSearch,
  loader: ({ params }) => loadComeWithMe(params.eventId),
  component: BilletterieCheckoutRoute,
});

function BilletterieCheckoutRoute() {
  const { eventId } = Route.useParams();
  const { from } = Route.useSearch();
  const { venue } = Route.useLoaderData();
  return (
    <WebTicketCheckoutPage eventId={eventId} venue={venue} fromName={from} />
  );
}
