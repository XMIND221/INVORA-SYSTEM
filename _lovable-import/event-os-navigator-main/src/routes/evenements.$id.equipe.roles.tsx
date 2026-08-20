import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/equipe/roles")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/equipe/roles" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Rôles" back={`/evenements/${event.id}/equipe`}  
      eyebrow="Permissions" intro="Définissez les rôles disponibles."


      rows={[
        { Icon: BadgeCheck, title: "Admin", subtitle: "Tous les droits", to: `/evenements/${event.id}/equipe/roles` },
        { Icon: BadgeCheck, title: "Scanner", subtitle: "Scan uniquement", to: `/evenements/${event.id}/equipe/roles` },
        { Icon: BadgeCheck, title: "Standard", subtitle: "Lecture seule", to: `/evenements/${event.id}/equipe/roles` },
      ]}
    />
  );
}
