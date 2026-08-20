import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/equipe/journal")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/equipe/journal" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Journal équipe" back={`/evenements/${event.id}/equipe`}  
      eyebrow="Activité" intro="Toutes les actions de votre équipe."


      rows={[
        { Icon: Activity, title: "Fatou a scanné un accès", subtitle: "il y a 2 min", to: `/evenements/${event.id}/equipe/journal` },
        { Icon: Activity, title: "Moussa a invité un membre", subtitle: "il y a 1h", to: `/evenements/${event.id}/equipe/journal` },
        { Icon: Activity, title: "Aïcha s'est connectée", subtitle: "Hier", to: `/evenements/${event.id}/equipe/journal` },
      ]}
    />
  );
}
