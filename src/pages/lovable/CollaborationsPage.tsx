import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { PageHeader } from '@/components/lovable/PageHeader';
import { PartnerWorkflowStrip } from '@/components/lovable/PartnerWorkflowStrip';
import { Stat } from '@/components/lovable/Stat';
import { NextActionCard } from '@/components/lovable/NextActionCard';
import {
  lovablePartnerAnalytics,
  lovablePartnerCampaign,
  lovablePartnerWallet,
  lovablePartnerWithdrawals,
  LOVABLE_ROUTES,
} from '@/lib/constants';
import { PARTNER_ENGINE_COPY } from '@/integration/lovable/product-copy';
import { usePartnerDashboard } from '@/hooks/usePartnerDashboard';
import { AuthGate, AsyncSection } from '@/components/lovable/PageGates';
/** Collaborations partenaire — hors nav principale (Phase 12B). */
export default function CollaborationsPage() {
  const { data, isBlocking, isError, error, refetch } = usePartnerDashboard();

  return (
    <AuthGate deniedDescription="Connectez-vous pour voir vos collaborations.">
      <CollaborationsContent
        data={data}
        isBlocking={isBlocking}
        isError={isError}
        error={error}
        onRetry={() => void refetch()}
      />
    </AuthGate>
  );
}

function CollaborationsContent({
  data,
  isBlocking,
  isError,
  error,
  onRetry,
}: {
  data: ReturnType<typeof usePartnerDashboard>['data'];
  isBlocking: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
}) {
  if (isBlocking) {
    return (
      <div className="pb-4">
        <RoleContextBar location="Collaborations" />
        <div className="px-6">
          <AsyncSection isLoading isError={false} error={null}>
            <span />
          </AsyncSection>
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="pb-4">
        <RoleContextBar location="Collaborations" />
        <div className="px-6">
          <AsyncSection isLoading={false} isError error={error} onRetry={onRetry}>
            <span />
          </AsyncSection>
        </div>
      </div>
    );
  }

  const { profile, campaigns, wallet } = data;
  const top = campaigns[0];

  return (
    <div className="pb-4">
      <RoleContextBar location="Collaborations" />
      <div className="px-6">
        <PageHeader
          eyebrow="Compte"
          title={
            <>
              Collaborations
              <br />
              <span className="font-serif italic">{profile.displayName}.</span>
            </>
          }
          description={PARTNER_ENGINE_COPY.subtitle}
        />

        <PartnerWorkflowStrip currentStep={2} />

        {top ? (
          <NextActionCard
            title={top.eventTitle}
            description={`${top.universe.toUpperCase()} · ${top.conversions} conversions`}
            to={lovablePartnerCampaign(top.id)}
            cta="Promouvoir"
          />
        ) : null}

        <div className="grid grid-cols-2 gap-3 my-4">
          <Stat label="Disponible" value={`${(wallet.availableFcfa / 100).toFixed(0)} €`} />
          <Stat label="Campagnes" value={String(campaigns.length)} />
        </div>

        <ul className="space-y-2 mb-6">
          {campaigns.map((c) => (
            <li key={c.id}>
              <Link
                to={lovablePartnerCampaign(c.id)}
                className="flex items-center justify-between p-4 rounded-xl bg-surface border border-border"
              >
                <div>
                  <p className="text-sm font-medium">{c.eventTitle}</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {c.universe.toUpperCase()} · {c.conversions} conv.
                  </p>
                </div>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex gap-4 justify-center text-[10px] uppercase tracking-[0.18em]">
          <Link to={lovablePartnerWallet()} className="text-muted-foreground hover:text-foreground">
            Wallet partenaire
          </Link>
          <Link to={lovablePartnerWithdrawals()} className="text-muted-foreground hover:text-foreground">
            Retraits
          </Link>
          <Link to={lovablePartnerAnalytics()} className="text-muted-foreground hover:text-foreground">
            Analytics
          </Link>
        </div>

        <Link
          to={LOVABLE_ROUTES.accueil}
          className="block mt-8 text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
        >
          Retour au tableau de bord
        </Link>
      </div>
    </div>
  );
}
