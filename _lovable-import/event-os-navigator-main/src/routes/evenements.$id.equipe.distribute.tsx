import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/equipe/distribute")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/equipe/distribute" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Distribution équipe" back={`/evenements/${event.id}/equipe`} universe="inviter" bg="inviter"
      eyebrow="Distribution" intro="Affectez des accès à vos membres."

      cta={{ label: "Affecter des accès", to: `/evenements/${event.id}/mes-acces/distribute` }}
      rows={[
        { Icon: Users, title: "Fatou Ndiaye", subtitle: "12 accès", to: `/evenements/${event.id}/equipe/distribute` },
        { Icon: Users, title: "Moussa Sarr", subtitle: "8 accès", to: `/evenements/${event.id}/equipe/distribute` },
        { Icon: Users, title: "Aïcha Touré", subtitle: "0 accès", to: `/evenements/${event.id}/equipe/distribute` },
      ]}
    />
  );
}
