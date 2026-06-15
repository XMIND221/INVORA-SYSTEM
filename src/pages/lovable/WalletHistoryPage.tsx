import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { AuthGate, AsyncSection } from '@/components/lovable/PageGates';
import { ACCESS_STATUS_LABEL } from '@/features/engines/access.engine';
import { WALLET_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { accessService } from '@/services/access.service';
import { useAuthReady } from '@/hooks/useAuthReady';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';

export default function WalletHistoryPage() {
  const { canFetch, userId } = useAuthReady();
  const historyQuery = useTimedQuery({
    queryKey: ['wallet-history', userId],
    queryFn: () => accessService.history(userId!),
    enabled: canFetch,
  });
  const history = historyQuery.data ?? [];

  return (
    <AuthGate deniedDescription="Connectez-vous pour l’historique Wallet.">
      <div className="pb-4">
        <RoleContextBar location="Historique wallet" />
        <div className="px-6">
          <Link
            to={LOVABLE_ROUTES.acces}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground mb-4"
          >
            <ArrowLeft className="size-3.5" />
            Wallet
          </Link>
          <PageHeader eyebrow="Wallet" title="Historique" description={WALLET_ENGINE_COPY.historyDesc} />
          <AsyncSection
            isLoading={isQueryBlocking(historyQuery, canFetch)}
            isError={historyQuery.isError}
            error={historyQuery.error}
            onRetry={() => void historyQuery.refetch()}
          >
            <ul className="space-y-2">
              {history.map((h) => (
                <li key={h.id} className="p-4 bg-surface border border-border rounded-xl">
                  <div className="flex justify-between gap-2">
                    <p className="font-medium">{h.eventTitle}</p>
                    <time className="font-mono text-[10px] text-muted-foreground shrink-0">
                      {new Date(h.at).toLocaleDateString('fr-FR')}
                    </time>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {h.accessTypeLabel} · {ACCESS_STATUS_LABEL[h.status]} · {h.universe}
                  </p>
                  {h.validation && (
                    <p className="text-xs text-[color:var(--color-success)] mt-1">{h.validation}</p>
                  )}
                </li>
              ))}
            </ul>
          </AsyncSection>
        </div>
      </div>
    </AuthGate>
  );
}
