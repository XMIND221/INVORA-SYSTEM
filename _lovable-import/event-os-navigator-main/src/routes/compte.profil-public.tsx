import { createFileRoute } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { Globe, Settings } from "lucide-react";

export const Route = createFileRoute("/compte/profil-public")({
  head: () => ({ meta: [{ title: "Profil public — INVORA" }] }),
  component: Comp,
});

function Comp() {
  return (
    <ModuleScreen
      title="Profil public" back="/compte"
      rows={[
        { Icon: Globe, title: "Voir mon profil", subtitle: "invora.app/u/amadou-diallo", to: `/public/profile/amadou-diallo` },
        { Icon: Settings, title: "Modifier", subtitle: "Bio, photo, liens", to: `/compte/profil-public` },
      ]}
    />
  );
}
