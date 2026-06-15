import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Copy, Mail, MessageCircle, Smartphone } from 'lucide-react';
import {
  lovableEventHub,
  lovableEventInviterGuests,
  lovableInvitePublic,
} from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { inviterService } from '@/services/inviter.service';
import { useDistributeInvitations, useInviterGuests } from '@/hooks/useInviter';
import { DISTRIBUTION_STATUS_LABEL } from '@/integration/lovable/product-copy';
import type { DistributionChannel, InviterGuest } from '@/types/inviter';
import { toast } from 'sonner';
import { AsyncSection } from '@/components/lovable/PageGates';
import { LoadingCard } from '@/components/lovable/ui-states';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import type { OrganizerEventRecord } from '@/hooks/useOrganizerEvent';

export default function InviterDistributePage() {
  return (
    <OrganizerEventShell location="Distribuer">
      {({ eventId, event }) => {
        if (event.universe !== 'inviter') {
          return <Navigate to={lovableEventHub(eventId)} replace />;
        }
        return <InviterDistributeContent eventId={eventId} event={event} />;
      }}
    </OrganizerEventShell>
  );
}

function distributionStatusLabel(status: InviterGuest['status']): string {
  return DISTRIBUTION_STATUS_LABEL[status] ?? status;
}

function InviterDistributeContent({
  eventId,
  event,
}: {
  eventId: string;
  event: OrganizerEventRecord;
}) {
  const [whatsapp, setWhatsapp] = useState(true);
  const [email, setEmail] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const guestsQuery = useInviterGuests(eventId);
  const allGuests = guestsQuery.data ?? [];
  const distributeMutation = useDistributeInvitations(eventId);

  const channels: DistributionChannel[] = [
    ...(whatsapp ? (['whatsapp'] as const) : []),
    ...(email ? (['email'] as const) : []),
  ];

  const pendingIds = allGuests.filter((g) => g.status === 'created').map((g) => g.id);

  const handleDistributeAll = async () => {
    if (pendingIds.length === 0 || channels.length === 0) {
      toast.error('Aucun accès en attente ou canal sélectionné');
      return;
    }
    setError(null);
    try {
      await distributeMutation.mutateAsync({ guestIds: pendingIds, channels });
      toast.success(`${pendingIds.length} accès distribués`);
      void guestsQuery.refetch();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'distribution_failed';
      setError(msg);
      toast.error(msg);
    }
  };

  const handleDistributeOne = async (guestId: string) => {
    if (channels.length === 0) {
      toast.error('Sélectionnez au moins un canal');
      return;
    }
    setError(null);
    try {
      await distributeMutation.mutateAsync({ guestIds: [guestId], channels });
      toast.success('Accès distribué');
      void guestsQuery.refetch();
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'distribution_failed';
      setError(msg);
      toast.error(msg);
    }
  };

  const copyLink = async (guest: InviterGuest) => {
    const url = `${window.location.origin}${lovableInvitePublic(guest.token)}`;
    await navigator.clipboard.writeText(url);
    toast.success('Lien copié');
  };

  const shareWhatsApp = (guest: InviterGuest) => {
    const share = inviterService.buildSharePayload(guest, event.title);
    window.open(`https://wa.me/?text=${encodeURIComponent(share.whatsapp)}`, '_blank', 'noopener');
  };

  const shareEmail = (guest: InviterGuest) => {
    const share = inviterService.buildSharePayload(guest, event.title);
    window.location.href = `mailto:${guest.email ?? ''}?subject=${encodeURIComponent(share.emailSubject)}&body=${encodeURIComponent(share.emailBody)}`;
  };

  const shareSms = (guest: InviterGuest) => {
    const share = inviterService.buildSharePayload(guest, event.title);
    window.location.href = `sms:${guest.phone}?body=${encodeURIComponent(share.whatsapp)}`;
  };

  const busy = distributeMutation.isPending;

  return (
    <div className="pb-4">
      <RoleContextBar location="Distribuer" />
      <div className="px-6 max-w-lg mx-auto">
        <Link
          to={lovableEventHub(eventId)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          Expérience
        </Link>

        <PageHeader
          eyebrow="Distribution"
          title={
            <>
              Distribuer
              <br />
              <span className="font-serif italic">les accès.</span>
            </>
          }
          description="Lien personnel · QR · carte INVORA générés automatiquement pour chaque invité."
        />

        <div className="grid grid-cols-2 gap-2 mb-4">
          <ChannelToggle
            active={whatsapp}
            onClick={() => setWhatsapp((v) => !v)}
            icon={<MessageCircle className="size-4" />}
            label="WhatsApp"
          />
          <ChannelToggle
            active={email}
            onClick={() => setEmail((v) => !v)}
            icon={<Mail className="size-4" />}
            label="Email"
          />
        </div>

        <AsyncSection
          isLoading={guestsQuery.isBlocking}
          isError={guestsQuery.isError}
          error={guestsQuery.error}
          onRetry={() => void guestsQuery.refetch()}
          skeleton={
            <div className="space-y-2 mb-6">
              <LoadingCard />
              <LoadingCard />
            </div>
          }
        >
          <ul className="space-y-3 mb-6">
            {allGuests.length === 0 ? (
              <li className="text-sm text-muted-foreground p-4 border border-border rounded-xl">
                Aucun invité —{' '}
                <Link to={lovableEventInviterGuests(eventId)} className="underline">
                  ajoutez des invités
                </Link>
              </li>
            ) : (
              allGuests.map((g) => (
                <li key={g.id} className="p-4 rounded-xl bg-surface border border-border">
                  <div className="flex justify-between gap-2 mb-2">
                    <div>
                      <p className="text-sm font-medium">
                        {g.firstName} {g.lastName}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 uppercase tracking-wide">
                        {g.accessTypeCode}
                      </p>
                    </div>
                    <span className="text-[9px] uppercase tracking-[0.15em] px-2 py-1 border border-border rounded-full shrink-0">
                      {distributionStatusLabel(g.status)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <ActionChip icon={<Copy className="size-3" />} label="Copier lien" onClick={() => void copyLink(g)} />
                    <ActionChip icon={<MessageCircle className="size-3" />} label="WhatsApp" onClick={() => shareWhatsApp(g)} />
                    <ActionChip icon={<Mail className="size-3" />} label="Email" onClick={() => shareEmail(g)} />
                    <ActionChip icon={<Smartphone className="size-3" />} label="SMS" onClick={() => shareSms(g)} />
                  </div>
                  {g.status === 'created' && (
                    <button
                      type="button"
                      disabled={busy || channels.length === 0}
                      onClick={() => void handleDistributeOne(g.id)}
                      className="mt-3 w-full py-2 text-[10px] uppercase tracking-[0.2em] border border-border rounded-lg disabled:opacity-40"
                    >
                      Envoyer
                    </button>
                  )}
                </li>
              ))
            )}
          </ul>

          {error ? (
            <p className="text-xs text-destructive mb-4 p-3 border border-destructive/30 rounded-lg">{error}</p>
          ) : null}

          <button
            type="button"
            disabled={busy || pendingIds.length === 0 || channels.length === 0}
            onClick={() => void handleDistributeAll()}
            className="w-full py-4 bg-primary text-primary-foreground rounded-2xl text-sm font-medium disabled:opacity-40"
          >
            Tout envoyer ({pendingIds.length})
          </button>
        </AsyncSection>
      </div>
    </div>
  );
}

function ChannelToggle({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-2 py-4 rounded-xl border transition ${
        active ? 'bg-primary text-primary-foreground border-primary' : 'bg-surface border-border text-muted-foreground'
      }`}
    >
      {icon}
      <span className="text-[10px] uppercase tracking-[0.2em]">{label}</span>
    </button>
  );
}

function ActionChip({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 px-2 py-1 text-[9px] uppercase tracking-[0.12em] border border-border rounded-md hover:border-border-strong"
    >
      {icon}
      {label}
    </button>
  );
}
