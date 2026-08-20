import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { BadgeCheck, Users } from "lucide-react";

export const Route = createFileRoute("/public/team")({
  head: () => ({ meta: [{ title: "Rejoindre l\'équipe — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Rejoindre l\'équipe" back="/public"
      rows={[
        { Icon: Users, title: "Activer mon invitation", subtitle: "Vous avez été invité", to: `/public/team` },
        { Icon: BadgeCheck, title: "Mon rôle", subtitle: "Scanner", to: `/public/team` },
      ]}
    />
  );
}
