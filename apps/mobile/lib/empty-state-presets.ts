import type { Ionicons } from '@expo/vector-icons';

export type EmptyStatePreset = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel: string;
  nextAction: string;
};

export const EMPTY_PRESETS = {
  wallet: {
    icon: 'wallet-outline',
    title: 'Aucun accès',
    description: 'Vos invitations et billets apparaîtront ici.',
    actionLabel: 'Entrer un code',
    nextAction: 'Saisir le code reçu par message',
  },
  identity: {
    icon: 'finger-print-outline',
    title: 'Identité en préparation',
    description: 'Votre INVORA ID se charge — un profil local est affiché entre-temps.',
    actionLabel: 'Actualiser',
    nextAction: 'Compléter votre profil public',
  },
  participants: {
    icon: 'people-outline',
    title: 'Aucun participant',
    description: 'Configurez les rôles lors de la création ou distribuez vos accès.',
    actionLabel: 'Distribuer',
    nextAction: 'Ouvrir Invitations ou Billets',
  },
  billets: {
    icon: 'ticket-outline',
    title: 'Aucun type de billet',
    description: 'Créez Standard, VIP, Early Bird… puis fixez prix et stock.',
    actionLabel: 'Créer un type de billet',
    nextAction: 'Standard · VIP · VVIP · Early Bird',
  },
  invitations: {
    icon: 'mail-open-outline',
    title: 'Aucune invitation',
    description: 'Distribuez vos accès par lien, QR ou message.',
    actionLabel: 'Partager les accès',
    nextAction: 'Choisir un canal de distribution',
  },
  partenaires: {
    icon: 'diamond-outline',
    title: 'Aucun partenaire actif',
    description: 'Invitez des partenaires à promouvoir votre expérience.',
    actionLabel: 'Programme partenaire',
    nextAction: 'Partager votre code partenaire',
  },
  motherCard: {
    icon: 'sparkles-outline',
    title: 'Aucune Mother Card',
    description: 'Une Mother Card centralise hub, accès, scanner et revenus.',
    actionLabel: 'Créer ma première expérience',
    nextAction: 'Choisir votre univers',
  },
} as const satisfies Record<string, EmptyStatePreset>;
