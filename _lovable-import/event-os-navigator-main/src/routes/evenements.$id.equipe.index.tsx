import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Activity, BadgeCheck, Send, Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/equipe/")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/equipe/" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Équipe" back={`/evenements/${event.id}/preparer`}  
      eyebrow="Équipe" intro="Vue d'ensemble de votre équipe."

      cta={{ label: "Inviter un membre", to: `/public/team` }}
      rows={[
        { Icon: Users, title: "Membres", subtitle: "3 actifs", to: `/evenements/${event.id}/equipe/members` },
        { Icon: BadgeCheck, title: "Rôles", subtitle: "Permissions", to: `/evenements/${event.id}/equipe/roles` },
        { Icon: Activity, title: "Journal", subtitle: "Historique actions", to: `/evenements/${event.id}/equipe/journal` },
        { Icon: Send, title: "Distribution équipe", subtitle: "Affecter des accès", to: `/evenements/${event.id}/equipe/distribute` },
      ]}
    />
  );
}
