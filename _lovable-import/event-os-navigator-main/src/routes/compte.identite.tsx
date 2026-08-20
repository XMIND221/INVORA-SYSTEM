import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Globe, Shield, User } from "lucide-react";

export const Route = createFileRoute("/compte/identite")({
  head: () => ({ meta: [{ title: "Identité INVORA — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Identité INVORA" back="/compte"
      rows={[
        { Icon: User, title: "INVORA ID", subtitle: "INV-AD-77124", to: `/compte/identite` },
        { Icon: Globe, title: "Slug public", subtitle: "amadou-diallo", to: `/compte/profil-public` },
        { Icon: Shield, title: "Vérification", subtitle: "Vérifié", to: `/compte/securite` },
      ]}
    />
  );
}
