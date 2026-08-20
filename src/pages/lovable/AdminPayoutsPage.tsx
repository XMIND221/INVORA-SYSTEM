import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { PageHeader } from '@/components/lovable/PageHeader';
import { formatFcfa } from '@/features/engines/finance.engine';
import { LOVABLE_ROUTES } from '@/lib/constants';
import {
  fetchPendingPayoutsAdmin,
  markOrganizerPayoutPaid,
  markPartnerWithdrawalPaid,
  reviewOrganizerPayout,
  reviewPartnerWithdrawal,
  type AdminPayoutRow,
} from '@/services/finance.service';

export default function AdminPayoutsPage() {
  const [rows, setRows] = useState<AdminPayoutRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = () => {
    setLoading(true);
    void fetchPendingPayoutsAdmin()
      .then(setRows)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    reload();
  }, []);

  const act = async (row: AdminPayoutRow, action: 'approve' | 'reject' | 'paid') => {
    setBusyId(row.id);
    setError(null);
    try {
      if (row.kind === 'organizer') {
        if (action === 'paid') await markOrganizerPayoutPaid(row.id);
        else await reviewOrganizerPayout(row.id, action);
      } else if (action === 'paid') {
        await markPartnerWithdrawalPaid(row.id);
      } else {
        await reviewPartnerWithdrawal(row.id, action);
      }
      reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'action_failed');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="pb-8 px-6">
      <PageHeader
        eyebrow="Admin"
        title={
          <>
            Retraits
            <br />
            <span className="font-serif italic">en attente.</span>
          </>
        }
        description="Approuver, rejeter ou marquer comme payé."
      />

      <Link
        to={LOVABLE_ROUTES.accueil}
        className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
      >
        Retour accueil
      </Link>

      {error ? <p className="text-sm text-destructive mt-4">{error}</p> : null}

      {loading ? (
        <Loader2 className="size-6 animate-spin mt-8 mx-auto text-muted-foreground" />
      ) : (
        <ul className="mt-6 space-y-3">
          {rows.length === 0 ? (
            <li className="text-sm text-muted-foreground">Aucune demande en attente.</li>
          ) : (
            rows.map((row) => (
              <li key={`${row.kind}-${row.id}`} className="p-4 rounded-xl border border-border bg-surface">
                <div className="flex justify-between gap-2 items-start">
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
                      {row.kind === 'organizer' ? 'Organisateur' : 'Partenaire'}
                    </p>
                    <p className="font-medium">{row.displayName ?? row.id.slice(0, 8)}</p>
                    <p className="text-lg mt-1">{formatFcfa(row.amountFcfa)}</p>
                  </div>
                  <time className="text-[10px] text-muted-foreground">
                    {new Date(row.requestedAt).toLocaleDateString('fr-FR')}
                  </time>
                </div>
                <div className="flex flex-wrap gap-2 mt-4">
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => void act(row, 'approve')}
                    className="px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs"
                  >
                    Approuver
                  </button>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => void act(row, 'reject')}
                    className="px-3 py-1.5 rounded-full border border-border text-xs"
                  >
                    Rejeter
                  </button>
                  <button
                    type="button"
                    disabled={busyId === row.id}
                    onClick={() => void act(row, 'paid')}
                    className="px-3 py-1.5 rounded-full border border-border text-xs"
                  >
                    Marquer payé
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
