import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/compte/historique")({
  head: () => ({ meta: [{ title: "Historique — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Historique" back="/compte"
      rows={[
        { Icon: Activity, title: "Connexion", subtitle: "il y a 2 min", to: `/compte/historique` },
        { Icon: Activity, title: "Mother Card publiée", subtitle: "Hier", to: `/compte/historique` },
        { Icon: Activity, title: "Retrait demandé", subtitle: "12 nov", to: `/compte/historique` },
      ]}
    />
  );
}
