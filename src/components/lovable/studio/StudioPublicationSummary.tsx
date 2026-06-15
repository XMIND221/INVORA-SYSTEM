import type { ReactNode } from 'react';
import { STUDIO_AFTER_PUBLISH, STUDIO_TYPE_AUTO_VISIBILITY, STUDIO_TYPE_OPTIONS } from '@/integration/lovable/product-copy';
import { VOCAB } from '@/integration/lovable/product-vocabulary';
import type { ExperienceDraft } from '@/types/event';
import type { EventUniverse } from '@/types/event';

type StudioPublicationSummaryProps = {
  draft: ExperienceDraft;
  coverPreviewUrl?: string;
};

export function StudioPublicationSummary({ draft, coverPreviewUrl }: StudioPublicationSummaryProps) {
  const universe = draft.universe as EventUniverse | undefined;
  const typeCopy = universe ? STUDIO_TYPE_OPTIONS[universe] : null;

  return (
    <div className="space-y-4">
      <p className="eyebrow">Résumé avant publication</p>

      {coverPreviewUrl ? (
        <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden border border-border">
          <img src={coverPreviewUrl} alt="" className="w-full h-full object-cover" />
        </div>
      ) : null}

      <dl className="rounded-2xl border border-border bg-surface divide-y divide-border text-sm">
        <SummaryRow label="Nom">{draft.title?.trim() || '—'}</SummaryRow>
        <SummaryRow label="Date">{draft.dateLabel?.trim() || '—'}</SummaryRow>
        <SummaryRow label="Lieu">{draft.location?.trim() || '—'}</SummaryRow>
        {draft.description?.trim() ? (
          <SummaryRow label="Description">
            <span className="line-clamp-3">{draft.description}</span>
          </SummaryRow>
        ) : null}
        <SummaryRow label="Type">
          <span className="font-medium uppercase tracking-wide">{typeCopy?.title ?? '—'}</span>
          {typeCopy ? (
            <span className="block text-[11px] text-muted-foreground font-normal mt-0.5 normal-case tracking-normal">
              {typeCopy.oneLine}
            </span>
          ) : null}
        </SummaryRow>
        {universe ? (
          <SummaryRow label="Visibilité">
            <span className="text-xs text-muted-foreground">{STUDIO_TYPE_AUTO_VISIBILITY[universe]}</span>
          </SummaryRow>
        ) : null}
      </dl>

      {universe ? (
        <p className="text-xs text-muted-foreground p-4 rounded-xl bg-surface border border-border leading-relaxed">
          {STUDIO_AFTER_PUBLISH[universe]}
        </p>
      ) : null}

      <p className="text-[10px] text-muted-foreground text-center">
        Publication → hub {VOCAB.experience.toLowerCase()} · réglages avancés ensuite.
      </p>
    </div>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="px-4 py-3 flex flex-col gap-0.5 sm:flex-row sm:gap-4">
      <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground shrink-0 sm:w-28">
        {label}
      </dt>
      <dd className="flex-1 min-w-0">{children}</dd>
    </div>
  );
}
