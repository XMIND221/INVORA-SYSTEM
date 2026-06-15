import { Link } from 'react-router-dom';
import { ArrowLeft, Clock } from 'lucide-react';
import {
  lovableEventDiffusionPartenaires,
  lovableEventDiffusionMedias,
  lovableEventHub,
  lovablePublicTicketing,
} from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { EventSpaceTabs } from '@/components/lovable/EventSpaceTabs';
import { DIFFUSION_PHASES } from '@/integration/lovable/product-copy';
import { getVendrePromoAssets } from '@/features/engines/vendre.engine';
import { getPartnerDiffusionPhases } from '@/features/engines/partner.engine';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import type { OrganizerEventRecord } from '@/hooks/useOrganizerEvent';

export default function DiffusionHubPage() {
  return (
    <OrganizerEventShell location="DIFFUSION">
      {({ event }) => <DiffusionHubContent event={event} />}
    </OrganizerEventShell>
  );
}

function DiffusionHubContent({ event }: { event: OrganizerEventRecord }) {
  const promoAssets = event.universe === 'vendre' ? getVendrePromoAssets() : [];
  const partnerPhases = getPartnerDiffusionPhases();

  return (
    <div className="px-6">
        <Link
          to={lovableEventHub(event.id)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          {event.title}
        </Link>

        <EventSpaceTabs universe={event.universe} />

        <PageHeader
          eyebrow="Espace DIFFUSION"
          title={
            <>
              Faire connaître
              <br />
              <span className="font-serif italic">l’expérience.</span>
            </>
          }
          description="Réseaux · partenaires · médias · avant · pendant · après."
        />
        <div className="mt-4" />

        <div className="grid grid-cols-2 gap-2 mt-4 mb-6">
          <Link
            to={lovableEventDiffusionPartenaires(event.id)}
            className="p-4 rounded-xl bg-surface border border-border text-sm font-medium"
          >
            Partenaires
          </Link>
          <Link
            to={lovableEventDiffusionMedias(event.id)}
            className="p-4 rounded-xl bg-surface border border-border text-sm font-medium"
          >
            Médias
          </Link>
        </div>

        <p className="eyebrow mb-3">Cycle de diffusion</p>
        <div className="space-y-3">
          {DIFFUSION_PHASES.map((phase) => (
            <article
              key={phase.key}
              className="p-5 rounded-2xl bg-surface border border-border"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-serif italic text-xl">{phase.label}</p>
                <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-[0.2em] text-muted-foreground px-2 py-0.5 border border-border rounded-full">
                  <Clock className="size-3" />
                  Bientôt
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{phase.description}</p>
            </article>
          ))}
        </div>

        {event.universe === 'vendre' && promoAssets.length > 0 ? (
          <>
            <p className="eyebrow mt-8 mb-3">Promotion billetterie</p>
            <div className="space-y-3">
              {promoAssets.map((a) => (
                <article key={a.key} className="p-4 rounded-xl bg-surface border border-border">
                  <p className="font-medium">{a.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{a.description}</p>
                </article>
              ))}
            </div>
            <p className="mt-4 text-center font-mono text-[10px] tracking-widest text-muted-foreground break-all">
              {lovablePublicTicketing(event.id)}
            </p>
          </>
        ) : null}

        <p className="eyebrow mt-8 mb-3">Collaborations</p>
        <ul className="space-y-3">
          {partnerPhases.map((p) => (
            <li key={p.key} className="p-5 rounded-2xl bg-surface border border-border">
              <p className="font-serif italic text-xl">{p.label}</p>
              <p className="text-sm text-muted-foreground mt-1">{p.description}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {p.actions.map((a) => (
                  <span
                    key={a}
                    className="text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 border border-border rounded-full"
                  >
                    {a}
                  </span>
                ))}
              </ul>
            </li>
          ))}
        </ul>
    </div>
  );
}
