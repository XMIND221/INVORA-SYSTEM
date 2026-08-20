import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { mockUser } from "@/lib/invora-mock";
import { EventOsMenuRow } from "@/components/invora/States";
import { GlassPanel, StatBadge } from "@/components/invora/Primitives";
import { User, Bell, History, Activity, Globe, Settings, Shield } from "lucide-react";

export const Route = createFileRoute("/compte/")({
  head: () => ({ meta: [{ title: "Compte — INVORA" }] }),
  component: Compte,
});

function Compte() {
  return (
    <MobileShell showTabs>
      <div className="px-5 pt-6">
        <GlassPanel>
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 place-items-center rounded-full font-display text-xl" style={{ background: "var(--gradient-gold)", color: "#1A1028" }}>{mockUser.avatarInitials}</div>
            <div className="min-w-0">
              <div className="truncate font-display text-2xl">{mockUser.name}</div>
              <div className="truncate text-[12px] text-[color:var(--muted-foreground)]">{mockUser.email}</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <StatBadge value={mockUser.eventsCount} label="événements" accent="inviter" />
            <StatBadge value={mockUser.passportScans} label="scans passport" />
            <StatBadge value={2} label="Mother Cards" />
          </div>
        </GlassPanel>
      </div>
      <div className="space-y-2 px-5 pt-5 stagger">
        <EventOsMenuRow Icon={User} title="Identité INVORA" subtitle={mockUser.invoraId} to="/compte/identite" />
        <EventOsMenuRow Icon={Bell} title="Notifications" subtitle="2 non lues" to="/compte/notifications" />
        <EventOsMenuRow Icon={History} title="Historique" subtitle="Vos actions" to="/compte/historique" />
        <EventOsMenuRow Icon={Activity} title="Activité événementielle" to="/compte/activite" />
        <EventOsMenuRow Icon={Globe} title="Profil public" subtitle={`@${mockUser.slug}`} to="/compte/profil-public" />
        <EventOsMenuRow Icon={Settings} title="Préférences" to="/compte/preferences" />
        <EventOsMenuRow Icon={Shield} title="Sécurité" to="/compte/securite" />
        <EventOsMenuRow Icon={Settings} title="Finance" subtitle="Solde et retraits" to="/finance" />
      </div>
    </MobileShell>
  );
}
