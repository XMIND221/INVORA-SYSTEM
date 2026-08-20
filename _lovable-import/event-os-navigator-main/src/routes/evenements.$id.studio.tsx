import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Megaphone, PaintbrushVertical, Send } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/studio")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/studio" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Studio Mother Card" back={`/evenements/${event.id}`}  
      eyebrow="Communication" intro="Diffusez votre Mother Card sur tous vos canaux."

      cta={{ label: "Voir la Mother Card", to: `/evenements/${event.id}` }}
      rows={[
        { Icon: Megaphone, title: "Annonce officielle", subtitle: "Publier sur vos réseaux", to: `/evenements/${event.id}/supports` },
        { Icon: PaintbrushVertical, title: "Supports visuels", subtitle: "Affiches, stories, QR", to: `/evenements/${event.id}/supports` },
        { Icon: Send, title: "Distribution", subtitle: "Inviter vos contacts", to: `/evenements/${event.id}/mes-acces/distribute` },
      ]}
    />
  );
}
