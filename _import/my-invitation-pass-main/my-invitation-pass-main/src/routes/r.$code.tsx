import { createFileRoute } from "@tanstack/react-router";
import { ReferralOfferPage } from "@/components/ReferralOfferPage";

export const Route = createFileRoute("/r/$code")({
  head: () => ({
    meta: [
      { title: "INVORA — Réduction crédits partenaire" },
      {
        name: "description",
        content: "Profitez d’une réduction de 5 à 10 % sur vos crédits INVORA avec un code partenaire.",
      },
      { property: "og:title", content: "INVORA — Réduction crédits" },
      {
        property: "og:description",
        content: "Code partenaire : réduction sur vos achats de crédits INVORA.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ReferralRoute,
});

function ReferralRoute() {
  const { code } = Route.useParams();
  return <ReferralOfferPage code={code} />;
}
