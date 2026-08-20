import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/participants")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/participants" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Participants" back={`/evenements/${event.id}/preparer`} universe="vendre" bg="vendre"
      eyebrow="Acheteurs" intro="Liste des acheteurs et statut check-in."
      stat={[{ value: "156", label: "vendus" }, { value: "142", label: "check-in" }, { value: "14", label: "absents" }]}

      rows={[
        { Icon: Users, title: "Mariama Kane", subtitle: "VIP · check-in OK", to: `/evenements/${event.id}/participants` },
        { Icon: Users, title: "Ousmane Faye", subtitle: "Standard · en attente", to: `/evenements/${event.id}/participants` },
        { Icon: Users, title: "Awa Diallo", subtitle: "Early Bird · check-in OK", to: `/evenements/${event.id}/participants` },
      ]}
    />
  );
}
