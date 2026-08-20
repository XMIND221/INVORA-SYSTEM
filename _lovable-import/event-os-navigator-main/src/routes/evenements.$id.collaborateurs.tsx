import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Activity, BadgeCheck, Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/collaborateurs")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/collaborateurs" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Collaborateurs" back={`/evenements/${event.id}`}  
      eyebrow="Équipe" intro="Donnez des missions à votre équipe."

      cta={{ label: "Inviter un membre", to: `/public/team` }}
      rows={[
        { Icon: Users, title: "Membres", subtitle: "3 collaborateurs", to: `/evenements/${event.id}/equipe/members` },
        { Icon: BadgeCheck, title: "Rôles", subtitle: "Permissions par rôle", to: `/evenements/${event.id}/equipe/roles` },
        { Icon: Activity, title: "Journal", subtitle: "Activité équipe", to: `/evenements/${event.id}/equipe/journal` },
      ]}
    />
  );
}
