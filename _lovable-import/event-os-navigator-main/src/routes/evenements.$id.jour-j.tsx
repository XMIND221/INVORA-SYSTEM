import { createFileRoute, useParams } from "@tanstack/react-router";
import { ModuleScreen } from "@/components/invora/ModuleScreen";
import { findEvent } from "@/lib/invora-mock";
import { ScanLine, Activity, ChartBar, Wallet, Users } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/jour-j")({
  component: JourJ,
});

function JourJ() {
  const { id } = useParams({ from: "/evenements/$id/jour-j" });
  const event = findEvent(id);
  return (
    <ModuleScreen
      title="Jour J" back={`/evenements/${event.id}`} universe={event.universe}
      eyebrow="Jour J" intro="Pilotage en temps réel de votre événement."
      stat={[
        { value: event.scansToday ?? 0, label: "scans" },
        { value: event.claimed ?? event.ticketsSold ?? 0, label: "présents" },
        { value: "98%", label: "validation" },
      ]}
      cta={{ label: "Ouvrir le scanner", to: "/scanner", variant: "primary" }}
      rows={[
        { Icon: ScanLine, title: "Scanner", subtitle: "Caméra plein écran", to: "/scanner" },
        { Icon: Users, title: "Scanner — partage équipe", subtitle: "Accès staff par lien", to: `/evenements/${event.id}/scanner-share` },
        { Icon: Activity, title: "Activité en direct", subtitle: "Fil temps réel", to: `/evenements/${event.id}/activite` },
        { Icon: ChartBar, title: "Statistiques", subtitle: "KPI détaillés", to: `/evenements/${event.id}/statistiques` },
        { Icon: Wallet, title: "Revenus", subtitle: "Solde et transactions", to: `/evenements/${event.id}/wallet` },
      ]}
    />
  );
}
