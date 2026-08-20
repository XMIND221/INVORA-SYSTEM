import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Bell, Globe, Settings } from "lucide-react";

export const Route = createFileRoute("/compte/preferences")({
  head: () => ({ meta: [{ title: "Préférences — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Préférences" back="/compte"
      rows={[
        { Icon: Globe, title: "Langue", subtitle: "Français", to: `/compte/preferences` },
        { Icon: Bell, title: "Notifications push", subtitle: "Activées", to: `/compte/preferences` },
        { Icon: Settings, title: "Apparence", subtitle: "Sombre", to: `/compte/preferences` },
      ]}
    />
  );
}
