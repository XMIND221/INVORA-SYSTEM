import { createFileRoute } from "@tanstack/react-router";
import { ComeWithMePage } from "@/components/ComeWithMePage";
import { loadComeWithMe } from "@/lib/invora";
import { isComeShareSearch, readVenueShareSearch } from "@/lib/venue-share-search";

export const Route = createFileRoute("/billetterie/$eventId/")({
  validateSearch: readVenueShareSearch,
  loader: ({ params }) => loadComeWithMe(params.eventId),
  head: ({ loaderData }) => {
    const title = loaderData?.venue?.title
      ? `INVORA — ${loaderData.venue.title}`
      : "INVORA — Viens avec moi";
    return {
      meta: [
        { title },
        { name: "description", content: loaderData?.venue?.location || title },
      ],
    };
  },
  component: BilletterieIndexRoute,
});

function BilletterieIndexRoute() {
  const { eventId } = Route.useParams();
  const { come, from } = Route.useSearch();
  const { venue, offers } = Route.useLoaderData();
  return (
    <ComeWithMePage
      eventId={eventId}
      come={isComeShareSearch({ come, from })}
      fromName={from}
      venue={venue}
      offers={offers}
    />
  );
}
