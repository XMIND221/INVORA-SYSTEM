import { createFileRoute } from "@tanstack/react-router";
import { ComeWithMePage } from "@/components/ComeWithMePage";
import { loadComeWithMe } from "@/lib/invora";
import { isComeShareSearch, readVenueShareSearch } from "@/lib/venue-share-search";

export const Route = createFileRoute("/explorer/etablissement/$eventId")({
  validateSearch: readVenueShareSearch,
  loader: ({ params }) => loadComeWithMe(params.eventId),
  head: ({ loaderData }) => {
    const title = loaderData?.venue?.title
      ? `INVORA — ${loaderData.venue.title}`
      : "INVORA — Viens avec moi";
    const description =
      loaderData?.venue?.description ||
      loaderData?.venue?.location ||
      "Un ami t’invite à découvrir un lieu sur INVORA.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        ...(loaderData?.venue?.coverUrl
          ? [{ property: "og:image", content: loaderData.venue.coverUrl }]
          : []),
      ],
    };
  },
  component: ExplorerVenueRoute,
});

function ExplorerVenueRoute() {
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
