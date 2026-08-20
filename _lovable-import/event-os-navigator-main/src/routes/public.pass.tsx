import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Ticket } from "lucide-react";

export const Route = createFileRoute("/public/pass")({
  head: () => ({ meta: [{ title: "Mon pass — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Mon pass" back="/public"
      rows={[
        { Icon: Ticket, title: "Afficher le QR", subtitle: "Ouvrir en plein écran", to: `/wallet/gala-invora-2026` },
      ]}
    />
  );
}
