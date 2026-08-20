import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Handshake } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/partenaires")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/partenaires" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Partenaires" back={`/evenements/${event.id}/preparer`} universe="vendre" bg="vendre"
      eyebrow="Programme" intro="Vos partenaires et commissions."

      cta={{ label: "Générer un lien partenaire", to: `/public/partner` }}
      rows={[
        { Icon: Handshake, title: "Inviter un partenaire", subtitle: "Par lien d'affiliation", to: `/public/partner` },
        { Icon: Handshake, title: "Karim · Influenceur", subtitle: "12 ventes · 15%", to: `/evenements/${event.id}/partenaires` },
        { Icon: Handshake, title: "Studio Sahel", subtitle: "4 ventes · 10%", to: `/evenements/${event.id}/partenaires` },
      ]}
    />
  );
}
