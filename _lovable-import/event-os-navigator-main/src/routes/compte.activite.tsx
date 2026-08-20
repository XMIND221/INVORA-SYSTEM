import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/compte/activite")({
  head: () => ({ meta: [{ title: "Activité — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Activité" back="/compte"
      rows={[
        { Icon: Activity, title: "Gala INVORA 2026", subtitle: "Distribution en cours", to: `/evenements/gala-invora-2026` },
        { Icon: Activity, title: "Afro Vibes", subtitle: "156 ventes", to: `/evenements/afro-vibes-festival` },
      ]}
    />
  );
}
