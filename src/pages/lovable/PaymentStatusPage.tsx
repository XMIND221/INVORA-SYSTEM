import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { isTerminalPaymentStatus } from '@/features/engines/payments.engine';
import { reconciliationSummary } from '@/features/engines/payment-reconciliation.engine';
import { reconcilePayment } from '@/services/payment.service';
import { partnerService } from '@/services/partner.service';
import {
  clearStoredPartnerCampaignCode,
  getStoredPartnerCampaignCode,
} from '@/lib/partner-attribution';
import { lovableTicketPublic, LOVABLE_ROUTES } from '@/lib/constants';
import { usePublicEventMeta } from '@/hooks/usePublicEventMeta';
import { formatFcfa } from '@/features/engines/payments.engine';
import type { ReconciliationResult } from '@/types/payments';
import { NetworkErrorState } from '@/components/lovable/ui-states';

export default function PaymentStatusPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const status = params.get('status') ?? 'pending';
  const [recon, setRecon] = useState<ReconciliationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!attemptId) return;
    let cancelled = false;
    let attempts = 0;

    const poll = async () => {
      const r = await reconcilePayment(attemptId);
      if (cancelled) return;
      setRecon(r);
      const terminal = r?.attemptStatus ? isTerminalPaymentStatus(r.attemptStatus) : false;
      if (terminal || attempts >= 12) {
        setLoading(false);
        if (r && r.attemptStatus === 'paid' && r.transactionId) {
          const campaignCode = getStoredPartnerCampaignCode();
          if (campaignCode) {
            void partnerService
              .attributeVendreSale(r.transactionId, campaignCode)
              .then(() => clearStoredPartnerCampaignCode())
              .catch(() => {});
          }
        }
        return;
      }
      attempts += 1;
      setTimeout(() => void poll(), 3000);
    };

    void poll().catch(() => {
      setLoadError(true);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [attemptId]);

  const paid = recon?.attemptStatus === 'paid' || status === 'paid';
  const universe = params.get('universe') ?? 'vendre';
  const ticketToken = recon?.primaryTicketToken;
  const eventId = params.get('eventId') ?? undefined;
  const { data: venue } = usePublicEventMeta(eventId);

  if (loadError) {
    return (
      <div className="min-h-screen bg-background px-6 flex items-center justify-center">
        <NetworkErrorState
          message="Impossible de vérifier le paiement."
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 text-center">
      {loading ? (
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      ) : paid ? (
        <CheckCircle2 className="size-12 text-success mb-4" strokeWidth={1.5} />
      ) : (
        <XCircle className="size-12 text-destructive mb-4" strokeWidth={1.5} />
      )}

      <p className="eyebrow mb-2">{paid ? 'Accès confirmé' : 'Paiement non validé'}</p>
      <h1 className="font-serif italic text-3xl">
        {paid ? 'Billet émis' : 'Échec ou en attente'}
      </h1>

      {paid && venue ? (
        <p className="text-sm text-muted-foreground mt-4 max-w-xs">{venue.title}</p>
      ) : null}

      {paid && recon ? (
        <p className="font-mono text-2xl mt-2">{formatFcfa(recon.receivedFcfa || recon.expectedFcfa)}</p>
      ) : null}

      {paid && universe === 'vendre' ? (
        <p className="text-sm text-muted-foreground mt-4 max-w-xs">
          Votre billet a été créé. QR unique prêt pour le wallet et le scanner.
        </p>
      ) : null}

      {recon ? (
        <p className="text-sm text-muted-foreground mt-4 max-w-xs">{reconciliationSummary(recon)}</p>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 w-full max-w-xs">
        {paid && ticketToken ? (
          <button
            type="button"
            onClick={() => navigate(LOVABLE_ROUTES.acces)}
            className="w-full px-6 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium"
          >
            Voir mon accès
          </button>
        ) : null}
        {paid && ticketToken ? (
          <button
            type="button"
            onClick={() => navigate(lovableTicketPublic(ticketToken))}
            className="inline-flex justify-center px-6 py-3 rounded-full border border-border text-sm font-medium"
          >
            Ouvrir sans compte
          </button>
        ) : null}
        <Link
          to={paid ? LOVABLE_ROUTES.decouvrir : (params.get('next') ?? '/')}
          className="inline-flex justify-center px-6 py-3 rounded-full border border-border text-sm font-medium"
        >
          {paid ? 'Retour à la découverte' : 'Continuer'}
        </Link>
      </div>
    </div>
  );
}
