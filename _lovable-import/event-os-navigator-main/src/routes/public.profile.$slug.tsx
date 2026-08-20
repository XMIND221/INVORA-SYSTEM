import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { mockUser } from "@/lib/invora-mock";
import { GlassPanel, StatBadge } from "@/components/invora/Primitives";

export const Route = createFileRoute("/public/profile/$slug")({
  component: Profile,
});

function Profile() {
  const { slug } = useParams({ from: "/public/profile/$slug" });
  return (
    <MobileShell bg="hero" header={<ScreenHeader back="/compte/profil-public" title={`@${slug}`} />}>
      <div className="px-5 pt-4">
        <GlassPanel>
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full font-display text-2xl" style={{background:"var(--gradient-gold)", color:"#1A1028"}}>{mockUser.avatarInitials}</div>
            <div>
              <div className="font-display text-2xl">{mockUser.name}</div>
              <div className="text-[12px] text-[color:var(--muted-foreground)]">Organisateur · Dakar</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            <StatBadge value={4} label="événements" accent="inviter" />
            <StatBadge value="1.2k" label="invités" />
            <StatBadge value={128} label="scans" />
          </div>
        </GlassPanel>
      </div>
    </MobileShell>
  );
}
