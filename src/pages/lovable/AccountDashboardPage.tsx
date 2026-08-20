import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Mail, Radio, ScanLine, Ticket, Wallet } from 'lucide-react';
import {
  LOVABLE_ROUTES,
  lovableEventDiffusion,
  lovableEventHub,
  lovableEventInviterDistribute,
  lovableEventInviterGuests,
  lovableEventScanner,
  lovableEventVendrePublish,
  lovableEventVendreTickets,
  lovableFinance,
  lovablePartnerCampaign,
} from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { Stat } from '@/components/lovable/Stat';
import { WALLET_COPY } from '@/integration/lovable/product-copy';
import { VOCAB } from '@/integration/lovable/product-vocabulary';
import { useAuth } from '@/hooks/useAuth';
import { useAccountExperiences } from '@/hooks/useAccountExperiences';
import { useWalletAccesses } from '@/hooks/useWalletAccesses';
import {
  EmptyState,
  LoadingPage,
  PermissionDeniedState,
} from '@/components/lovable/ui-states';

export default function AccountDashboardPage() {
  const { profile, isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    organizerEvents,
    partnerCampaigns,
    isLoading,
    scannerResumeEventId,
  } = useAccountExperiences();
  const { data: walletAccesses = [] } = useWalletAccesses();

  const displayName = profile?.full_name?.split(' ')[0] ?? 'vous';
  const flagship = organizerEvents[0];
  const topCampaign = partnerCampaigns[0];
  const invitations = walletAccesses.filter((a) => a.passKind === 'invitation');
  const tickets = walletAccesses.filter((a) => a.passKind === 'ticket');

  const todoRows: { icon: ReactNode; title: string; meta: string; to: string; cta: string }[] = [];
  if (flagship) {
    if (flagship.universe === 'inviter' && flagship.metrics.accesses === 0) {
      todoRows.push({
        icon: <Mail className="size-4" />,
        title: 'Ajouter vos premiers invités',
        meta: flagship.title,
        to: lovableEventInviterGuests(flagship.id),
        cta: 'Invités',
      });
    }
    if (flagship.universe === 'inviter' && flagship.metrics.accesses > 0) {
      todoRows.push({
        icon: <Mail className="size-4" />,
        title: `Distribuer ${flagship.metrics.accesses} accès`,
        meta: flagship.title,
        to: lovableEventInviterDistribute(flagship.id),
        cta: 'Distribuer',
      });
    }
    if (flagship.universe === 'vendre' && flagship.metrics.tickets === 0) {
      todoRows.push({
        icon: <Ticket className="size-4" />,
        title: 'Créer vos billets',
        meta: flagship.title,
        to: lovableEventVendreTickets(flagship.id),
        cta: 'Billets',
      });
    }
    if (flagship.universe === 'vendre') {
      todoRows.push({
        icon: <Ticket className="size-4" />,
        title: 'Publier votre billetterie',
        meta: flagship.title,
        to: lovableEventVendrePublish(flagship.id),
        cta: 'Publier',
      });
    }
    todoRows.push({
      icon: <Radio className="size-4" />,
      title: 'Partager votre expérience',
      meta: flagship.title,
      to: lovableEventDiffusion(flagship.id),
      cta: 'Diffusion',
    });
    if (scannerResumeEventId) {
      todoRows.push({
        icon: <ScanLine className="size-4" />,
        title: 'Ouvrir le scanner',
        meta: 'Contrôle des entrées',
        to: lovableEventScanner(scannerResumeEventId),
        cta: 'Scanner',
      });
    }
  }
  if (authLoading) {
    return (
      <div className="pb-4">
        <RoleContextBar location={VOCAB.dashboard} />
        <LoadingPage label="Connexion à votre compte…" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="pb-4">
        <RoleContextBar location={VOCAB.dashboard} />
        <PermissionDeniedState />
      </div>
    );
  }

  return (
    <div className="pb-4">
      <RoleContextBar location="Compte INVORA" />
      <div className="px-6">
        <PageHeader
          eyebrow="INVORA"
          title={
            <>
              Que faire
              <br />
              <span className="font-serif italic">maintenant, {displayName} ?</span>
            </>
          }
          description="Expériences · Wallet · Diffusion — en 3 niveaux maximum."
        />

        <Link
          to={LOVABLE_ROUTES.decouvrir}
          className="flex items-center gap-3 p-4 mb-6 rounded-xl bg-surface border border-border hover:border-border-strong transition"
        >
          <Compass className="size-5 shrink-0 text-muted-foreground" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Découvrir un lieu</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              Musées, galeries, parcs — trouvez votre prochain accès
            </p>
          </div>
          <ArrowUpRight className="size-4 text-muted-foreground" />
        </Link>

        <p className="eyebrow mb-3 mt-2">À faire maintenant</p>
        {isLoading ? (
          <p className="text-sm text-muted-foreground mb-4 animate-pulse">Synchronisation…</p>
        ) : null}
        <div className="space-y-2 mb-6">
          {todoRows.slice(0, 5).map((row) => (
            <DashboardActionRow key={`${row.to}-${row.title}`} {...row} />
          ))}
          {flagship && todoRows.length === 0 ? (
            <DashboardActionRow
              icon={<ArrowUpRight className="size-4" />}
              title={flagship.title}
              meta={`${flagship.universe.toUpperCase()} · piloter l’expérience`}
              to={lovableEventHub(flagship.id)}
              cta="Hub"
            />
          ) : null}
          {invitations[0] ? (
            <DashboardActionRow
              icon={<Mail className="size-4" />}
              title="Invitation reçue"
              meta={invitations[0].eventTitle}
              to={LOVABLE_ROUTES.acces}
              cta="Wallet"
            />
          ) : null}
          {tickets[0] ? (
            <DashboardActionRow
              icon={<Ticket className="size-4" />}
              title="Billet reçu"
              meta={tickets[0].eventTitle}
              to={LOVABLE_ROUTES.acces}
              cta="Wallet"
            />
          ) : null}
          {topCampaign ? (
            <DashboardActionRow
              icon={<Radio className="size-4" />}
              title={topCampaign.eventTitle}
              meta="Campagne · Diffusion"
              to={lovablePartnerCampaign(topCampaign.id)}
              cta="Campagne"
            />
          ) : null}
          {organizerEvents.length === 0 && !invitations[0] && !tickets[0] ? (
            <EmptyState
              title="Créez votre première expérience"
              description="INVITER ou VENDRE — un seul choix au studio."
              ctaLabel="Créer"
              ctaTo={LOVABLE_ROUTES.creer}
            />
          ) : null}
        </div>

        <p className="eyebrow mb-3 mt-8">{VOCAB.experiences}</p>
        {organizerEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground mb-4">
            Aucune expérience.{' '}
            <Link to={LOVABLE_ROUTES.creer} className="underline">
              Créer
            </Link>
          </p>
        ) : (
          <ul className="space-y-2 mb-4">
            {organizerEvents.slice(0, 3).map((e) => (
              <li key={e.id}>
                <Link
                  to={lovableEventHub(e.id)}
                  className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border"
                >
                  <div>
                    <p className="text-sm font-medium">{e.title}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      {e.universe.toUpperCase()} · {e.status}
                    </p>
                  </div>
                  <ArrowUpRight className="size-4 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link
          to={LOVABLE_ROUTES.evenements}
          className="block text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-8"
        >
          Toutes les expériences
        </Link>

        <Link
          to={LOVABLE_ROUTES.wallet}
          className="flex items-center gap-3 p-4 mb-6 rounded-xl bg-primary text-primary-foreground"
        >
          <Wallet className="size-5 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">{WALLET_COPY.title}</p>
            <p className="text-[10px] opacity-80 mt-0.5">
              {invitations.length} invitation{invitations.length !== 1 ? 's' : ''} ·{' '}
              {tickets.length} billet{tickets.length !== 1 ? 's' : ''}
            </p>
          </div>
          <ArrowUpRight className="size-4" />
        </Link>

        <p className="eyebrow mb-3">Vue d’ensemble</p>
        <div className="grid grid-cols-3 gap-3 py-4 border-t border-border">
          <Stat label={VOCAB.experiences} value={String(organizerEvents.length)} />
          <Stat label={WALLET_COPY.title} value={String(walletAccesses.length)} />
          <Stat label="Diffusion" value={String(partnerCampaigns.length)} />
        </div>

        <Link
          to={lovableFinance()}
          className="block text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-2"
        >
          Finance · solde & retraits
        </Link>
      </div>
    </div>
  );
}

function DashboardActionRow({
  icon,
  title,
  meta,
  to,
  cta,
}: {
  icon: React.ReactNode;
  title: string;
  meta: string;
  to: string;
  cta: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 p-4 rounded-xl bg-surface border border-border"
    >
      <span className="text-muted-foreground">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{title}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5">{meta}</p>
      </div>
      <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground shrink-0">
        {cta}
      </span>
    </Link>
  );
}
