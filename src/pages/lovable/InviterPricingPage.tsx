import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { lovableCheckout, lovableEventHub } from '@/lib/constants';
import { initiateInviterCheckout } from '@/services/payment.service';
import { InviterPricingCard } from '@/components/lovable/InviterPricingCard';
import { PageHeader } from '@/components/lovable/PageHeader';
import { FINANCE_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { useInviterGuests } from '@/hooks/useInviter';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';

export default function InviterPricingPage() {
  return (
    <OrganizerEventShell location="Tarifs INVITER">
      {({ eventId }) => <InviterPricingContent eventId={eventId} />}
    </OrganizerEventShell>
  );
}

function InviterPricingContent({ eventId }: { eventId: string }) {
  const navigate = useNavigate();
  const [addQty, setAddQty] = useState(12);
  const [paying, setPaying] = useState(false);
  const { data: guests = [] } = useInviterGuests(eventId);
  const existing = guests.length;

  return (
    <div className="px-6">
        <Link
          to={lovableEventHub(eventId)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          INVITER
        </Link>
        <PageHeader
          eyebrow="Grille officielle"
          title="Tarification"
          description={FINANCE_ENGINE_COPY.inviterDesc}
        />
        <p className="text-sm text-muted-foreground mb-4">
          {existing} accès déjà créés sur cette expérience.
        </p>
        <label className="block mb-4">
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Accès à ajouter (simulation)
          </span>
          <input
            type="number"
            min={1}
            max={500}
            value={addQty}
            onChange={(e) => setAddQty(Number(e.target.value) || 1)}
            className="w-full mt-2 px-4 py-3 bg-surface border border-border rounded-xl font-mono"
          />
        </label>
        <InviterPricingCard quantity={addQty} existingCount={existing} />
        <button
          type="button"
          disabled={paying}
          onClick={async () => {
            if (!eventId) return;
            setPaying(true);
            const result = await initiateInviterCheckout(eventId, addQty, 'wave');
            setPaying(false);
            if ('error' in result) return;
            const qs = new URLSearchParams({
              universe: 'inviter',
              amount: String(result.amountFcfa),
              tx: result.transactionId,
              eventId,
              back: lovableEventHub(eventId),
            });
            navigate(`${lovableCheckout(result.paymentAttemptId)}?${qs.toString()}`);
          }}
          className="mt-6 w-full py-4 rounded-2xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
        >
          {paying ? 'Préparation…' : 'Payer avant distribution'}
        </button>
        <p className="text-[11px] text-muted-foreground mt-3 text-center">
          Aucune distribution avant validation du paiement (Phase 10).
        </p>
    </div>
  );
}
