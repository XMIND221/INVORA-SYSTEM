import { createFileRoute } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { GlassPanel, SurfaceCard, IconWell, StatBadge, ProgressRing } from "@/components/invora/Primitives";
import { CtaButton } from "@/components/invora/CtaButton";
import { EmptyState, ErrorState, OfflineState, SkeletonCard, LoadingState, EventOsMenuRow } from "@/components/invora/States";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";
import { HubThreeDoors, SmartHubPanel } from "@/components/invora/Hub";
import { mockEvents } from "@/lib/invora-mock";
import { Crown, Send, Sparkles, Ticket } from "lucide-react";

export const Route = createFileRoute("/design-system")({
  head: () => ({ meta: [{ title: "Design System — INVORA" }] }),
  component: DesignSystem,
});

const colors = [
  ["background","#1A1A1F"],["card","#212128"],["surface-2","#282830"],["surface-3","#32323C"],
  ["foreground","#FAFAFA"],["muted-foreground","#9CA3AF"],
  ["inviter","#D4AF37"],["vendre","#3B82F6"],["soft","#6B8EFF"],
  ["success","#22C55E"],["warning","#F59E0B"],["destructive","#EF4444"],["whatsapp","#25D366"],
];

export default function _unused() { return null; }

function DesignSystem() {
  const event = mockEvents[0];
  return (
    <MobileShell header={<ScreenHeader back="/accueil" title="Design System" />}>
      <div className="px-5 pt-4 space-y-8">
        <Section title="Palette">
          <div className="grid grid-cols-4 gap-2">
            {colors.map(([n,c]) => (
              <div key={n} className="rounded-xl border border-[color:var(--border)] p-2">
                <div className="aspect-square rounded-lg" style={{ background: c }} />
                <div className="mt-1 text-[10px]">{n}</div>
                <div className="text-[9px] text-[color:var(--muted-foreground)]">{c}</div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typographie">
          <SurfaceCard>
            <div className="font-display text-3xl">Playfair Display</div>
            <div className="text-[12px] text-[color:var(--muted-foreground)]">Titres écran et hero · italic</div>
            <div className="mt-3 text-base">Inter — corps de texte et UI</div>
            <div className="mt-1 font-semibold text-[28px]">123 456</div>
            <div className="text-[11px] text-[color:var(--muted-foreground)]">KPI Inter SemiBold 28–32px</div>
          </SurfaceCard>
        </Section>

        <Section title="Boutons">
          <div className="space-y-2">
            <CtaButton variant="primary" block>Primary</CtaButton>
            <CtaButton variant="secondary" block>Secondary</CtaButton>
            <CtaButton variant="inviter" block>Inviter (gold)</CtaButton>
            <CtaButton variant="vendre" block>Vendre (blue)</CtaButton>
            <CtaButton variant="glass" block>Glass</CtaButton>
            <CtaButton variant="whatsapp" block>WhatsApp</CtaButton>
            <CtaButton variant="destructive" block>Destructive</CtaButton>
          </div>
        </Section>

        <Section title="IconWell">
          <div className="flex gap-3">
            <IconWell Icon={Crown} universe="inviter" />
            <IconWell Icon={Ticket} universe="vendre" />
            <IconWell Icon={Sparkles} />
          </div>
        </Section>

        <Section title="Stat & Progress">
          <GlassPanel className="grid grid-cols-3 gap-3">
            <StatBadge value={12} label="envoyés" />
            <StatBadge value={8} label="réclamés" accent="inviter" />
            <StatBadge value={156} label="ventes" accent="vendre" />
          </GlassPanel>
          <div className="mt-4 flex gap-4">
            <ProgressRing value={8} max={40} universe="inviter" />
            <ProgressRing value={156} max={200} universe="vendre" />
          </div>
        </Section>

        <Section title="Mother Card — Inviter vs Vendre">
          <MotherCardPreview event={mockEvents[0]} size="sm" />
          <div className="h-3" />
          <MotherCardPreview event={mockEvents[1]} size="sm" />
        </Section>

        <Section title="HubThreeDoors">
          <HubThreeDoors event={event} />
        </Section>

        <Section title="SmartHubPanel">
          <SmartHubPanel event={event} />
        </Section>

        <Section title="EventOsMenuRow">
          <div className="space-y-2">
            <EventOsMenuRow Icon={Send} title="Distribuer" subtitle="WhatsApp, lien, QR" to="/design-system" universe="inviter" />
            <EventOsMenuRow Icon={Ticket} title="Billets" subtitle="Types et prix" to="/design-system" universe="vendre" />
          </div>
        </Section>

        <Section title="États — Empty / Error / Offline">
          <SurfaceCard><EmptyState title="Vide" hint="Aucun élément" /></SurfaceCard>
          <div className="h-3" />
          <SurfaceCard><ErrorState /></SurfaceCard>
          <div className="h-3" />
          <SurfaceCard><OfflineState /></SurfaceCard>
        </Section>

        <Section title="Skeleton loading">
          <div className="space-y-3"><SkeletonCard h={120}/><SkeletonCard h={120}/></div>
        </Section>

        <Section title="LoadingState (hub variant)">
          <LoadingState variant="hub" />
        </Section>
      </div>
    </MobileShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="mb-3 text-[11px] uppercase tracking-[0.25em] text-[color:var(--muted-foreground)]">{title}</div>
      {children}
    </section>
  );
}
