import type { PricingBreakdown } from '@/types/vendre';

/** Détail visiteur avant paiement — montants renvoyés par le serveur (RPC), jamais recalculés côté client. */
export function PricingBreakdownCard({ pricing }: { pricing: PricingBreakdown }) {
  const fmt = (n: number) =>
    new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n);

  return (
    <div className="p-4 rounded-xl bg-surface-2 border border-border space-y-2 text-sm">
      <Row label="Billet" value={`${fmt(pricing.priceFcfa)} FCFA`} />
      <Row label="Frais de service" value={`${fmt(pricing.visitorFeeFcfa)} FCFA`} />
      <div className="h-px bg-border my-1" />
      <Row label="Total" value={`${fmt(pricing.totalFcfa)} FCFA`} highlight />
      <p className="text-[9px] text-muted-foreground font-mono tracking-widest pt-1">
        Calcul serveur · {pricing.currency}
      </p>
    </div>
  );
}

function Row({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className={highlight ? 'text-foreground' : 'text-muted-foreground'}>{label}</span>
      <span className={highlight ? 'font-semibold text-foreground' : ''}>{value}</span>
    </div>
  );
}
