import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { BadgeCheck, Send, Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/invitations")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/invitations" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Invitations" back={`/evenements/${event.id}/preparer`} universe="inviter" bg="inviter"
      eyebrow="Distribution" intro="Envois et statuts."
      stat={[{ value: "12", label: "envoyés" }, { value: "8", label: "réclamés" }, { value: "4", label: "ouverts" }]}
      cta={{ label: "Nouvelle vague d'envois", to: `/evenements/${event.id}/mes-acces/distribute` }}
      rows={[
        { Icon: Send, title: "Envoyer maintenant", subtitle: "WhatsApp, email, SMS", to: `/evenements/${event.id}/mes-acces/distribute` },
        { Icon: Users, title: "Voir les invités", subtitle: "Statuts détaillés", to: `/evenements/${event.id}/invites` },
        { Icon: BadgeCheck, title: "Pass digitaux", subtitle: "Distribution des passes", to: `/evenements/${event.id}/pass-digitaux` },
      ]}
    />
  );
}
