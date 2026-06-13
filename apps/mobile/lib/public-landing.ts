import type { Ionicons } from '@expo/vector-icons';
import type { PublicActionId } from '@/lib/public-entry';

/** Identité visuelle : Afrique moderne, premium, internationale — Unsplash (licence libre). */
const IMG = (id: string, w = 1400) =>
  `https://images.unsplash.com/${id}?w=${w}&q=85&auto=format&fit=crop`;

export type HeroSlide = {
  id: string;
  image: string;
  label: string;
  city: string;
  country: string;
};

/** Hero cinématique — 6 marchés prioritaires INVORA */
export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'dakar',
    label: 'Dakar Plateau',
    city: 'Dakar',
    country: 'Sénégal',
    image: IMG('photo-1621862681248-c891542db4d7'),
  },
  {
    id: 'abidjan',
    label: 'Abidjan business',
    city: 'Abidjan',
    country: "Côte d'Ivoire",
    image: IMG('photo-1646148447279-e0692b01ea66'),
  },
  {
    id: 'marrakech',
    label: 'Marrakech luxe',
    city: 'Marrakech',
    country: 'Maroc',
    image: IMG('photo-1692089265012-b3618e99d307'),
  },
  {
    id: 'lagos',
    label: 'Lagos premium',
    city: 'Lagos',
    country: 'Nigeria',
    image: IMG('photo-1593717191400-84f38ee95485'),
  },
  {
    id: 'nairobi',
    label: 'Nairobi tech',
    city: 'Nairobi',
    country: 'Kenya',
    image: IMG('photo-1776039325185-8fd3d46af4e6'),
  },
  {
    id: 'cape-town',
    label: 'Cape Town lifestyle',
    city: 'Le Cap',
    country: 'Afrique du Sud',
    image: IMG('photo-1726381552645-c4e5645366f6'),
  },
];

export type UniverseCard = {
  id: string;
  title: string;
  description: string;
  image: string;
  origin: string;
};

export const UNIVERSE_CARDS: UniverseCard[] = [
  {
    id: 'weddings',
    title: 'Mariages',
    origin: 'Lagos · Dakar',
    description: 'Cérémonies élégantes, réceptions sur mesure, accès invités personnalisés.',
    image: IMG('photo-1661332306744-70f9ed1a7f40', 1200),
  },
  {
    id: 'conferences',
    title: 'Conférences',
    origin: 'Nairobi · Casablanca',
    description: 'Sommets tech, panels exécutifs et badges fluides pour vos participants.',
    image: IMG('photo-1776039325185-8fd3d46af4e6', 1200),
  },
  {
    id: 'concerts',
    title: 'Concerts',
    origin: 'Lagos · Le Cap',
    description: 'Billets numériques, entrées rapides, expériences live haut de gamme.',
    image: IMG('photo-1612253577861-6a8175a9dfb6', 1200),
  },
  {
    id: 'private',
    title: 'Événements privés',
    origin: 'Abidjan · Marrakech',
    description: 'Soirées exclusives, listes closes, invitations sur invitation seulement.',
    image: IMG('photo-1674657704103-b153830ba294', 1200),
  },
  {
    id: 'vip',
    title: 'Expériences VIP',
    origin: 'Marrakech · Dakar',
    description: 'Rooftops, lounges et parcours invité pour vos audiences d\'élite.',
    image: IMG('photo-1624804823268-7d5454caa8c8', 1200),
  },
  {
    id: 'launch',
    title: 'Lancements de produits',
    origin: 'Lagos · Nairobi',
    description: 'Révélations de marque, presse sélectionnée et accès partenaires.',
    image: IMG('photo-1696339058184-2e6d1da36ad3', 1200),
  },
];

export const FLOW_STEPS = [
  { id: 'create', label: 'Créer', icon: 'sparkles-outline' as const },
  { id: 'invite', label: 'Inviter', icon: 'paper-plane-outline' as const },
  { id: 'scan', label: 'Scanner', icon: 'scan-outline' as const },
  { id: 'collect', label: 'Encaisser', icon: 'card-outline' as const },
  { id: 'withdraw', label: 'Retirer', icon: 'wallet-outline' as const },
] as const;

export type ImmediateAccessItem = {
  id: PublicActionId;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
};

export const IMMEDIATE_ACCESS: ImmediateAccessItem[] = [
  {
    id: 'invitation',
    title: "J'ai une invitation",
    subtitle: 'Code ou QR reçu',
    icon: 'mail-open-outline',
    href: '/public/access',
  },
  {
    id: 'ticket',
    title: "J'ai un billet",
    subtitle: 'Référence ou QR billet',
    icon: 'ticket-outline',
    href: '/public/ticket',
  },
  {
    id: 'passes',
    title: 'Mes accès enregistrés',
    subtitle: 'Passes sur cet appareil',
    icon: 'wallet-outline',
    href: '/public/passes',
  },
  {
    id: 'scanner',
    title: 'Accès Scanner',
    subtitle: 'Contrôle sur le terrain',
    icon: 'qr-code-outline',
    href: '/public/scanner',
  },
  {
    id: 'partner',
    title: 'Programme Partenaire',
    subtitle: 'Commissions & partages',
    icon: 'diamond-outline',
    href: '/public/partner',
  },
];

/** Capacités produit réelles — pas de compteurs fictifs (Phase 4.5 Trust). */
export const LANDING_CAPABILITIES = [
  { id: 'mother-card', label: 'Mother Card', description: 'Création, publication et hub opérationnel' },
  { id: 'access', label: 'Accès digitaux', description: 'Invitations, billets et passes QR sécurisés' },
  { id: 'scanner', label: 'Scanner terrain', description: 'Validation entrée, offline et historique' },
  { id: 'revenus', label: 'Revenus', description: 'Billetterie VENDRE, commissions et retraits' },
] as const;

export const ACCENT_GOLD = '#C9A962';

export const AFRICAN_MARKETS = [
  'Sénégal',
  "Côte d'Ivoire",
  'Maroc',
  'Nigeria',
  'Kenya',
  'Afrique du Sud',
] as const;
