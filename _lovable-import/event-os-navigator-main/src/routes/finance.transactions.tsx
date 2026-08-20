import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Activity } from "lucide-react";

export const Route = createFileRoute("/finance/transactions")({
  head: () => ({ meta: [{ title: "Transactions — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Transactions" back="/finance"
      rows={[
        { Icon: Activity, title: "+45 000 FCFA", subtitle: "Vente Early Bird ×3", to: `/finance/transactions` },
        { Icon: Activity, title: "+25 000 FCFA", subtitle: "Vente Standard ×1", to: `/finance/transactions` },
        { Icon: Activity, title: "−500 000 FCFA", subtitle: "Retrait Wave", to: `/finance/transactions` },
        { Icon: Activity, title: "+150 000 FCFA", subtitle: "Vente VIP ×2", to: `/finance/transactions` },
      ]}
    />
  );
}
