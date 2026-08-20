import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Mail, Ticket } from "lucide-react";

export const Route = createFileRoute("/public/ticket")({
  head: () => ({ meta: [{ title: "Retrouver mon billet — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Retrouver mon billet" back="/public"
      rows={[
        { Icon: Ticket, title: "Référence billet", subtitle: "Saisir votre numéro", to: `/public/ticket` },
        { Icon: Mail, title: "Email d\'achat", subtitle: "Recherche par email", to: `/public/ticket` },
      ]}
    />
  );
}
