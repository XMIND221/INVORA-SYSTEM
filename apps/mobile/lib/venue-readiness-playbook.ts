/**
 * Suggestions par type d'établissement — champs « Après achat INVORA » / « Sur place »
 * et première offre. Pur, sans Supabase.
 */

import { ESTABLISHMENT_TYPES, type EstablishmentType } from '@/types/professional-application';
import type { VenueOperatingFlags, VenueProfile } from '@/types/professional-venue';

export type { VenueOperatingFlags };

export type VenuePlaybookOffer = {
  name: string;
  conditions: string;
};

export type VenuePlaybook = {
  afterPurchaseInvora: string;
  onSiteOnly: string;
  flags: VenueOperatingFlags;
  firstOffer: VenuePlaybookOffer;
};

const DEFAULT_AFTER =
  'Présentez votre carte INVORA (QR) à l’accueil. Le personnel validera votre accès et vous orientera.';

const DEFAULT_ON_SITE =
  'Tarifs spéciaux (scolaire, groupe, résident), suppléments et activités complémentaires se règlent sur place.';

const PLAYBOOK: Record<EstablishmentType, VenuePlaybook> = {
  musee: {
    afterPurchaseInvora:
      'Présentez votre QR INVORA à l’accueil du musée. Vous recevrez votre bracelet ou ticket d’entrée pour la visite libre.',
    onSiteOnly:
      'Visite guidée, tarifs scolaires et groupes : sur place ou sur réservation. Suppléments expositions temporaires à l’accueil.',
    flags: {},
    firstOffer: {
      name: 'Entrée — visite libre',
      conditions: 'Accès aux salles permanentes. Visite guidée en supplément sur place.',
    },
  },
  institution_culturelle: {
    afterPurchaseInvora:
      'Montrez votre QR INVORA au guichet. Accès aux espaces ouverts au public selon votre billet.',
    onSiteOnly:
      'Accès chercheur, archives et visites spécialisées : sur demande à l’accueil. Tarifs institutionnels sur place.',
    flags: {},
    firstOffer: {
      name: 'Entrée visiteur',
      conditions: 'Accès public standard. Autres parcours sur place.',
    },
  },
  galerie: {
    afterPurchaseInvora:
      'Présentez votre QR à l’accueil de la galerie pour accéder à l’exposition en cours.',
    onSiteOnly:
      'Vernissages privés, visites commentées et achats d’œuvres : sur place ou sur rendez-vous.',
    flags: {},
    firstOffer: {
      name: 'Entrée exposition',
      conditions: 'Parcours libre de l’exposition en cours.',
    },
  },
  parc: {
    afterPurchaseInvora:
      'Scannez ou montrez votre QR à l’entrée du parc. Accès aux espaces verts ouverts ce jour-là.',
    onSiteOnly:
      'Activités guidées, locations et tarifs groupe : à régler à l’accueil du parc.',
    flags: {},
    firstOffer: {
      name: 'Entrée parc',
      conditions: 'Promenade libre dans les espaces ouverts.',
    },
  },
  parc_animalier: {
    afterPurchaseInvora:
      'Présentez votre QR INVORA à l’entrée de la réserve. Le guide d’accueil valide votre passage.',
    onSiteOnly:
      'Véhicule, guide obligatoire, safari guidé et locations 4x4 : paiement et organisation sur place.',
    flags: { cashOnSite: true },
    firstOffer: {
      name: 'Entrée adulte',
      conditions: 'Entrée personne. Véhicule et guide se règlent à l’accueil de la réserve.',
    },
  },
  parc_attractions: {
    afterPurchaseInvora:
      'Montrez votre QR à l’accueil. Vous recevrez vos tickets ou bracelets pour les attractions incluses dans votre accès.',
    onSiteOnly:
      'Manèges, piscine, cinéma et formules spéciales : tickets ou suppléments remis et consommés sur place.',
    flags: { ticketsAtEntry: true, ticketsAtEntryDetail: 'Tickets attractions remis à l’entrée', cashOnSite: true },
    firstOffer: {
      name: 'Entrée parc',
      conditions: 'Accès au site. Tickets manèges et suppléments remis à l’accueil.',
    },
  },
  exposition: {
    afterPurchaseInvora:
      'Présentez votre QR au contrôle d’entrée de l’exposition pour accéder au parcours.',
    onSiteOnly:
      'Nocturnes, previews et visites privées : tarifs et créneaux à l’accueil.',
    flags: {},
    firstOffer: {
      name: 'Entrée exposition',
      conditions: 'Parcours libre selon les horaires affichés.',
    },
  },
  site_touristique: {
    afterPurchaseInvora:
      'Présentez votre QR au point d’accueil ou au guichet indiqué pour entrer sur le site.',
    onSiteOnly:
      'Transport (ferry, navette), véhicule, guide et excursions : organisation et paiement sur place.',
    flags: { multiStepAccess: 'Prévoir l’accès jusqu’au site (transport ou guichet annexe si indiqué).' },
    firstOffer: {
      name: 'Entrée site',
      conditions: 'Accès personne. Transport et guide en supplément sur place.',
    },
  },
  centre_culturel: {
    afterPurchaseInvora:
      'Montrez votre QR à l’accueil du centre pour l’événement ou l’espace couvert par votre billet.',
    onSiteOnly:
      'Ateliers, médiathèque et spectacles : certains créneaux se réservent sur place.',
    flags: {},
    firstOffer: {
      name: 'Entrée visiteur',
      conditions: 'Accès selon programmation du jour.',
    },
  },
  salle_espace_loisirs: {
    afterPurchaseInvora:
      'Présentez votre QR à l’accueil. Vous serez orienté vers la session ou l’activité achetée.',
    onSiteOnly:
      'Sessions supplémentaires, trampoline, anniversaires et formules groupe : sur place.',
    flags: { cashOnSite: true },
    firstOffer: {
      name: 'Session de jeu',
      conditions: 'Une session d’activité. Durées et options complémentaires à l’accueil.',
    },
  },
  salle_theatre: {
    afterPurchaseInvora:
      'Présentez votre QR INVORA à la caisse ou au contrôle — accès à la séance indiquée sur votre carte.',
    onSiteOnly:
      'Suppléments 3D, lunettes et places VIP : sur place selon disponibilité.',
    flags: {},
    firstOffer: {
      name: 'Place standard',
      conditions: 'Une entrée spectacle ou cinéma. Suppléments techno à la caisse.',
    },
  },
  complexe_sportif: {
    afterPurchaseInvora:
      'Scannez votre QR au contrôle d’entrée du complexe pour la prestation achetée.',
    onSiteOnly:
      'Réservation de courts, cours et abonnements : à l’accueil du club.',
    flags: {},
    firstOffer: {
      name: 'Accès journée',
      conditions: 'Entrée complexe pour la journée. Activités à la carte sur place.',
    },
  },
  hotel: {
    afterPurchaseInvora:
      'Présentez votre QR à la réception. Le personnel activera votre day pass (piscine, plage ou spa selon offre).',
    onSiteOnly:
      'Consommations, spa et formules repas : facturation à la réception. Résidents hôtel : accès interne séparé.',
    flags: {},
    firstOffer: {
      name: 'Day pass — adulte',
      conditions: 'Accès journalier extérieur (piscine / plage selon établissement).',
    },
  },
  conference: {
    afterPurchaseInvora:
      'Montrez votre QR au badge pick-up ou au contrôle d’entrée du salon.',
    onSiteOnly:
      'Ateliers premium, dîners de gala et stands : inscription sur place.',
    flags: {},
    firstOffer: {
      name: 'Badge visiteur',
      conditions: 'Accès halls et conférences du programme public.',
    },
  },
  foire: {
    afterPurchaseInvora:
      'Présentez votre QR au tourniquet ou guichet d’entrée de la foire.',
    onSiteOnly:
      'Journées pro, exposants et formules groupe : tarifs à l’accueil.',
    flags: {},
    firstOffer: {
      name: 'Entrée journée',
      conditions: 'Accès halls exposition journée choisie.',
    },
  },
  autre: {
    afterPurchaseInvora: DEFAULT_AFTER,
    onSiteOnly: DEFAULT_ON_SITE,
    flags: {},
    firstOffer: {
      name: 'Accès du jour',
      conditions: 'Entrée standard. Autres prestations sur place.',
    },
  },
};

export function playbookForType(type: EstablishmentType): VenuePlaybook {
  return PLAYBOOK[type] ?? PLAYBOOK.autre;
}

export function suggestedFirstOffer(type: EstablishmentType): VenuePlaybookOffer {
  return playbookForType(type).firstOffer;
}

/** Préremplit uniquement les champs encore vides. */
export function applyPlaybookToEmptyProfile(
  type: EstablishmentType,
  current: {
    afterPurchaseInvora?: string;
    onSiteOnly?: string;
    venueFlags?: VenueOperatingFlags;
  },
): {
  afterPurchaseInvora: string;
  onSiteOnly: string;
  venueFlags: VenueOperatingFlags;
} {
  const pb = playbookForType(type);
  return {
    afterPurchaseInvora: current.afterPurchaseInvora?.trim() || pb.afterPurchaseInvora,
    onSiteOnly: current.onSiteOnly?.trim() || pb.onSiteOnly,
    venueFlags: {
      ...pb.flags,
      ...current.venueFlags,
    },
  };
}

export function allEstablishmentTypesHavePlaybook(): boolean {
  return ESTABLISHMENT_TYPES.every((t) => {
    const pb = PLAYBOOK[t];
    return (
      pb.afterPurchaseInvora.length >= 20 &&
      pb.onSiteOnly.length >= 3 &&
      pb.firstOffer.name.length > 0
    );
  });
}

export function parseVenueFlags(raw: unknown): VenueOperatingFlags {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const o = raw as Record<string, unknown>;
  return {
    ticketsAtEntry: o.ticketsAtEntry === true,
    ticketsAtEntryDetail:
      typeof o.ticketsAtEntryDetail === 'string' ? o.ticketsAtEntryDetail.trim() || undefined : undefined,
    cashOnSite: o.cashOnSite === true,
    physicalTicketing:
      typeof o.physicalTicketing === 'string' ? o.physicalTicketing.trim() || undefined : undefined,
    multiStepAccess:
      typeof o.multiStepAccess === 'string' ? o.multiStepAccess.trim() || undefined : undefined,
  };
}

export function venueFlagsToJson(flags: VenueOperatingFlags): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (flags.ticketsAtEntry) out.ticketsAtEntry = true;
  if (flags.ticketsAtEntryDetail) out.ticketsAtEntryDetail = flags.ticketsAtEntryDetail;
  if (flags.cashOnSite) out.cashOnSite = true;
  if (flags.physicalTicketing) out.physicalTicketing = flags.physicalTicketing;
  if (flags.multiStepAccess) out.multiStepAccess = flags.multiStepAccess;
  return out;
}

export function readVenueProfileExtended(profile: VenueProfile | null | undefined): {
  afterPurchaseInvora: string;
  onSiteOnly: string;
  venueFlags: VenueOperatingFlags;
} {
  const p = profile as VenueProfile & {
    afterPurchaseInvora?: string;
    onSiteOnly?: string;
    venueFlags?: VenueOperatingFlags;
  };
  return {
    afterPurchaseInvora: p?.afterPurchaseInvora?.trim() ?? '',
    onSiteOnly: p?.onSiteOnly?.trim() ?? '',
    venueFlags: parseVenueFlags(p?.venueFlags),
  };
}
