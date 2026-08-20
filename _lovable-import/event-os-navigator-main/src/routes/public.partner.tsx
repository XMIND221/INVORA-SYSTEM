import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Handshake } from "lucide-react";

export const Route = createFileRoute("/public/partner")({
  head: () => ({ meta: [{ title: "Programme partenaire — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Programme partenaire" back="/public"
      rows={[
        { Icon: Handshake, title: "Devenir partenaire", subtitle: "Activer mon compte", to: `/public/partner` },
        { Icon: Handshake, title: "Conditions", subtitle: "15% de commission", to: `/public/partner` },
      ]}
    />
  );
}
