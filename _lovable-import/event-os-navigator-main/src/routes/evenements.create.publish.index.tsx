import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CreateStudioShell } from "@/components/invora/CreateStudioShell";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { mockEvents } from "@/lib/invora-mock";
import { StatBadge } from "@/components/invora/Primitives";

export const Route = createFileRoute("/evenements/create/publish/")({
  head: () => ({ meta: [{ title: "Publier — INVORA" }] }),
  component: CreatePublish,
});

function CreatePublish() {
  const navigate = useNavigate();
  const event = mockEvents[0];
  return (
    <CreateStudioShell
      step={5} back="/evenements/create/participants"
      footer={
        <button
          onClick={() => navigate({ to: "/evenements/create/publish/success" })}
          className="press h-14 w-full rounded-full font-semibold text-[#1A1028]"
          style={{ background: "var(--gradient-gold)", boxShadow: "var(--shadow-gold)" }}
        >
          Publier ma Mother Card
        </button>
      }
    >
      <h1 className="font-display text-3xl">Votre Mother Card</h1>
      <div className="mt-5">
        <MotherCardPreview event={event} size="lg" />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] p-4">
        <StatBadge value={event.totalAccess} label="accès" accent="inviter" />
        <StatBadge value={2} label="types" />
        <StatBadge value="J-127" label="avant J" />
      </div>
    </CreateStudioShell>
  );
}
