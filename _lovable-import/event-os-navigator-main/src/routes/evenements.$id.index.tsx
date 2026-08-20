import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent } from "@/lib/invora-mock";
import { CinematicEventHero, SmartHubPanel, HubThreeDoors, TrustActivityStrip } from "@/components/invora/Hub";
import { EventOsMenuRow } from "@/components/invora/States";
import { Settings, Users2 } from "lucide-react";

export const Route = createFileRoute("/evenements/$id/")({
  head: ({ params }) => ({ meta: [{ title: `Hub événement — INVORA` }] }),
  component: HubEvent,
});

function HubEvent() {
  const { id } = useParams({ from: "/evenements/$id/" });
  const event = findEvent(id);
  return (
    <MobileShell showTabs header={<ScreenHeader back="/evenements" title={event.title} />}>
      <CinematicEventHero event={event} />
      <SmartHubPanel event={event} />
      <HubThreeDoors event={event} />
      <TrustActivityStrip event={event} />
      <div className="space-y-2 px-5 pt-6">
        <EventOsMenuRow Icon={Users2} title="Collaborateurs" subtitle="Inviter votre équipe" to={`/evenements/${event.id}/collaborateurs`} universe={event.universe} />
        <EventOsMenuRow Icon={Settings} title="Paramètres" subtitle="Date, visibilité, archivage" to={`/evenements/${event.id}/parametres`} universe={event.universe} />
      </div>
    </MobileShell>
  );
}
