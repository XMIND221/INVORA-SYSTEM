import type { InvoraIconName } from './invora-icon-registry';
import { showEstablishmentSurfaces } from './invora-v1';
import { INVITER_DISTRIBUTION_ROUTE } from './mes-acces-routes';
import type { InvoraExperienceId } from './preferred-invora-space';
import { eventHubChromeHref, eventHubChromeTabForSegment } from './event-hub-chrome';

export type WayfinderCrumb = {
  id: string;
  label: string;
  href?: string;
};

export type GotoDestination = {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  href: string;
  icon: InvoraIconName;
  group: 'principal' | 'événement' | 'profil' | 'pro';
};

const EVENT_SCREEN: Record<string, string> = {
  'mes-acces': 'Invités',
  [INVITER_DISTRIBUTION_ROUTE]: 'Envoi',
  distribute: 'Envoi',
  'cartes-sociales': 'Social',
  'jour-j': 'Agents scanner',
  scanner: 'Scanner',
  statistiques: 'Suivi',
  parametres: 'Réglages',
  invitations: 'Invités',
  studio: 'Studio',
  equipe: 'Équipe',
};

const EVENT_HUB_LABEL: Record<string, string> = {
  hub: 'Hub',
  guests: 'Invités',
  distribute: 'Envoi',
  social: 'Social',
  terrain: 'Agents scanner',
};

const COMPTE_SCREEN: Record<string, string> = {
  identite: 'Identité',
  credits: 'Crédits',
  notifications: 'Notifications',
  preferences: 'Apparence',
  securite: 'Sécurité',
  support: 'Support',
  favoris: 'Favoris',
  agenda: 'Agenda',
  parrainage: 'Mode partenaire',
  'super-admin': 'Administration',
  'admin-paiements': 'Paiements',
  professionnel: 'Professionnels',
};

export function wayfinderHomeHref(_experience: InvoraExperienceId): string {
  return '/(tabs)/accueil';
}

export function matchGotoQuery(item: GotoDestination, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const hay = `${item.label} ${item.hint} ${item.keywords}`.toLowerCase();
  return q.split(/\s+/).every((part) => hay.includes(part));
}

export function resolveWayfinderCrumbs(input: {
  routeKey: string;
  experience: InvoraExperienceId;
  eventId?: string;
  eventTitle?: string;
  inEventHub?: boolean;
  eventSegment?: string | null;
}): WayfinderCrumb[] {
  const key = input.routeKey.replace(/\/index$/, '') || 'accueil';
  const space: WayfinderCrumb = {
    id: 'space',
    label: input.experience === 'visiteur' ? 'Visiteur' : 'Organisateur',
    href: wayfinderHomeHref(input.experience),
  };

  if (key === 'accueil' || key === '') {
    return [
      space,
      {
        id: 'here',
        label: input.experience === 'visiteur' ? 'Accès' : 'Accueil',
      },
    ];
  }

  if (key.startsWith('explorer')) {
    return [space, { id: 'explorer', label: 'Explorer' }];
  }

  if (key.startsWith('wallet')) {
    return [space, { id: 'wallet', label: 'Mes accès', href: '/(tabs)/wallet' }];
  }

  if (key.startsWith('evenements/create')) {
    return [
      space,
      { id: 'events', label: 'Événements', href: '/(tabs)/evenements' },
      { id: 'create', label: 'Création' },
    ];
  }

  if (input.inEventHub && input.eventId) {
    const afterId = input.eventSegment ?? '';
    const tab = eventHubChromeTabForSegment(afterId || null);
    const screen =
      EVENT_SCREEN[afterId] ||
      EVENT_SCREEN[afterId.split('/')[0] ?? ''] ||
      EVENT_HUB_LABEL[tab] ||
      'Hub';
    const hub: WayfinderCrumb = {
      id: 'event',
      label: shorten(input.eventTitle?.trim() || 'Événement'),
      href: eventHubChromeHref(input.eventId, 'hub'),
    };
    if (!afterId || tab === 'hub') {
      return [space, hub];
    }
    return [space, hub, { id: 'screen', label: screen }];
  }

  if (key === 'evenements') {
    return [space, { id: 'events', label: 'Événements' }];
  }

  if (key.startsWith('compte/professionnel/etablissement')) {
    const leaf = key.includes('/offres')
      ? 'Accès'
      : key.includes('/partager')
        ? 'Cartes sociales'
        : key.includes('/modifier')
          ? 'Vitrine'
          : key.includes('/scanner')
            ? 'Scanner'
            : key.includes('/profil')
              ? 'Profil'
              : key.includes('/equipe')
                ? 'Équipe'
                : key.includes('/analytics') || key.includes('/ventes')
                  ? 'Statistiques'
                  : key.includes('/revenus')
                    ? 'Revenus'
                  : 'Établissement';
    const base: WayfinderCrumb = {
      id: 'venue',
      label: 'Établissement',
      href: '/(tabs)/compte/professionnel/etablissement',
    };
    if (leaf === 'Établissement') return [space, { id: 'pro', label: 'Espaces pro', href: '/(tabs)/compte' }, base];
    return [space, base, { id: 'leaf', label: leaf }];
  }

  if (key.startsWith('compte/professionnel')) {
    return [
      space,
      { id: 'pro', label: 'Professionnels', href: '/(tabs)/compte' },
      { id: 'venue', label: 'Établissement' },
    ];
  }

  if (key.startsWith('compte')) {
    const leaf = key.slice('compte/'.length);
    const label = COMPTE_SCREEN[leaf] || COMPTE_SCREEN[leaf.split('/')[0] ?? ''] || 'Profil';
    if (key === 'compte') return [space, { id: 'compte', label: 'Profil' }];
    return [
      space,
      { id: 'compte', label: 'Profil', href: '/(tabs)/compte' },
      { id: 'leaf', label },
    ];
  }

  if (key.startsWith('invitations')) {
    return [space, { id: 'invitations', label: 'Accès' }];
  }

  if (key.startsWith('statistiques')) {
    return [space, { id: 'stats', label: 'Suivi' }];
  }

  if (key.startsWith('scanner')) {
    return [space, { id: 'scanner', label: 'Scanner' }];
  }

  if (key.startsWith('finance')) {
    return [space, { id: 'finance', label: 'Finance' }];
  }

  return [space, { id: 'here', label: 'INVORA' }];
}

function shorten(label: string, max = 22): string {
  if (label.length <= max) return label;
  return `${label.slice(0, max - 1).trimEnd()}…`;
}

export function buildGotoCatalog(input: {
  experience: InvoraExperienceId;
  eventId?: string;
  eventTitle?: string;
  isAdmin?: boolean;
}): GotoDestination[] {
  const home = wayfinderHomeHref(input.experience);
  const items: GotoDestination[] = [
    {
      id: 'home',
      label: input.experience === 'visiteur' ? 'Accès' : 'Accueil',
      hint: 'Revenir au départ',
      keywords: 'home accueil départ',
      href: home,
      icon: 'home',
      group: 'principal',
    },
    {
      id: 'explorer',
      label: 'Explorer',
      hint: 'Lieux et événements publics',
      keywords: 'explorer carte lieux',
      href: '/(tabs)/explorer',
      icon: 'compass',
      group: 'principal',
    },
    {
      id: 'events',
      label: 'Mes événements',
      hint: 'Mother Cards et hubs',
      keywords: 'événements cartes liste',
      href: '/(tabs)/evenements',
      icon: 'mother-cards',
      group: 'principal',
    },
    {
      id: 'wallet',
      label: 'Mes accès',
      hint: 'Cartes reçues et billets',
      keywords: 'wallet accès pass',
      href: '/(tabs)/wallet',
      icon: 'acces',
      group: 'principal',
    },
    {
      id: 'compte',
      label: 'Profil',
      hint: 'Compte, apparence, sécurité',
      keywords: 'profil compte identité',
      href: '/(tabs)/compte',
      icon: 'compte',
      group: 'profil',
    },
    {
      id: 'credits',
      label: 'Crédits',
      hint: 'Solde et recharge',
      keywords: 'crédits payer recharge',
      href: '/(tabs)/compte/credits',
      icon: 'cash',
      group: 'profil',
    },
    {
      id: 'pro',
      label: 'Professionnels',
      hint: showEstablishmentSurfaces() ? 'Établissement et parrainage' : 'Code et commissions',
      keywords: showEstablishmentSurfaces() ? 'pro établissement lieu parrainage' : 'pro parrainage',
      href: '/(tabs)/compte',
      icon: 'business',
      group: 'pro',
    },
    {
      id: 'venue',
      label: 'Établissement',
      hint: 'Espace lieu public',
      keywords: 'établissement venue offres',
      href: '/(tabs)/compte/professionnel',
      icon: 'business',
      group: 'pro',
    },
    {
      id: 'parrainage',
      label: 'Mode partenaire',
      hint: 'Code et commissions',
      keywords: 'parrainage partenaire',
      href: '/(tabs)/compte/parrainage',
      icon: 'megaphone',
      group: 'pro',
    },
    {
      id: 'notifications',
      label: 'Notifications',
      hint: 'Alertes du compte',
      keywords: 'notif alertes',
      href: '/(tabs)/compte/notifications',
      icon: 'notifications',
      group: 'profil',
    },
    {
      id: 'support',
      label: 'Support',
      hint: 'Assistance INVORA',
      keywords: 'aide support ticket',
      href: '/(tabs)/compte/support',
      icon: 'chatbubble',
      group: 'profil',
    },
  ];

  if (input.experience === 'organisateur') {
    items.push({
      id: 'create',
      label: 'Créer un événement',
      hint: 'Nouvelle invitation',
      keywords: 'créer nouveau mariage',
      href: '/(tabs)/evenements/create/category',
      icon: 'add',
      group: 'principal',
    });
  }

  if (input.eventId) {
    const id = input.eventId;
    const name = shorten(input.eventTitle?.trim() || 'Cet événement', 28);
    items.unshift(
      {
        id: 'ev-hub',
        label: `Hub · ${name}`,
        hint: 'Piloter cet événement',
        keywords: 'hub événement piloter',
        href: eventHubChromeHref(id, 'hub'),
        icon: 'mother-cards',
        group: 'événement',
      },
      {
        id: 'ev-guests',
        label: 'Invités',
        hint: 'Liste et enregistrement',
        keywords: 'invités contacts ajouter liste',
        href: eventHubChromeHref(id, 'guests'),
        icon: 'people',
        group: 'événement',
      },
      {
        id: 'ev-send',
        label: 'Envoyer les invitations',
        hint: 'WhatsApp, un à la fois',
        keywords: 'distribuer envoi whatsapp',
        href: eventHubChromeHref(id, 'distribute'),
        icon: 'paper-plane',
        group: 'événement',
      },
      {
        id: 'ev-day',
        label: 'Terrain · Jour J',
        hint: 'Scanner et équipe',
        keywords: 'scanner jour j terrain',
        href: eventHubChromeHref(id, 'terrain'),
        icon: 'scan',
        group: 'événement',
      },
    );
  }

  if (input.isAdmin) {
    items.push({
      id: 'admin',
      label: 'Administration',
      hint: 'Pilotage plateforme',
      keywords: 'admin super graphique affaires',
      href: '/(tabs)/compte/super-admin',
      icon: 'stats',
      group: 'profil',
    });
  }

  const visible = showEstablishmentSurfaces()
    ? items
    : items.filter((item) => item.id !== 'explorer' && item.id !== 'venue');
  if (input.experience === 'visiteur') {
    return visible.filter((item) => item.id !== 'events' && item.id !== 'create');
  }
  return visible;
}

export const GOTO_GROUP_LABEL: Record<GotoDestination['group'], string> = {
  événement: 'Cet événement',
  principal: 'Aller à',
  profil: 'Compte',
  pro: 'Professionnels',
};
