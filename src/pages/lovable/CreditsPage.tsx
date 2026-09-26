import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
import {
  claimTestCredits,
  getCreditPurchaseStatus,
  initiateCreditPurchase,
} from '@/services/credit-purchase.service';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { peekPendingReferralCode, savePendingReferralCode } from '@/lib/referral-pending';
import { formatReferralParrainageInput, REFERRAL_CODE_PLACEHOLDER } from '@/lib/referral-code';

export default function CreditsPage() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { balance, isLoading: balanceLoading, refetch } = useInvoraCredits();
  const { data: packs = [], isLoading: packsLoading } = useCreditPacks();
  const { data: history = [], isLoading: historyLoading } = useCreditPurchaseHistory(15);
  const { data: ledger = [], isLoading: ledgerLoading } = useCreditTransactions(15);
  const invalidate = useInvalidateCredits();
  const [busyPackId, setBusyPackId] = useState<string | null>(null);
  const [busyTestQty, setBusyTestQty] = useState<number | null>(null);
  const [searchParams] = useSearchParams();
  const [referralCode, setReferralCode] = useState('');

  useEffect(() => {
    const fromUrl = searchParams.get('ref')?.trim() ?? '';
    if (fromUrl) {
      const formatted = formatReferralParrainageInput(fromUrl);
      savePendingReferralCode(formatted);
      setReferralCode(formatted);
      return;
    }
    const stored = peekPendingReferralCode();
    if (stored) setReferralCode(stored);
  }, [searchParams]);

  function refreshAll() {
    invalidate();
    void refetch();
  }

  async function handleBuy(packId: string) {
    setBusyPackId(packId);
    try {
      const session = await initiateCreditPurchase(packId, referralCode.trim() || undefined);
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

      {balance.canClaimTestCredits ? (
        <section className="space-y-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-amber-400">
            Compte test
          </p>
          <h2 className="text-sm font-medium text-foreground">Recharger en test</h2>
          <p className="text-sm text-muted-foreground">
            Crédits instantanés, sans PayTech — pour enchaîner tous les parcours.
          </p>
          <div className="flex flex-wrap gap-2">
            {([50, 150, 500] as const).map((qty) => (
              <button
                key={qty}
                type="button"
                disabled={busyTestQty != null}
                onClick={() => {
                  void (async () => {
                    setBusyTestQty(qty);
                    try {
                      const result = await claimTestCredits(qty);
                      refreshAll();
                      alert(`+${result.credits} crédits test. Solde : ${result.balanceAfter}.`);
                    } catch (err) {
                      alert(err instanceof Error ? err.message : 'Recharge test impossible.');
                    } finally {
                      setBusyTestQty(null);
                    }
                  })();
                }}
                className="min-h-10 rounded-md border border-amber-500/40 px-3 text-sm text-amber-300 disabled:opacity-50"
              >
                {busyTestQty === qty ? '…' : `+${qty}`}
              </button>
            ))}
          </div>
        </section>
      ) : null}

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
        <label className="block text-sm text-muted-foreground">
          Code Parrainage officiel
          <input
            value={referralCode}
            onChange={(e) => setReferralCode(formatReferralParrainageInput(e.target.value))}
            placeholder={REFERRAL_CODE_PLACEHOLDER}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono tracking-wider text-foreground"
          />
        </label>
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
