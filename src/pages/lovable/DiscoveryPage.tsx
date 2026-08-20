import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { LoadingPage, NetworkErrorState } from '@/components/lovable/ui-states';
import { lovablePublicTicketing } from '@/lib/constants';
import { discoveryService } from '@/services/discovery.service';
import { ESTABLISHMENT_TYPE_LABEL, type EstablishmentType } from '@/types/professional';
import type { DiscoveredVenue } from '@/types/discovery';

const FILTER_TYPES: EstablishmentType[] = [
  'musee',
  'parc',
  'galerie',
  'exposition',
  'site_touristique',
  'centre_culturel',
];

export default function DiscoveryPage() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<EstablishmentType | null>(null);
  const [venues, setVenues] = useState<DiscoveredVenue[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const handle = setTimeout(() => {
      setError(false);
      discoveryService
        .listVenues({ search: search || undefined, establishmentType: type ?? undefined })
        .then((list) => {
          if (!cancelled) setVenues(list);
        })
        .catch(() => {
          if (!cancelled) setError(true);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [search, type]);

  return (
    <div className="pb-4">
      <RoleContextBar location="Découvrir" />
      <div className="px-6">
        <PageHeader
          eyebrow="INVORA"
          title={
            <>
              Découvrir
              <br />
              <span className="font-serif italic">un lieu.</span>
            </>
          }
          description="Musées, galeries, parcs, sites touristiques — trouvez un accès en quelques secondes."
        />

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Nom du lieu, catégorie, ville…"
            className="w-full pl-10 pr-4 py-3 bg-surface border border-border rounded-xl text-sm"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 mb-6 -mx-6 px-6">
          <button
            type="button"
            onClick={() => setType(null)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] border ${
              type === null ? 'border-foreground bg-surface-2' : 'border-border text-muted-foreground'
            }`}
          >
            Tous
          </button>
          {FILTER_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t === type ? null : t)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.14em] border ${
                type === t ? 'border-foreground bg-surface-2' : 'border-border text-muted-foreground'
              }`}
            >
              {ESTABLISHMENT_TYPE_LABEL[t]}
            </button>
          ))}
        </div>

        {error && (
          <NetworkErrorState
            message="Impossible de charger les lieux. Vérifiez votre connexion et réessayez."
            onRetry={() => setSearch((s) => s)}
          />
        )}

        {!error && venues === null && <LoadingPage label="Recherche en cours…" />}

        {!error && venues !== null && venues.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-12 border border-dashed border-border rounded-2xl">
            Aucun lieu ne correspond à votre recherche.
          </p>
        )}

        {!error && venues !== null && venues.length > 0 && (
          <ul className="space-y-3">
            {venues.map((v) => (
              <VenueCard key={v.id} venue={v} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function VenueCard({ venue }: { venue: DiscoveredVenue }) {
  return (
    <li>
      <Link
        to={lovablePublicTicketing(venue.id)}
        className="flex gap-3 p-3 rounded-2xl bg-surface border border-border hover:border-border-strong transition"
      >
        <div className="size-20 shrink-0 rounded-xl overflow-hidden bg-surface-2">
          {venue.coverUrl ? (
            <img src={venue.coverUrl} alt="" className="size-full object-cover" />
          ) : (
            <div className="size-full flex items-center justify-center text-muted-foreground text-[10px] uppercase tracking-widest">
              INVORA
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 py-0.5">
          <p className="text-sm font-medium truncate">{venue.title}</p>
          <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground mt-1">
            {venue.establishmentType ? ESTABLISHMENT_TYPE_LABEL[venue.establishmentType] : '—'}
            {venue.city ? ` · ${venue.city}` : ''}
          </p>
          {venue.description && (
            <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{venue.description}</p>
          )}
        </div>
      </Link>
    </li>
  );
}
