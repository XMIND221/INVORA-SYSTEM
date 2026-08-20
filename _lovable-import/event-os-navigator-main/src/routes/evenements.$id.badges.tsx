import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { BadgeCheck } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/badges")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/badges" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Badges" back={`/evenements/${event.id}/preparer`}  
      eyebrow="Configuration" intro="Badges staff et participants."


      rows={[
        { Icon: BadgeCheck, title: "Badge staff", subtitle: "Modèle officiel", to: `/evenements/${event.id}/badges` },
        { Icon: BadgeCheck, title: "Badge VIP", subtitle: "Doré", to: `/evenements/${event.id}/badges` },
        { Icon: BadgeCheck, title: "Badge participant", subtitle: "Standard", to: `/evenements/${event.id}/badges` },
      ]}
    />
  );
}
