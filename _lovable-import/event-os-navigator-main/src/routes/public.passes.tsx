import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Ticket } from "lucide-react";

export const Route = createFileRoute("/public/passes")({
  head: () => ({ meta: [{ title: "Mes passes — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Mes passes" back="/public"
      rows={[
        { Icon: Ticket, title: "Pass Gala INVORA", subtitle: "VIP", to: `/wallet/gala-invora-2026` },
        { Icon: Ticket, title: "Pass Afro Vibes", subtitle: "Early Bird", to: `/wallet/afro-vibes-festival` },
      ]}
    />
  );
}
