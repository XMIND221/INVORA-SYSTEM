import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import {
  Send, Users, Ticket, Shield, BadgeCheck, ScanLine, Megaphone,
  PaintbrushVertical, ChartBar, Wallet, Handshake, Settings,
} from "lucide-react";

export const Route = createFileRoute("/evenements/$id/preparer")({
  component: Preparer,
});

function Preparer() {
  const { id } = useParams({ from: "/evenements/$id/preparer" });
  const event = findEvent(id);
  const isInviter = event.universe === "inviter";
  const rows = isInviter
    ? [
        { Icon: Shield, title: "Mes accès", subtitle: "Types et quotas", to: `/evenements/${event.id}/mes-acces` },
        { Icon: Send, title: "Invitations", subtitle: "Envois et suivi", to: `/evenements/${event.id}/invitations` },
        { Icon: Users, title: "Invités", subtitle: "Liste et statuts", to: `/evenements/${event.id}/invites` },
        { Icon: BadgeCheck, title: "Pass digitaux", subtitle: "Distribution des passes", to: `/evenements/${event.id}/pass-digitaux` },
        { Icon: Users, title: "Équipe", subtitle: "Membres et rôles", to: `/evenements/${event.id}/equipe` },
        { Icon: BadgeCheck, title: "Badges", subtitle: "Staff et participants", to: `/evenements/${event.id}/badges` },
        { Icon: Settings, title: "Paramètres", to: `/evenements/${event.id}/parametres` },
      ]
    : [
        { Icon: Ticket, title: "Billets", subtitle: "Types et prix", to: `/evenements/${event.id}/billets` },
        { Icon: Users, title: "Participants", subtitle: "Acheteurs et check-in", to: `/evenements/${event.id}/participants` },
        { Icon: Megaphone, title: "Communication", subtitle: "Studio Mother Card", to: `/evenements/${event.id}/studio` },
        { Icon: PaintbrushVertical, title: "Supports", subtitle: "Affiches, QR, stories", to: `/evenements/${event.id}/supports` },
        { Icon: Users, title: "Équipe", subtitle: "Membres et rôles", to: `/evenements/${event.id}/equipe` },
        { Icon: Handshake, title: "Partenaires", subtitle: "Programme affiliation", to: `/evenements/${event.id}/partenaires` },
        { Icon: Settings, title: "Paramètres", to: `/evenements/${event.id}/parametres` },
      ];
  return (
    <ModuleScreen
      title="Préparer" back={`/evenements/${event.id}`} universe={event.universe}
      eyebrow="Préparation" intro={isInviter ? "Tout pour distribuer vos accès." : "Tout pour vendre vos billets."}
      rows={rows} bg={isInviter ? "inviter" : "vendre"}
    />
  );
}
