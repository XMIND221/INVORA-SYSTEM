import { createFileRoute, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent } from "@/lib/invora-mock";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { CtaButton } from "@/components/invora/CtaButton";
import { ProgressRing } from "@/components/invora/Primitives";
import { BottomSheet, CoachMark } from "@/components/invora/Overlays";
import { Copy, Mail, MessageSquare, QrCode, Share2, MoreHorizontal, Check } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/evenements/$id/mes-acces/distribute")({
  head: () => ({ meta: [{ title: "Distribution — INVORA" }] }),
  component: Distribute,
});

function Distribute() {
  const { id } = useParams({ from: "/evenements/$id/mes-acces/distribute" });
  const event = findEvent(id);
  const [sheet, setSheet] = useState(false);
  const isInviter = event.universe === "inviter";

  function copy(text: string, label: string) {
    if (typeof navigator !== "undefined") navigator.clipboard?.writeText(text);
    toast.success(`${label} copié`, { description: text });
  }

  return (
    <MobileShell
      bg={isInviter ? "inviter" : "vendre"}
      header={<ScreenHeader back={`/evenements/${event.id}`} title="Distribution" />}
    >
      <div className="px-5 pt-3">
        <CoachMark storageKey={`coach-distribute-${event.id}`}>
          Partagez votre Mother Card sur WhatsApp ou par lien. Vos invités réclament leur accès en 1 clic.
        </CoachMark>
      </div>

      <div className="px-5">
        <MotherCardPreview event={event} size="lg" />
      </div>

      <div className="px-5 pt-5 grid grid-cols-2 gap-3">
        <CtaButton onClick={() => toast.success("WhatsApp ouvert (mock)")} variant="whatsapp" size="lg" block>
          <MessageSquare className="h-4 w-4" /> WhatsApp
        </CtaButton>
        <CtaButton onClick={() => copy(`${event.publicLink} · ${event.secretCode}`, "Lien et code")} variant="glass" size="lg" block>
          <Copy className="h-4 w-4" /> Copier
        </CtaButton>
      </div>

      <div className="px-5 pt-3 text-center">
        <button
          onClick={() => setSheet(true)}
          className="press inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]"
        >
          <MoreHorizontal className="h-4 w-4" /> Plus d'options
        </button>
      </div>

      <div className="px-5 pt-6 flex flex-col items-center">
        <ProgressRing
          value={event.claimed ?? 0}
          max={event.totalAccess ?? 1}
          universe={event.universe}
          label={`${event.claimed ?? 0}/${event.totalAccess ?? 0}`}
          sublabel="accès réclamés"
        />
      </div>

      <div className="px-5 pt-6 space-y-2">
        <MetaRow label="Lien public" value={event.publicLink} onCopy={() => copy(event.publicLink, "Lien")} />
        <MetaRow label="Code secret" value={event.secretCode} onCopy={() => copy(event.secretCode, "Code")} />
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Plus d'options">
        <div className="space-y-2">
          {[
            { Icon: Mail, label: "Envoyer par email" },
            { Icon: MessageSquare, label: "Envoyer par SMS" },
            { Icon: QrCode, label: "Afficher le QR seul" },
            { Icon: Share2, label: "Partager via…" },
          ].map(({ Icon, label }) => (
            <button
              key={label}
              onClick={() => { setSheet(false); toast.success(label); }}
              className="press flex w-full items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 text-left"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/10"><Icon className="h-4 w-4" /></span>
              <span className="text-[14px]">{label}</span>
            </button>
          ))}
        </div>
      </BottomSheet>
    </MobileShell>
  );
}

function MetaRow({ label, value, onCopy }: { label: string; value: string; onCopy: () => void }) {
  const [done, setDone] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] px-4 py-3">
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">{label}</div>
        <div className="truncate text-[14px] font-semibold">{value}</div>
      </div>
      <button
        onClick={() => { onCopy(); setDone(true); setTimeout(() => setDone(false), 1500); }}
        className="press grid h-9 w-9 place-items-center rounded-full bg-[color:var(--surface-2)]"
      >
        {done ? <Check className="h-4 w-4 text-[color:var(--success)]" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}
