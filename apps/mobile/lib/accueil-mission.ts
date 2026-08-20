import { resolveEventAction } from '@/lib/event-hub-action';

import { detectEventHubPhase, phaseLabel } from '@/lib/event-hub-os';

import type { MotherCardUniverse } from '@/lib/mother-card';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';

import { UNIVERSE_JOURNEY, UNIVERSE_TAGLINE } from '@/lib/product-vision';

import type { HubActionKind } from '@/types/experience-hub';

import type { InviterHubSummary } from '@/types/experience-hub';

import type { OrganizerEventListItem } from '@/services/events.service';



export type AccueilJourneyStep = {

  id: string;

  label: string;

  status: 'done' | 'current' | 'upcoming';

};



export type AccueilMission = {

  title: string;

  hint: string;

  ctaLabel: string;

  route: string;

  progressLabel: string;

  progressLine: string;

  progressPct: number;

  phaseLabel: string;

  tagline: string;

};



function progressPct(current: number, total: number): number {

  if (total <= 0) return 0;

  return Math.min(100, Math.round((current / total) * 100));

}



export function hubActionRoute(
  eventId: string,
  kind: HubActionKind,
  universe?: MotherCardUniverse,
): string {

  const base = `/(tabs)/evenements/${eventId}`;

  switch (kind) {

    case 'complete_mother_card':

      return universe === 'inviter' ? `${base}/${INVITER_DISTRIBUTION_ROUTE}` : `${base}/studio`;

    case 'configure_access':

    case 'create_access':

    case 'create_tickets':

    case 'manage_access':

      return `${base}/mes-acces`;

    case 'register_guests':

      return `${base}/mes-acces`;

    case 'send_access':

      return universe === 'inviter' ? `${base}/${INVITER_DISTRIBUTION_ROUTE}` : `${base}/studio`;

    case 'open_scanner':

      return `${base}/jour-j`;

    case 'view_sales':

      return `${base}/wallet`;

    case 'view_summary':

      return `${base}/statistiques`;

    default:

      return base;

  }

}



function hintForAction(

  event: OrganizerEventListItem,

  kind: HubActionKind,

  inviter?: InviterHubSummary | null,

): string {

  const isInviter = event.universe === 'inviter';

  const { metrics, analytics } = event;



  if (kind === 'complete_mother_card') {

    return 'Publiez votre Mother Card pour activer le hub.';

  }

  if (kind === 'configure_access') {
    return isInviter
      ? 'Définissez vos types d\'accès (VIP, Standard…) et leurs quotas.'
      : 'Configurez vos billets et fixez vos prix.';
  }
  if (kind === 'register_guests') {
    return 'Ajoutez nom, prénom et téléphone pour chaque invité nominativement.';
  }
  if (kind === 'create_access') {

    return isInviter

      ? 'Définissez vos types d\'accès et enregistrez vos invités nominativement.'

      : 'Configurez vos billets et fixez vos prix.';

  }

  if (kind === 'send_access') {

    return isInviter

      ? 'Distribuez accès invités, badges équipe — Mother Card, lien & code secret.'

      : 'Publiez la Mother Card avec QR Achat pour ouvrir les ventes.';

  }

  if (kind === 'create_tickets') {

    return 'Configurez vos billets et fixez vos prix.';

  }

  if (kind === 'view_sales') {

    return 'Suivez les ventes et les encaissements depuis Revenus.';

  }

  if (kind === 'open_scanner') {

    return isInviter

      ? 'Équipez le staff scanner et contrôlez les entrées en direct.'

      : 'Scannez les billets à l\'entrée et suivez la fréquentation en direct.';

  }

  if (kind === 'manage_access') {

    const registered = inviter?.created ?? metrics.accesses;

    const claimed = inviter?.claimed ?? analytics.invitationsAccepted;

    return isInviter

      ? `${registered} enregistrés · ${claimed} réclamés — suivez l'avancement.`

      : 'Pilotez le stock, les ventes et les billets générés.';

  }

  return isInviter ? UNIVERSE_TAGLINE.inviter : UNIVERSE_TAGLINE.vendre;

}



export function buildAccueilJourney(

  event: OrganizerEventListItem,

  inviter?: InviterHubSummary | null,

): AccueilJourneyStep[] {

  const universe: MotherCardUniverse = event.universe === 'vendre' ? 'vendre' : 'inviter';

  const labels = UNIVERSE_JOURNEY[universe];

  const phase = detectEventHubPhase(event, event.startsAt);

  const { metrics, analytics, status } = event;

  const isInviter = universe === 'inviter';

  const registered = inviter?.created ?? metrics.accesses;

  const claimed = inviter?.claimed ?? analytics.invitationsAccepted;

  const quota = inviter?.totalAccess ?? metrics.accessesMax;

  const registrationComplete =
    registered > 0 && (quota <= 0 || registered >= quota);



  const doneFlags = isInviter

    ? [

        status !== 'draft',

        metrics.accessesMax > 0,

        registrationComplete,

        claimed > 0,

        analytics.scansDone > 0 || phase === 'event_day',

        phase === 'event_day' || status === 'live' || status === 'ended',

      ]

    : [

        status !== 'draft',

        metrics.tickets > 0,

        status === 'published' || status === 'live',

        status !== 'draft',

        analytics.ticketsSold > 0,

        analytics.ticketsSold > 0,

        phase === 'event_day' || status === 'live' || status === 'ended',

      ];



  const firstOpen = doneFlags.findIndex((d) => !d);

  const currentIndex = firstOpen === -1 ? doneFlags.length - 1 : firstOpen;



  return labels.map((label, index) => ({

    id: `${universe}-${index}`,

    label,

    status: doneFlags[index] ? 'done' : index === currentIndex ? 'current' : 'upcoming',

  }));

}



export function buildAccueilMission(

  event: OrganizerEventListItem,

  inviter?: InviterHubSummary | null,

): AccueilMission {

  const action = resolveEventAction(event, inviter);

  const phase = detectEventHubPhase(event, event.startsAt);

  const isInviter = event.universe === 'inviter';

  const universe: MotherCardUniverse = isInviter ? 'inviter' : 'vendre';



  const titleOverrides: Partial<Record<HubActionKind, string>> = {

    complete_mother_card: 'Publier la Mother Card',

    configure_access: 'Configurer les accès',

    register_guests: 'Enregistrer les invités',

    create_access: isInviter ? 'Configurer les accès' : 'Configurer les billets',

    send_access: isInviter ? 'Distribution' : 'Publier & vendre',

    create_tickets: 'Configurer les billets',

    view_sales: 'Voir les revenus',

    open_scanner: 'Ouvrir le Jour J',

    manage_access: isInviter ? 'Suivre l\'événement' : 'Gérer les billets',

  };

  const title = titleOverrides[action.kind] ?? action.label;



  if (isInviter) {

    const registered = inviter?.created ?? event.metrics.accesses;

    const total = inviter?.totalAccess ?? event.metrics.accessesMax;

    const claimed = inviter?.claimed ?? event.analytics.invitationsAccepted;

    const pct = progressPct(registered, total);



    return {

      title,

      hint: hintForAction(event, action.kind, inviter),

      ctaLabel: title,

      route: hubActionRoute(event.id, action.kind, universe),

      progressLabel: total > 0 ? 'Invités enregistrés' : 'Avancement',

      progressLine:

        total > 0

          ? `${registered} / ${total} · ${claimed} réclamés`

          : `${registered} enregistrés`,

      progressPct: total > 0 ? pct : 0,

      phaseLabel: phaseLabel(phase),

      tagline: UNIVERSE_TAGLINE[universe],

    };

  }



  const sold = event.analytics.ticketsSold;

  const stock = event.metrics.ticketsMax;

  const pct = progressPct(sold, stock);



  return {

    title,

    hint: hintForAction(event, action.kind, inviter),

    ctaLabel: title,

    route: hubActionRoute(event.id, action.kind, universe),

    progressLabel: stock > 0 ? 'Billets vendus' : 'Avancement',

    progressLine: stock > 0 ? `${sold} / ${stock} billets` : `${sold} vendus`,

    progressPct: stock > 0 ? pct : 0,

    phaseLabel: phaseLabel(phase),

    tagline: UNIVERSE_TAGLINE[universe],

  };

}



export function buildAccueilGlobalLine(

  events: OrganizerEventListItem[],

  focus: OrganizerEventListItem,

): string | null {

  if (events.length <= 1) return null;

  const inviter = events.filter((e) => e.universe === 'inviter').length;

  const vendre = events.length - inviter;

  const parts: string[] = [`${events.length} événements`];

  if (inviter > 0 && vendre > 0) {

    parts.push(`${inviter} INVITER · ${vendre} VENDRE`);

  }

  parts.push(`focus · ${focus.title}`);

  return parts.join(' · ');

}



export function pickAccueilHeroEvent(
  events: OrganizerEventListItem[],
): OrganizerEventListItem | null {
  if (events.length === 0) return null;

  const rank = (event: OrganizerEventListItem) => {
    const phase = detectEventHubPhase(event, event.startsAt);
    if (phase === 'event_day') return 0;
    if (event.status === 'live') return 1;
    if (event.status === 'published') return 2;
    if (event.status === 'draft') return 3;
    return 4;
  };

  return [...events].sort((a, b) => rank(a) - rank(b))[0] ?? null;
}

