import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Activity, Wallet } from "lucide-react";

export const Route = createFileRoute("/finance/retraits")({
  head: () => ({ meta: [{ title: "Retraits — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Retraits" back="/finance"
      rows={[
        { Icon: Wallet, title: "Demander un retrait", subtitle: "Wave, Orange Money, virement", to: `/finance/retraits` },
        { Icon: Activity, title: "Retrait #1024", subtitle: "500 000 FCFA · Confirmé", to: `/finance/retraits` },
        { Icon: Activity, title: "Retrait #1023", subtitle: "250 000 FCFA · En cours", to: `/finance/retraits` },
      ]}
    />
  );
}
