import { createFileRoute, useParams } from "@tanstack/react-router";
import { MobileShell } from "@/components/invora/MobileShell";
import { ScreenHeader } from "@/components/invora/ScreenHeader";
import { findEvent, fcfa } from "@/lib/invora-mock";
import { GlassPanel } from "@/components/invora/Primitives";
import { CtaButton } from "@/components/invora/CtaButton";

export const Route = createFileRoute("/evenements/$id/wallet")({
  component: WalletEvent,
});

function WalletEvent() {
  const { id } = useParams({ from: "/evenements/$id/wallet" });
  const event = findEvent(id);
  const revenue = event.grossRevenueFcfa ?? 0;
  return (
    <MobileShell bg="vendre" header={<ScreenHeader back={`/evenements/${event.id}`} title="Revenus" />}>
      <div className="px-5 pt-4">
        <GlassPanel>
          <div className="text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Revenus événement</div>
          <div className="mt-2 font-display text-[40px] leading-none">{fcfa(revenue)}</div>
          <div className="mt-2 text-[12px] text-[color:var(--success)]">+12% vs. hier</div>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <CtaButton to="/finance/retraits" variant="vendre" size="md">Retirer</CtaButton>
            <CtaButton to="/finance/transactions" variant="glass" size="md">Transactions</CtaButton>
          </div>
        </GlassPanel>
      </div>
    </MobileShell>
  );
}
