import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, MapPin, Phone, Mail as MailIcon, Clock, Globe } from 'lucide-react';
import { lovableTicketPurchase } from '@/lib/constants';
import { vendreService } from '@/services/vendre.service';
import { partnerService } from '@/services/partner.service';
import { parseRefFromSearchParams, setStoredPartnerCampaignCode } from '@/lib/partner-attribution';
import { isTicketTypePurchasable } from '@/features/engines/vendre.engine';
import { TicketingStatusBadge } from '@/components/lovable/TicketingStatusBadge';
import { usePublicEventMeta } from '@/hooks/usePublicEventMeta';
import { useEventTicketTypes } from '@/hooks/useEventTicketTypes';
import { LoadingPage, NetworkErrorState, NotFoundState } from '@/components/lovable/ui-states';
import type { TicketingStatus, VendreTicketType } from '@/types/vendre';

export default function PublicTicketingPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const [searchParams] = useSearchParams();
  const eventQuery = usePublicEventMeta(eventId);
  const event = eventQuery.data;
  const catalogQuery = useEventTicketTypes(eventId);
  const catalog = catalogQuery.data;
  const loading = eventQuery.isBlocking || catalogQuery.isBlocking;
  const isError = eventQuery.isError || catalogQuery.isError;

  useEffect(() => {
    if (eventId) void vendreService.recordPageView(eventId);
  }, [eventId]);

  useEffect(() => {
    const ref = parseRefFromSearchParams(searchParams);
    if (!ref || !eventId) return;
    void partnerService.recordClick(ref, eventId).then((r) => {
      setStoredPartnerCampaignCode(r.campaignCode);
      void partnerService.recordOpen(r.campaignCode);
    });
  }, [eventId, searchParams]);

  if (loading) {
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
          message="Impossible de charger cette page. Vérifiez votre connexion et réessayez."
          onRetry={() => {
            void eventQuery.refetch();
            void catalogQuery.refetch();
          }}
        />
      </div>
    );
  }

  if (!event || event.universe !== 'vendre') {
    return (
      <div className="min-h-screen bg-background">
        <NotFoundState title="Page introuvable" backTo="/" backLabel="Accueil" />
      </div>
    );
  }

  const status = catalog?.status ?? 'draft';
  const types = catalog?.types ?? [];
  const billets = types.filter((t) => t.productKind !== 'pass');
  const pass = types.filter((t) => t.productKind === 'pass');
  const profile = event.venueProfile ?? {};
  const hasContact = profile.contactPhone || profile.contactEmail || profile.website || profile.openingHours;

  return (
    <div className="min-h-screen bg-background pb-12">
      <div
        className="h-56 bg-surface border-b border-border bg-cover bg-center"
        style={{
          backgroundImage: event.coverUrl
            ? `linear-gradient(180deg, transparent 40%, oklch(0.07 0 0)), url(${event.coverUrl})`
            : 'linear-gradient(180deg, oklch(0.2 0 0), oklch(0.07 0 0))',
        }}
      />
      <div className="px-6 -mt-8">
        <p className="eyebrow">{event.isProfessionalVenue ? 'INVORA · Lieu' : 'INVORA · Billetterie'}</p>
        <h1 className="font-serif italic text-4xl mt-2">{event.title}</h1>
        {event.locationAddress && (
          <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" />
            {event.locationAddress}
          </p>
        )}
        <div className="mt-3">
          <TicketingStatusBadge status={status} />
        </div>
        {event.description && (
          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">{event.description}</p>
        )}

        {hasContact && (
          <div className="mt-6 p-4 rounded-2xl bg-surface border border-border space-y-2">
            <p className="eyebrow mb-1">Informations pratiques</p>
            {profile.openingHours && (
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Clock className="size-3.5 shrink-0" /> {profile.openingHours}
              </p>
            )}
            {profile.contactPhone && (
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Phone className="size-3.5 shrink-0" /> {profile.contactPhone}
              </p>
            )}
            {profile.contactEmail && (
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <MailIcon className="size-3.5 shrink-0" /> {profile.contactEmail}
              </p>
            )}
            {profile.website && (
              <p className="text-xs text-muted-foreground flex items-center gap-2">
                <Globe className="size-3.5 shrink-0" /> {profile.website}
              </p>
            )}
          </div>
        )}

        <p className="eyebrow mt-8 mb-3">Billets & Pass</p>

        {types.length === 0 ? (
          <p className="text-sm text-muted-foreground p-4 border border-dashed border-border rounded-2xl">
            Aucun billet ni pass publié pour le moment.
          </p>
        ) : (
          <>
            {billets.length > 0 && (
              <>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                  Billets — accès ponctuel
                </p>
                <ul className="space-y-3 mb-6">
                  {billets.map((t) => (
                    <TicketRow key={t.id} type={t} eventId={eventId!} status={status} />
                  ))}
                </ul>
              </>
            )}
            {pass.length > 0 && (
              <>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-2">
                  Pass — accès selon conditions
                </p>
                <ul className="space-y-3">
                  {pass.map((t) => (
                    <TicketRow key={t.id} type={t} eventId={eventId!} status={status} />
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function TicketRow({
  type: t,
  eventId,
  status,
}: {
  type: VendreTicketType;
  eventId: string;
  status: TicketingStatus;
}) {
  const ok = isTicketTypePurchasable(t, status);
  if (!t.isActive) return null;

  return (
    <li className="p-4 rounded-2xl bg-surface border border-border">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-medium">{t.name}</p>
          {t.description && <p className="text-xs text-muted-foreground mt-1">{t.description}</p>}
        </div>
        <p className="font-mono text-sm shrink-0 ml-3">
          {t.priceFcfa === 0 ? 'Gratuit' : `${t.priceFcfa.toLocaleString('fr-FR')} FCFA`}
        </p>
      </div>
      <p className="text-[10px] text-muted-foreground mt-2">
        {t.quantity === null
          ? 'Stock illimité'
          : `${Math.max(0, t.quantity - t.soldCount)} places restantes`}
      </p>
      {t.entriesAllowed != null && (
        <p className="text-[10px] text-muted-foreground mt-1">
          {t.entriesAllowed} entrée{t.entriesAllowed > 1 ? 's' : ''} autorisée{t.entriesAllowed > 1 ? 's' : ''}
        </p>
      )}
      {t.validUntil && (
        <p className="text-[10px] text-muted-foreground mt-1">
          Valide jusqu'au {new Date(t.validUntil).toLocaleDateString('fr-FR')}
        </p>
      )}
      {t.conditions && <p className="text-[10px] text-muted-foreground mt-1">{t.conditions}</p>}
      {ok && (
        <Link
          to={`${lovableTicketPurchase(eventId)}?type=${t.id}`}
          onClick={() => void vendreService.recordCartAdd(eventId)}
          className="mt-3 inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-primary"
        >
          Choisir
          <ArrowUpRight className="size-3" />
        </Link>
      )}
    </li>
  );
}
