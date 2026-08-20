import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Settings, Shield } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/parametres")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/parametres" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Paramètres" back={`/evenements/${event.id}`}  
      eyebrow="Configuration" intro="Réglez votre événement."


      rows={[
        { Icon: Settings, title: "Informations", subtitle: "Titre, date, lieu", to: `/evenements/${event.id}/parametres` },
        { Icon: Shield, title: "Visibilité", subtitle: "Public ou privé", to: `/evenements/${event.id}/parametres` },
        { Icon: Settings, title: "Archiver l'événement", subtitle: "Action irréversible", to: `/evenements/${event.id}/parametres` },
      ]}
    />
  );
}
