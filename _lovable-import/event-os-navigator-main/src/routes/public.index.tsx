import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { ScanLine, Ticket } from "lucide-react";

export const Route = createFileRoute("/public/")({
  head: () => ({ meta: [{ title: "INVORA — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="INVORA" back="/auth/enter"
      rows={[
        { Icon: Ticket, title: "Réclamer un accès", subtitle: "Avec votre code", to: `/public/claim` },
        { Icon: Ticket, title: "Retrouver mon billet", subtitle: "Par référence", to: `/public/ticket` },
        { Icon: ScanLine, title: "Scanner public", subtitle: "Pour staff", to: `/public/scanner` },
      ]}
    />
  );
}
