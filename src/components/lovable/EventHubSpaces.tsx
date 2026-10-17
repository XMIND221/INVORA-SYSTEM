import { Link } from 'react-router-dom';
import {
  lovableEventDiffusion,
  lovableEventInviterDistribute,
  lovableEventInviterGuests,
  lovableEventScanner,
  lovableEventSeating,
  lovableEventVendrePublish,
  lovableEventVendreTickets,
} from '@/lib/constants';
import { hubSpaceUiState } from '@/lib/experience-universe';
import { HUB_SPACE_COPY, HUB_SPACE_INACTIVE, STUDIO_TYPE_OPTIONS } from '@/integration/lovable/product-copy';
import type { OrganizerEventRecord } from '@/types/organizer-event';

type EventHubSpacesProps = {
  event: OrganizerEventRecord;
};

type SpaceConfig = {
  key: 'inviter' | 'vendre' | 'diffusion' | 'scanner';
  copy: (typeof HUB_SPACE_COPY)[keyof typeof HUB_SPACE_COPY];
  primaryTo: string;
  links: { label: string; to: string }[];
};

export function EventHubSpaces({ event }: EventHubSpacesProps) {
  const { id: eventId, universe } = event;

  const spaces: SpaceConfig[] = [
    {
      key: 'inviter',
      copy: HUB_SPACE_COPY.inviter,
      primaryTo: lovableEventInviterGuests(eventId),
      links: [
        { label: 'Ajouter invités', to: lovableEventInviterGuests(eventId) },
        { label: 'Distribuer accès', to: lovableEventInviterDistribute(eventId) },
        { label: 'Suivre confirmations', to: lovableEventInviterGuests(eventId) },
      ],
    },
    {
      key: 'vendre',
      copy: HUB_SPACE_COPY.vendre,
      primaryTo: lovableEventVendreTickets(eventId),
      links: [
        { label: 'Créer billets', to: lovableEventVendreTickets(eventId) },
        { label: 'Publier billetterie', to: lovableEventVendrePublish(eventId) },
        { label: 'Suivre ventes', to: lovableEventVendreTickets(eventId) },
      ],
    },
    {
      key: 'diffusion',
      copy: HUB_SPACE_COPY.diffusion,
      primaryTo: lovableEventDiffusion(eventId),
      links: [
        { label: 'Partager', to: lovableEventDiffusion(eventId) },
        { label: 'Campagnes', to: lovableEventDiffusion(eventId) },
        { label: 'Partenaires', to: `${lovableEventDiffusion(eventId)}/partenaires` },
      ],
    },
    {
      key: 'scanner',
      copy: HUB_SPACE_COPY.scanner,
      primaryTo: lovableEventScanner(eventId),
      links: [
        { label: 'Scanner QR', to: lovableEventScanner(eventId) },
        { label: 'Historique', to: `${lovableEventScanner(eventId)}/historique` },
        { label: 'Contrôle accès', to: lovableEventScanner(eventId) },
      ],
    },
  ];

  const activeTypeLabel = STUDIO_TYPE_OPTIONS[universe].title;

  return (
    <div className="space-y-4 mt-6">
      <Link
        to={lovableEventSeating(eventId)}
        className="block rounded-2xl border border-border bg-surface p-4"
      >
        <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-1">
          Préparer
        </p>
        <p className="text-sm font-medium">Plan de salle</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Tables, places et zones — calcul automatique.
        </p>
      </Link>
      {spaces.map((space) => {
        const uiState = hubSpaceUiState(universe, space.key);
        const inactive = uiState === 'inactive';
        const inactiveCopy =
          space.key === 'inviter'
            ? HUB_SPACE_INACTIVE.inviterForVendreEvent
            : HUB_SPACE_INACTIVE.vendreForInviterEvent;

        return (
          <section
            key={space.key}
            className={`rounded-2xl border p-4 ${
              inactive
                ? 'border-border/40 bg-surface/30 opacity-75'
                : uiState === 'primary'
                  ? 'border-primary/30 bg-surface'
                  : 'border-border bg-surface'
            }`}
            aria-disabled={inactive}
          >
            <div className="flex items-center justify-between gap-2 mb-3 border-b border-border pb-2">
              <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                {space.copy.title}
              </p>
              {inactive ? (
                <span className="text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border border-border text-muted-foreground">
                  {HUB_SPACE_INACTIVE.badge}
                </span>
              ) : null}
            </div>

            {inactive ? (
              <p className="text-xs text-muted-foreground mb-4 leading-relaxed">{inactiveCopy}</p>
            ) : (
              <ul className="space-y-1.5 mb-4">
                {space.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground hover:text-foreground transition"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {inactive ? (
              <div
                className="w-full py-3.5 rounded-xl text-center text-sm font-medium border border-dashed border-border text-muted-foreground"
                aria-hidden
              >
                {space.copy.primaryCta}
              </div>
            ) : (
              <Link
                to={space.primaryTo}
                className={`block w-full py-3.5 rounded-xl text-center text-sm font-medium touch-manipulation ${
                  uiState === 'primary'
                    ? 'bg-primary text-primary-foreground'
                    : 'border border-border bg-background hover:border-border-strong'
                }`}
              >
                {space.copy.primaryCta}
              </Link>
            )}
          </section>
        );
      })}

      <p className="text-[10px] text-muted-foreground text-center px-2">
        Type d’expérience : <span className="font-medium">{activeTypeLabel}</span> — DIFFUSION et
        SCANNER disponibles pour toutes les expériences.
      </p>
    </div>
  );
}
