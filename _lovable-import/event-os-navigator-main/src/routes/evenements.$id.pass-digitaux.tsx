import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/pass-digitaux")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/pass-digitaux" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Pass digitaux" back={`/evenements/${event.id}/preparer`} universe="inviter" bg="inviter"
      eyebrow="Distribution" intro="Vos pass digitaux générés."

      cta={{ label: "Distribuer les pass", to: `/evenements/${event.id}/mes-acces/distribute` }}
      rows={[
        { Icon: BadgeCheck, title: "Pass VIP", subtitle: "20 émis · 6 actifs", to: `/evenements/${event.id}/pass-digitaux` },
        { Icon: BadgeCheck, title: "Pass Standard", subtitle: "20 émis · 2 actifs", to: `/evenements/${event.id}/pass-digitaux` },
      ]}
    />
  );
}
