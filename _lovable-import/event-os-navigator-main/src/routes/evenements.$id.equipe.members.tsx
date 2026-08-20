import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/equipe/members")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/equipe/members" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Membres" back={`/evenements/${event.id}/equipe`}  
      eyebrow="Équipe" intro="Membres actifs et invitations."

      cta={{ label: "Inviter un membre", to: `/public/team` }}
      rows={[
        { Icon: Users, title: "Fatou Ndiaye", subtitle: "Admin · actif", to: `/evenements/${event.id}/equipe/members` },
        { Icon: Users, title: "Moussa Sarr", subtitle: "Scanner · actif", to: `/evenements/${event.id}/equipe/members` },
        { Icon: Users, title: "Aïcha Touré", subtitle: "Standard · invité", to: `/evenements/${event.id}/equipe/members` },
      ]}
    />
  );
}
