import { createFileRoute } from "@tanstack/react-router";
import { ClaimPage } from "@/components/ClaimPage";
import { MissingSlug } from "@/components/MissingSlug";

type Search = { ref?: string };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): Search =>
    typeof search['ref'] === "string" && search['ref'] ? { ref: search['ref'] } : {},
  head: () => ({
    meta: [
      { title: "INVORA — Récupérer ma carte d'invitation" },
      {
        name: "description",
        content:
          "Ouvrez votre lien d'invitation INVORA pour récupérer votre carte et son QR code, sans installer l'application.",
      },
      { property: "og:title", content: "INVORA — Récupérer ma carte d'invitation" },
      {
        property: "og:description",
        content: "Votre carte d'invitation et son QR code, sans installation.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { ref } = Route.useSearch();
  if (!ref) return <MissingSlug />;
  return <ClaimPage slug={ref} />;
}
