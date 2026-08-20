import type { InvoraIconName } from '@/lib/invora-icon-registry';

export type EmptyStatePreset = {
  icon: InvoraIconName;
  title: string;
  description: string;
  actionLabel: string;
  nextAction: string;
};

export const EMPTY_PRESETS = {
  wallet: {
    icon: 'wallet',
    title: 'Aucun accès',
    description: 'Vos invitations et billets apparaîtront ici.',
    actionLabel: 'Entrer un code',
    nextAction: 'Saisir le code reçu par message',
  },
  identity: {
    icon: 'finger-print',
    title: 'Identité en préparation',
    description: 'Votre INVORA ID se charge — un profil local est affiché entre-temps.',
    actionLabel: 'Actualiser',
    nextAction: 'Compléter votre profil public',
  },
  participants: {
    icon: 'people',
    title: 'Aucun participant',
    description: 'Configurez les rôles lors de la création ou distribuez vos accès.',
    actionLabel: 'Distribuer',
    nextAction: 'Ouvrir Invitations ou Billets',
  },
  billets: {
    icon: 'billets',
    title: 'Aucun type de billet',
    description: 'Créez Standard, VIP, Early Bird… puis fixez prix et stock.',
    actionLabel: 'Créer un type de billet',
    nextAction: 'Standard · VIP · VVIP · Early Bird',
  },
  invitations: {
    icon: 'mail-open',
    title: 'Aucune invitation',
    description: 'Distribuez vos accès par lien, QR ou message.',
    actionLabel: 'Partager les accès',
    nextAction: 'Choisir un canal de distribution',
  },
  partenaires: {
    icon: 'diamond',
    title: 'Aucun partenaire actif',
    description: 'Invitez des partenaires à promouvoir votre expérience.',
    actionLabel: 'Programme partenaire',
    nextAction: 'Partager votre code partenaire',
  },
  motherCard: {
    icon: 'sparkles',
    title: 'Aucune Mother Card',
    description: 'Une Mother Card centralise hub, accès, scanner et revenus.',
    actionLabel: 'Créer ma première expérience',
    nextAction: 'Choisir votre univers',
  },
  guests: {
    icon: 'invites',
    title: 'Aucun invité ajouté',
    description: 'Importez une liste ou ajoutez vos invités un par un.',
    actionLabel: 'Ajouter un invité',
    nextAction: 'Nom · téléphone · WhatsApp',
  },
  ticketsSold: {
    icon: 'billets',
    title: 'Aucun billet vendu',
    description: 'Activez les ventes et publiez votre Mother Card.',
    actionLabel: 'Activer les ventes',
    nextAction: 'QR Achat · lien billetterie',
  },
  motherCardCover: {
    icon: 'image',
    title: 'Photo de couverture manquante',
    description: 'Ajoutez une photo pour personnaliser votre Mother Card.',
    actionLabel: 'Ajouter une photo',
    nextAction: 'Paramètres · couverture',
  },
  revenue: {
    icon: 'wallet',
    title: 'Aucun revenu',
    description: 'Les encaissements apparaîtront dès la première vente.',
    actionLabel: 'Voir la billetterie',
    nextAction: 'Configurer les billets',
  },
  stats: {
    icon: 'bar-chart',
    title: 'Pas encore de données',
    description: 'Distribuez ou vendez des accès pour voir vos statistiques.',
    actionLabel: 'Ouvrir Mes accès',
    nextAction: 'Distribution · ventes · scans',
  },
  distribution: {
    icon: 'send',
    title: 'Aucune distribution',
    description: 'Envoyez la Mother Card — jamais les cartes nominatives.',
    actionLabel: 'Distribuer',
    nextAction: 'Mother Card · lien · code secret',
  },
} as const satisfies Record<string, EmptyStatePreset>;
