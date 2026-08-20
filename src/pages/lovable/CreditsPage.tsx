import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { PageHeader } from '@/components/lovable/PageHeader';
import { LoadingPage } from '@/components/lovable/ui-states';
import { PaytechTestModeBanner } from '@/components/lovable/PaytechTestModeBanner';
import { CreditWalletHero } from '@/components/wallet/CreditWalletHero';
import { CreditPackGrid } from '@/components/wallet/CreditPackGrid';
import { CreditWalletActivity } from '@/components/wallet/CreditWalletActivity';
import { useAuth } from '@/hooks/useAuth';
import {
  useCreditPacks,
  useCreditPurchaseHistory,
  useCreditTransactions,
  useInvoraCredits,
  useInvalidateCredits,
} from '@/hooks/useInvoraCredits';
import { getCreditPurchaseStatus, initiateCreditPurchase } from '@/services/credit-purchase.service';
import { LOVABLE_ROUTES } from '@/lib/constants';

export default function CreditsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { balance, isLoading: balanceLoading, refetch } = useInvoraCredits();
  const { data: packs = [], isLoading: packsLoading } = useCreditPacks();
  const { data: history = [], isLoading: historyLoading } = useCreditPurchaseHistory(15);
  const { data: ledger = [], isLoading: ledgerLoading } = useCreditTransactions(15);
  const invalidate = useInvalidateCredits();
  const [busyPackId, setBusyPackId] = useState<string | null>(null);

  function refreshAll() {
    invalidate();
    void refetch();
  }

  async function handleBuy(packId: string) {
    setBusyPackId(packId);
    try {
      const session = await initiateCreditPurchase(packId);
      window.location.href = session.checkoutUrl;
      const poll = async () => {
        for (let i = 0; i < 12; i++) {
          await new Promise((r) => setTimeout(r, 2500));
          const status = await getCreditPurchaseStatus(session.paymentTransactionId);
          if (status.status === 'completed') {
            refreshAll();
            return;
          }
          if (status.status === 'cancelled' || status.status === 'failed') return;
        }
      };
      void poll();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Achat impossible');
    } finally {
      setBusyPackId(null);
    }
  }

  if (authLoading) return <LoadingPage label="Chargement…" />;
  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-lg px-4 py-10">
        <PageHeader title="Mon portefeuille" subtitle="Connectez-vous pour acheter des crédits." />
        <Link to={LOVABLE_ROUTES.auth} className="text-sm text-accent underline">
          Se connecter
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-10">
      <PageHeader
        title="Mon portefeuille"
        subtitle="Crédits INVORA · Paiement sécurisé PayTech (Wave, Orange Money, carte)"
      />

      <PaytechTestModeBanner />

      <CreditWalletHero balance={balance} loading={balanceLoading} />

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-medium uppercase tracking-[0.15em] text-muted-foreground">
            Recharger
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Checkout chiffré PayTech
          </span>
        </div>
        <CreditPackGrid
          packs={packs}
          loading={packsLoading}
          busyPackId={busyPackId}
          onBuy={(id) => void handleBuy(id)}
        />
      </section>

      <CreditWalletActivity
        history={history}
        ledger={ledger}
        historyLoading={historyLoading}
        ledgerLoading={ledgerLoading}
        onRefresh={refreshAll}
      />
    </div>
  );
}
