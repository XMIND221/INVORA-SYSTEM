import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { denialReasonLabel, gateLabel } from '@/features/engines/scanner.engine';
import { SCANNER_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { lovableEventScanner, LOVABLE_ROUTES } from '@/lib/constants';
import { useScannerHistory, useScannerSession } from '@/hooks/useScannerData';
import { LoadingPage } from '@/components/lovable/ui-states';

export default function ScannerHistoryPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const { data: session } = useScannerSession(eventId);
  const historyQuery = useScannerHistory(eventId);
  const history = historyQuery.data;

  if (!eventId) return <Navigate to={LOVABLE_ROUTES.accueil} replace />;

  return (
    <div className="pb-4">
      <RoleContextBar location="Historique scans" />
      <div className="px-6">
        <Link
          to={lovableEventScanner(eventId)}
          className="inline-flex items-center gap-2 text-xs text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          SCANNER
        </Link>

        {historyQuery.isBlocking ? (
          <LoadingPage label="Historique…" />
        ) : historyQuery.isError ? (
          <p className="text-sm text-destructive">Impossible de charger l’historique.</p>
        ) : (
        <>
        <PageHeader
          eyebrow={session?.eventTitle ?? 'Expérience'}
          title="Historique"
          description={SCANNER_ENGINE_COPY.historyDesc}
        />

        <ul className="space-y-2 mt-6">
          {history.length === 0 ? (
            <li className="text-sm text-muted-foreground text-center py-8">Aucun scan.</li>
          ) : (
            history.map((r) => (
              <li key={r.id} className="flex items-center gap-3 p-3 bg-surface border border-border rounded-xl">
                {r.status === 'validated' ? (
                  <Check className="size-3.5 text-[color:var(--color-success)]" />
                ) : (
                  <X className="size-3.5 text-destructive" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{r.guestName}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {gateLabel(r.gateCode)} · {denialReasonLabel(r.denialReason) ?? r.displayStatus}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-muted-foreground shrink-0">
                  {new Date(r.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </li>
            ))
          )}
        </ul>
        </>
        )}
      </div>
    </div>
  );
}
