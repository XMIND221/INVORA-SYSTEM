import { useEffect } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import {
  LOVABLE_ROUTES,
  lovableEventHub,
  lovableEventInviter,
  lovableEventVendre,
} from '@/lib/constants';
import { LoadingPage } from '@/components/lovable/ui-states';
import { NotFoundState } from '@/components/lovable/ui-states/NotFoundState';
import { setStoredRole, type LovableRole } from '@/integration/lovable/use-role';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import type { EventUniverse } from '@/types/event';

const ALIASES: Record<string, string> = {
  inviter: 'inviter',
  invite: 'inviter',
  vendre: 'vendre',
  billetterie: 'vendre',
  ticket: 'vendre',
  scanner: 'scanner',
  scan: 'scanner',
  partenaire: 'partenaire',
  partner: 'partenaire',
  participant: 'participant',
  invitee: 'participant',
  organisateur: 'organisateur',
  organizer: 'organisateur',
  orga: 'organisateur',
};

function resolveUniverseParam(raw?: string): string | null {
  if (!raw) return null;
  return ALIASES[raw.toLowerCase()] ?? null;
}

export default function UniverseShortcutPage() {
  const { universe: raw } = useParams<{ universe: string }>();
  const [search] = useSearchParams();
  const eventParam = search.get('event') ?? undefined;
  const resolved = resolveUniverseParam(raw);

  if (!resolved) {
    return (
      <NotFoundState
        title="Univers inconnu"
        description={`Le raccourci /u/${raw ?? ''} n’existe pas.`}
        backTo={LOVABLE_ROUTES.accueil}
        backLabel="Accueil"
      />
    );
  }

  if (resolved === 'scanner') {
    return <RoleRedirect role="scanner" to={`${LOVABLE_ROUTES.scanner}${eventParam ? `?event=${encodeURIComponent(eventParam)}` : ''}`} />;
  }

  if (resolved === 'partenaire') {
    return <RoleRedirect role="partenaire" to={LOVABLE_ROUTES.partenaires} />;
  }

  if (resolved === 'participant') {
    return <RoleRedirect role="participant" to={LOVABLE_ROUTES.acces} />;
  }

  if (resolved === 'organisateur') {
    return <RoleRedirect role="organisateur" to={LOVABLE_ROUTES.accueil} />;
  }

  return (
    <OrganizerUniverseRedirect
      universe={resolved as EventUniverse}
      eventParam={eventParam}
      role="organisateur"
    />
  );
}

function RoleRedirect({ role, to }: { role: LovableRole; to: string }) {
  useEffect(() => {
    setStoredRole(role);
  }, [role]);
  return <Navigate to={to} replace />;
}

function OrganizerUniverseRedirect({
  universe,
  eventParam,
  role,
}: {
  universe: EventUniverse;
  eventParam?: string;
  role: LovableRole;
}) {
  useEffect(() => {
    setStoredRole(role);
  }, [role]);
  const { events, isLoading, isAuthenticated, authLoading } = useOrganizerEvents();

  if (authLoading) {
    return (
      <div className="pb-4">
        <LoadingPage label="Connexion…" />
      </div>
    );
  }

  if (eventParam) {
    const target =
      universe === 'inviter'
        ? lovableEventInviter(eventParam)
        : lovableEventVendre(eventParam);
    return <Navigate to={target} replace />;
  }

  if (isLoading && isAuthenticated) {
    return (
      <div className="pb-4">
        <LoadingPage />
      </div>
    );
  }

  const match = events.find((e) => e.universe === universe);
  if (match) {
    const target = universe === 'inviter' ? lovableEventInviter(match.id) : lovableEventVendre(match.id);
    return <Navigate to={target} replace />;
  }

  if (events.length > 0) {
    return <Navigate to={lovableEventHub(events[0]!.id)} replace />;
  }

  const parcours = `${LOVABLE_ROUTES.parcours}?univers=${universe}`;
  const creer = `${LOVABLE_ROUTES.creer}?univers=${universe}`;

  return <Navigate to={events.length === 0 && !isAuthenticated ? creer : parcours} replace />;
}
