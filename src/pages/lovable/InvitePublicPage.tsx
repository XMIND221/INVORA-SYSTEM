import { useState } from 'react';
import { useLiveEntryQr } from '@/hooks/useLiveEntryQr';
import { Link, useParams } from 'react-router-dom';
import { Download, Wallet, Shield } from 'lucide-react';
import { accessService } from '@/services/access.service';
import { LOVABLE_ROUTES } from '@/lib/constants';
import { InviterStatusBadge } from '@/components/lovable/InviterStatusBadge';
import { TicketQrDisplay } from '@/components/lovable/TicketQrDisplay';
import { INVITER_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { usePublicInvitation } from '@/hooks/useInviter';
import { useAuth } from '@/hooks/useAuth';
import { useInvalidateWallet } from '@/hooks/useWalletAccesses';
import {
  LoadingPage,
  NetworkErrorState,
  NotFoundState,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';

export default function InvitePublicPage() {
  const { token } = useParams<{ token: string }>();
  const { user, isAuthenticated } = useAuth();
  const invalidateWallet = useInvalidateWallet();
  const invitationQuery = usePublicInvitation(token);
  const liveQr = useLiveEntryQr(token);
  const view = invitationQuery.data;
  const isError = invitationQuery.isError;
  const refetch = invitationQuery.refetch;
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  if (invitationQuery.isBlocking) {
    return (
      <div className="min-h-screen bg-background">
        <LoadingPage />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background px-6 flex items-center">
        <NetworkErrorState
          message="Impossible de charger l’invitation."
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  if (!token || !view) {
    return (
      <div className="min-h-screen bg-background">
        <NotFoundState title="Invitation introuvable" backTo="/" />
      </div>
    );
  }

  const handleClaim = async () => {
    if (!token || !user?.id) return;
    setClaiming(true);
    setClaimError(null);
    try {
      await accessService.claim(token, user.id);
      invalidateWallet();
      void refetch();
    } catch (e) {
      setClaimError(e instanceof Error ? e.message : 'claim_failed');
    } finally {
      setClaiming(false);
    }
  };

  const claimed = view.claimed;
  const eventDateLabel = view.eventDate
    ? new Date(view.eventDate).toLocaleString('fr-FR')
    : '';

  return (
    <div className="min-h-screen bg-background pb-8">
      <div className="px-6 pt-12">
        <p className="eyebrow mb-2">Carte INVORA</p>
        <h1 className="font-serif italic text-3xl">{view.eventTitle}</h1>
        <p className="font-mono text-[10px] tracking-widest text-muted-foreground mt-2 uppercase">
          {eventDateLabel}
          {view.eventLocation ? ` · ${view.eventLocation}` : ''}
        </p>

        <div className="mt-6 p-5 rounded-2xl bg-surface border border-border">
          <p className="text-sm text-muted-foreground">Nom</p>
          <p className="text-lg font-medium mt-1">{view.guestName}</p>
          <p className="text-[10px] uppercase tracking-[0.2em] mt-3 text-muted-foreground">
            Type d’accès · {view.accessTypeLabel}
          </p>
          <p className="font-mono text-[10px] mt-2 text-muted-foreground">ID {view.uniqueCode}</p>
          <div className="mt-3">
            <InviterStatusBadge status={view.status} />
            {view.claimed ? (
              <p className="text-[9px] uppercase tracking-[0.2em] mt-2 text-[color:var(--color-success)]">
                Ajouté au wallet
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-6 p-6 flex flex-col items-center bg-surface border border-border rounded-2xl">
          <TicketQrDisplay payload={liveQr ?? view.qrPayload} codeLabel={view.uniqueCode} />
          <p className="text-[9px] text-muted-foreground mt-2 text-center max-w-xs">
            Ce QR change. Une photo expire, et un second passage est refusé.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <button
            type="button"
            className="flex flex-col items-center gap-1 py-3 border border-border rounded-xl text-[10px] uppercase tracking-[0.15em]"
          >
            <Download className="size-4" />
            Télécharger PDF
          </button>
          {!claimed ? (
            isAuthenticated ? (
              <button
                type="button"
                onClick={() => void handleClaim()}
                disabled={claiming}
                className="flex flex-col items-center gap-1 py-3 bg-primary text-primary-foreground rounded-xl text-[10px] uppercase tracking-[0.15em] disabled:opacity-60"
              >
                <Wallet className="size-4" />
                {claiming ? 'Ajout…' : 'Ajouter au wallet'}
              </button>
            ) : (
              <div className="col-span-2">
                <PermissionDeniedState description="Connectez-vous pour ajouter cette invitation à votre wallet." />
              </div>
            )
          ) : (
            <Link
              to={LOVABLE_ROUTES.acces}
              className="flex flex-col items-center justify-center gap-1 py-3 bg-primary text-primary-foreground rounded-xl text-[10px] uppercase tracking-[0.15em]"
            >
              <Wallet className="size-4" />
              Voir mon wallet
            </Link>
          )}
        </div>

        {claimError ? (
          <p className="text-xs text-destructive mt-2 text-center">{claimError}</p>
        ) : null}

        <p className="mt-6 text-xs text-muted-foreground flex items-start gap-2">
          <Shield className="size-4 shrink-0 mt-0.5" />
          {INVITER_ENGINE_COPY.noAccount}
        </p>

        <p className="mt-4 text-center font-mono text-[9px] tracking-widest text-muted-foreground break-all">
          {view.secureLink}
        </p>
      </div>
    </div>
  );
}
