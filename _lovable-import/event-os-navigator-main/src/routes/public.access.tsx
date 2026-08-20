import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/public/access")({
  head: () => ({ meta: [{ title: "Vérifier un accès — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Vérifier un accès" back="/public"
      rows={[
        { Icon: Shield, title: "Saisir le code", subtitle: "Recherche d\'invitation", to: `/public/access` },
      ]}
    />
  );
}
