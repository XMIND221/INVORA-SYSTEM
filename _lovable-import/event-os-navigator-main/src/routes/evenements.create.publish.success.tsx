import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { mockEvents } from "@/lib/invora-mock";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { CtaButton } from "@/components/invora/CtaButton";
import { Sparkles } from "lucide-react";

export const Route = createFileRoute("/evenements/create/publish/success")({
  head: () => ({ meta: [{ title: "Publié — INVORA" }] }),
  component: PublishSuccess,
});

function PublishSuccess() {
  const event = mockEvents[0];
  return (
    <MobileShell bg="inviter">
      <div className="px-5 pt-12 pb-10 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] uppercase tracking-[0.25em] text-white/80">
          <Sparkles className="h-3 w-3" /> Publié
        </div>
        <h1 className="mt-4 font-display text-[clamp(28px,8vw,38px)] leading-tight text-balance">
          Votre univers est en ligne.
        </h1>
      </div>
      <div className="px-5">
        <MotherCardPreview event={event} size="hero" />
      </div>
      <div className="space-y-3 px-5 pt-8">
        <CtaButton to={`/evenements/${event.id}`} variant="primary" size="lg" block>
          Piloter mon événement
        </CtaButton>
        <CtaButton to={`/evenements/${event.id}/mes-acces/distribute`} variant="inviter" size="lg" block>
          Distribuer mes accès
        </CtaButton>
        <CtaButton to="/scanner" variant="glass" size="md" block>Ouvrir le scanner</CtaButton>
      </div>
    </MobileShell>
  );
}
