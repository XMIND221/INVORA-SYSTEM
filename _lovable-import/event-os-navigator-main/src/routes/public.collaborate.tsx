import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Users } from "lucide-react";

export const Route = createFileRoute("/public/collaborate")({
  head: () => ({ meta: [{ title: "Collaborer — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Collaborer" back="/public"
      rows={[
        { Icon: Users, title: "Accepter la collaboration", subtitle: "Vous avez été invité", to: `/public/collaborate` },
      ]}
    />
  );
}
