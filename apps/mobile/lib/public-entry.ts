import type { Ionicons } from '@expo/vector-icons';

export type PublicActionId =
  | 'create'
  | 'invitation'
  | 'ticket'
  | 'passes'
  | 'scanner'
  | 'partner';

export type PublicAction = {
  id: PublicActionId;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  href: string;
};

export const PUBLIC_ACTIONS: PublicAction[] = [
  {
    id: 'create',
    title: 'Créer une expérience',
    subtitle: 'Organisez, publiez et gérez votre événement',
    icon: 'add-circle-outline',
    href: '/auth/enter?intent=create',
  },
  {
    id: 'invitation',
    title: "J'ai reçu une invitation",
    subtitle: 'Code ou QR reçu par message',
    icon: 'mail-outline',
    href: '/public/access',
  },
  {
    id: 'ticket',
    title: "J'ai un billet",
    subtitle: 'Référence ou QR de billet',
    icon: 'ticket-outline',
    href: '/public/ticket',
  },
  {
    id: 'scanner',
    title: 'Accès Scanner',
    subtitle: 'Contrôle d\'accès sur le terrain',
    icon: 'scan-outline',
    href: '/public/scanner',
  },
  {
    id: 'partner',
    title: 'Programme Partenaire',
    subtitle: 'Commissions sur vos partages',
    icon: 'people-outline',
    href: '/public/partner',
  },
];

export const HOW_IT_WORKS_STEPS = [
  { step: '1', label: 'Créer', detail: 'Publiez votre expérience' },
  { step: '2', label: 'Distribuer', detail: 'Invitations ou billets' },
  { step: '3', label: 'Scanner', detail: 'Validez les entrées' },
  { step: '4', label: 'Encaisser', detail: 'Paiements automatiques' },
  { step: '5', label: 'Retirer', detail: 'Vos revenus en FCFA' },
] as const;

export const SOCIAL_PROOF_ITEMS = [
  'Événements privés',
  'Mariages',
  'Conférences',
  'Concerts',
  'Événements d\'entreprise',
  'Expériences VIP',
] as const;
