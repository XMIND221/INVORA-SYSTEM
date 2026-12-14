/**
 * Guidage intelligent du parcours établissement : aide par champ, suggestions
 * selon le type de lieu, prochaine action utile et points incohérents.
 * Les suggestions sont des propositions : rien n'est enregistré sans que
 * l'établissement ne les choisisse.
 */
import { suggestedVenueMode, VENUE_MODE_LABEL } from '@/lib/venue-mode';
import type { EstablishmentType, PayoutMethod, VenueMode } from '@/types/professional-application';

export type FieldHelp = { why: string; example?: string };

/** Pourquoi on demande chaque champ + un exemple concret. */
export const FIELD_HELP = {
  mode: {
    why: 'Votre espace s’adapte à votre activité : offres et scanner pour les visiteurs, création d’événements et mode partenaire pour les lieux organisateurs.',
    example: 'Un lounge qui reçoit des clients et loue sa salle pour des soirées : « Les deux ».',
  },
  type: {
    why: 'La catégorie place votre lieu dans les bons filtres d’Explorer.',
    example: 'Un rooftop qui accueille des soirées : « Salle / espace de loisirs ».',
  },
  name: {
    why: 'C’est le nom vérifié par INVORA : utilisez le nom officiel, tel qu’il figure sur vos documents.',
    example: 'Musée des Civilisations noires',
  },
  logo: {
    why: 'Le logo s’affiche sur votre fiche, vos billets et vos pass. Un logo carré et net inspire confiance.',
  },
  publicName: {
    why: 'Utile si le public vous connaît sous un nom plus court que le nom officiel.',
    example: 'Officiel « Société du Théâtre Daniel Sorano » → public « Théâtre Sorano »',
  },
  description: {
    why: 'Une phrase claire aide le visiteur à choisir votre lieu en un coup d’œil.',
    example: 'Art contemporain africain, expositions renouvelées chaque saison.',
  },
  city: {
    why: 'La ville sert à proposer votre lieu aux visiteurs à proximité.',
  },
  address: {
    why: 'Les visiteurs l’utilisent pour venir jusqu’à vous. Ajoutez un repère connu.',
    example: 'Route de la Corniche Ouest, en face de la plage de Soumbédioune',
  },
  phone: {
    why: 'Numéro joignable par l’équipe INVORA et, si vous le souhaitez, par vos visiteurs.',
    example: '77 123 45 67',
  },
  email: {
    why: 'Vous y recevrez la réponse à votre demande et les alertes de ventes.',
    example: 'contact@votre-lieu.sn',
  },
  resp: {
    why: 'L’équipe INVORA vérifie qu’une personne réelle représente le lieu. Ces informations restent privées.',
  },
  documents: {
    why: 'Un justificatif accélère la validation : pièce d’identité, registre de commerce (NINEA) ou courrier officiel.',
  },
  payout: {
    why: 'Indique comment vous souhaitez recevoir l’argent de vos ventes. Les détails seront confirmés avant le premier retrait.',
  },
} satisfies Record<string, FieldHelp>;

/** Exemple de nom affiché en indice selon le type choisi. */
export const NAME_PLACEHOLDER: Partial<Record<EstablishmentType, string>> = {
  musee: 'Ex. Musée des Civilisations noires',
  galerie: 'Ex. Galerie Atiss',
  hotel: 'Ex. Hôtel Terrou-Bi',
  salle_theatre: 'Ex. Théâtre national Daniel Sorano',
  centre_culturel: 'Ex. Centre culturel Blaise Senghor',
  parc: 'Ex. Parc forestier de Hann',
  site_touristique: 'Ex. Île de Gorée',
  complexe_sportif: 'Ex. Complexe sportif Dakar Arena',
};

type AccrocheFamily = 'culture' | 'nature' | 'loisirs' | 'hebergement' | 'evenement' | 'autre';

const FAMILY: Record<EstablishmentType, AccrocheFamily> = {
  musee: 'culture',
  institution_culturelle: 'culture',
  galerie: 'culture',
  exposition: 'culture',
  centre_culturel: 'culture',
  salle_theatre: 'culture',
  parc: 'nature',
  parc_animalier: 'nature',
  site_touristique: 'nature',
  parc_attractions: 'loisirs',
  salle_espace_loisirs: 'loisirs',
  complexe_sportif: 'loisirs',
  hotel: 'hebergement',
  conference: 'evenement',
  foire: 'evenement',
  autre: 'autre',
};

/** Modèles de phrase d’accroche — l’établissement choisit puis ajuste. */
const ACCROCHE: Record<AccrocheFamily, string[]> = {
  culture: [
    'Expositions et rencontres culturelles au cœur de {ville}.',
    'Un lieu pour découvrir l’art et le patrimoine, à {ville}.',
  ],
  nature: [
    'Une parenthèse en plein air à {ville}, à vivre en famille.',
    'Un site à explorer à {ville}, entre découverte et détente.',
  ],
  loisirs: [
    'Sorties, soirées et moments à partager à {ville}.',
    'Le rendez-vous loisirs de {ville}, pour tous les âges.',
  ],
  hebergement: [
    'Séjours et événements dans un cadre soigné, à {ville}.',
    'Un hôtel à {ville} qui accueille aussi vos événements.',
  ],
  evenement: [
    'Salons, conférences et rencontres professionnelles à {ville}.',
    'Le lieu des grands rendez-vous à {ville}.',
  ],
  autre: ['Un lieu à découvrir à {ville}.', 'Des expériences à vivre à {ville}.'],
};

export function accrocheSuggestions(type: EstablishmentType, city: string): string[] {
  const ville = city.trim() || 'votre ville';
  return ACCROCHE[FAMILY[type]].map((t) => t.replace('{ville}', ville));
}

/** Fonction du responsable la plus courante selon le type (suggestion seulement). */
export function suggestedFunction(type: EstablishmentType): string {
  if (type === 'hotel') return 'Gérant·e';
  if (FAMILY[type] === 'culture') return 'Directeur·rice';
  return 'Gérant·e';
}

export type GuideTip = {
  /** Clé stable pour déclencher l’action correspondante. */
  id: string;
  text: string;
  action?: string;
};

export type GuideState = {
  step: number;
  establishmentType: EstablishmentType;
  establishmentTypeOther: string;
  venueMode: VenueMode | '';
  name: string;
  publicName: string;
  showPublicName: boolean;
  description: string;
  logo: boolean;
  city: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  facebook: string;
  respFirst: string;
  respLast: string;
  respPhone: string;
  respEmail: string;
  respFunction: string;
  documents: number;
  payoutMethod: PayoutMethod | '';
  payoutContact: string;
  acceptedTerms: boolean;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const digits = (v: string) => v.replace(/\D/g, '');

/** Points à vérifier (non bloquants) : incohérences ou oublis probables. */
export function guideWarnings(s: GuideState): GuideTip[] {
  const w: GuideTip[] = [];
  const name = s.name.trim();
  if (name.length > 3 && name === name.toUpperCase() && /[A-Z]/.test(name)) {
    w.push({ id: 'name-caps', text: 'Le nom est tout en majuscules : il sera plus lisible en minuscules.', action: 'Corriger' });
  }
  if (s.showPublicName && s.publicName.trim() && s.publicName.trim() === name) {
    w.push({ id: 'public-same', text: 'Le nom public est identique au nom officiel : inutile de le préciser.', action: 'Retirer' });
  }
  const desc = s.description.trim();
  if (desc && desc.length < 25) {
    w.push({ id: 'desc-short', text: 'La phrase d’accroche est très courte : précisez ce que le visiteur va vivre.' });
  }
  if (s.address.trim() && s.address.trim().length < 8) {
    w.push({ id: 'address-short', text: 'L’adresse semble incomplète : ajoutez la rue ou un repère connu.' });
  }
  if (s.phone && digits(s.phone).length > 0 && digits(s.phone).length < 7) {
    w.push({ id: 'phone-short', text: 'Le téléphone professionnel semble incomplet.' });
  }
  if (s.email.trim() && !EMAIL_RE.test(s.email.trim())) {
    w.push({ id: 'email-bad', text: 'L’e-mail professionnel n’a pas un format valide.' });
  }
  if (s.website.trim() && !/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(s.website.trim())) {
    w.push({ id: 'website-bad', text: 'Le site web ne ressemble pas à une adresse valide (ex. votre-lieu.sn).' });
  }
  if (/\s/.test(s.instagram.trim()) || /\s/.test(s.facebook.trim())) {
    w.push({ id: 'social-space', text: 'Un nom de compte réseau contient des espaces : vérifiez-le.' });
  }
  if (s.respEmail.trim() && !EMAIL_RE.test(s.respEmail.trim())) {
    w.push({ id: 'resp-email-bad', text: 'L’e-mail du responsable n’a pas un format valide.' });
  }
  if (s.payoutMethod === 'mobile_money' && s.payoutContact && digits(s.payoutContact).length < 7) {
    w.push({ id: 'payout-short', text: 'Le numéro Mobile Money semble incomplet.' });
  }
  if (s.payoutMethod && !s.payoutContact.trim()) {
    w.push({ id: 'payout-empty', text: 'Vous avez choisi un mode de reversement sans préciser le numéro ou la référence.' });
  }
  return w;
}

/** La prochaine action la plus utile pour l’étape en cours. */
export function guideNextAction(s: GuideState): GuideTip {
  switch (s.step) {
    case 0:
      if (s.establishmentType === 'autre' && s.establishmentTypeOther.trim().length <= 1)
        return { id: 'type-other', text: 'Précisez en quelques mots votre type d’établissement.' };
      if (!s.venueMode)
        return {
          id: 'mode',
          text: `Précisez votre activité — pour ce type de lieu, on choisit souvent « ${VENUE_MODE_LABEL[suggestedVenueMode(s.establishmentType)]} ».`,
          action: 'Choisir',
        };
      if (s.name.trim().length <= 1)
        return { id: 'name', text: 'Commencez par le nom officiel de votre établissement.' };
      if (!s.logo)
        return { id: 'logo', text: 'Ajoutez votre logo : c’est la première chose que voit le visiteur.', action: 'Ajouter le logo' };
      if (!s.description.trim())
        return { id: 'accroche', text: 'Ajoutez une phrase d’accroche : choisissez une proposition ci-dessous et ajustez-la.' };
      return { id: 'next', text: 'Votre identité est prête. Passez aux coordonnées.' };
    case 1:
      if (!s.city.trim()) return { id: 'city', text: 'Choisissez votre ville.' };
      if (s.address.trim().length <= 2)
        return { id: 'address', text: 'Indiquez l’adresse, ou utilisez votre position si vous êtes sur place.', action: 'Ma position' };
      if (digits(s.phone).length < 7 || !EMAIL_RE.test(s.email.trim()))
        return { id: 'contact', text: 'Complétez le téléphone et l’e-mail professionnels.', action: 'Reprendre mon compte' };
      if (!s.website.trim() && !s.instagram.trim() && !s.facebook.trim())
        return { id: 'social', text: 'Facultatif : un site ou un compte Instagram rend votre fiche plus crédible.' };
      return { id: 'next', text: 'Coordonnées complètes. Passez à la vérification.' };
    case 2:
      if (!s.respFirst.trim() || !s.respLast.trim() || digits(s.respPhone).length < 7 || !EMAIL_RE.test(s.respEmail.trim()))
        return { id: 'resp', text: 'Indiquez qui représente le lieu.', action: 'C’est moi' };
      if (!s.respFunction)
        return { id: 'function', text: `Précisez votre fonction — souvent « ${suggestedFunction(s.establishmentType)} » pour ce type de lieu.` };
      if (s.documents === 0)
        return { id: 'documents', text: 'Joignez un justificatif : la validation sera plus rapide.' };
      if (!s.payoutMethod)
        return { id: 'payout', text: 'Facultatif : choisissez comment recevoir vos ventes.' };
      return { id: 'next', text: 'Tout est prêt pour la vérification. Relisez avant l’envoi.' };
    default:
      if (!s.acceptedTerms)
        return { id: 'terms', text: 'Relisez votre fiche, puis cochez la certification pour envoyer.' };
      return { id: 'send', text: 'Vous pouvez envoyer votre demande. L’équipe INVORA vérifiera ensuite votre dossier.' };
  }
}
