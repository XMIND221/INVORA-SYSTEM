import { createFileRoute } from "@tanstack/react-router";
import { ClaimPage } from "@/components/ClaimPage";

export const Route = createFileRoute("/i/$slug")({
  head: () => ({
    meta: [
      { title: "INVORA — Récupérer ma carte d'invitation" },
      {
        name: "description",
        content:
          "Récupérez votre carte d'invitation INVORA et son QR code directement depuis votre téléphone, sans installer l'application.",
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
  component: ClaimRoute,
});

function ClaimRoute() {
  const { slug } = Route.useParams();
  return <ClaimPage slug={slug} />;
}
