import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { PaintbrushVertical, QrCode } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/supports")({
  component: Comp,
});

function Comp() {
  const { id } = useParams({ from: "/evenements/$id/supports" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Supports" back={`/evenements/${event.id}/studio`}  
      eyebrow="Génération" intro="Téléchargez vos supports prêts à partager."


      rows={[
        { Icon: PaintbrushVertical, title: "Affiche A4", subtitle: "Format imprimable", to: `/evenements/${event.id}/supports` },
        { Icon: PaintbrushVertical, title: "Story Instagram", subtitle: "9:16 cinématique", to: `/evenements/${event.id}/supports` },
        { Icon: QrCode, title: "QR Code Mother Card", subtitle: "Pour vos supports", to: `/evenements/${event.id}/supports` },
      ]}
    />
  );
}
