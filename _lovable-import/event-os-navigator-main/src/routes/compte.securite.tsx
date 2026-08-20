import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/compte/securite")({
  head: () => ({ meta: [{ title: "Sécurité — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Sécurité" back="/compte"
      rows={[
        { Icon: Shield, title: "Sessions actives", subtitle: "1 appareil", to: `/compte/securite` },
        { Icon: Shield, title: "Changer mot de passe", subtitle: "Mettre à jour", to: `/compte/securite` },
        { Icon: Shield, title: "Déconnexion", subtitle: "Se déconnecter de cet appareil", to: `/auth/enter` },
      ]}
    />
  );
}
