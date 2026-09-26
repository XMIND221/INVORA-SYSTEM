import type { InvoraIconName } from '@/lib/invora-icon-registry';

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
  icon: InvoraIconName;
  href: string;
};

export const PUBLIC_ACTIONS: PublicAction[] = [
  {
    id: 'create',
    title: 'Créer un événement',
    subtitle: 'Organisez, publiez et gérez votre événement',
    icon: 'add-circle',
    href: '/auth/enter?intent=create',
  },
  {
    id: 'invitation',
    title: "J'ai reçu une invitation",
    subtitle: 'Code ou QR reçu par message',
    icon: 'mail',
    href: '/public/access',
  },
  {
    id: 'ticket',
    title: "J'ai un billet",
    subtitle: 'Référence ou QR de billet',
    icon: 'ticket',
    href: '/public/ticket',
  },
  {
    id: 'scanner',
    title: 'Accès Scanner',
    subtitle: 'Contrôle d\'accès sur le terrain',
    icon: 'scan',
    href: '/public/scanner',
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
  'Culture & tradition',
  'Événements d\'entreprise',
  'Expériences VIP',
] as const;
