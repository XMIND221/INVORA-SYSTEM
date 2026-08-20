import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { QrCode, Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/scanner-share")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/scanner-share" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Partage scanner" back={`/evenements/${event.id}/jour-j`}  
      eyebrow="Équipe" intro="Donnez accès au scanner à vos staff."

      cta={{ label: "Générer un lien", to: `/public/scanner` }}
      rows={[
        { Icon: Users, title: "Membres autorisés", subtitle: "3 staff actifs", to: `/evenements/${event.id}/equipe/members` },
        { Icon: QrCode, title: "Lien QR scanner", subtitle: "Partage temporaire", to: `/public/scanner` },
      ]}
    />
  );
}
