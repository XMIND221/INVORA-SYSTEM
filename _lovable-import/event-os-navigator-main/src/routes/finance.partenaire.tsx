import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Activity, Handshake } from "lucide-react";

export const Route = createFileRoute("/finance/partenaire")({
  head: () => ({ meta: [{ title: "Partenaire — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Partenaire" back="/finance"
      rows={[
        { Icon: Handshake, title: "Mon programme", subtitle: "Inviter des partenaires", to: `/finance/partenaire` },
        { Icon: Activity, title: "Commissions perçues", subtitle: "120 000 FCFA", to: `/finance/partenaire` },
        { Icon: Handshake, title: "Liens d\'affiliation", subtitle: "3 actifs", to: `/finance/partenaire` },
      ]}
    />
  );
}
