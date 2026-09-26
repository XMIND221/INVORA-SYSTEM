import type { CreateFlowStepKey } from '@/lib/create-steps';
import type { MotherCardUniverse } from '@/lib/mother-card';
import type { OperatingStepDef } from '@/lib/mode-operating-system';

export const UNIVERSE_ACCENT: Record<MotherCardUniverse, string> = {
  inviter: '#D4AF37',
  vendre: '#3B82F6',
};

type CreateStepCopy = {
  stepLabel: string;
  title: string;
  subtitle: string;
  whyHint: string;
};

const CREATE_INVITER: Record<CreateFlowStepKey, CreateStepCopy> = {
  intent: {
    stepLabel: 'Univers',
    title: 'Choisir votre univers',
    subtitle: 'Quel type d\'événement organisez-vous ?',
    whyHint: 'Chaque type d’événement a sa carte d’invitation officielle.',
  },
  gestion: {
    stepLabel: 'Gestion',
    title: 'Comment souhaitez-vous gérer cet événement ?',
    subtitle: 'Seul ou avec une équipe — vous restez l\'administrateur unique.',
    whyHint: 'En mode collaboratif, vous déléguez des missions sans partager l\'administration.',
  },
  essentiel: {
    stepLabel: 'Événement',
    title: 'Votre événement',
    subtitle: 'Titre, date, lieu et photo — l\'identité de votre invitation.',
    whyHint: 'Ces informations apparaissent sur la carte que vous enverrez sur WhatsApp.',
  },
  participants: {
    stepLabel: 'Accès',
    title: 'Accès invités',
    subtitle: 'Choisissez les types et fixez le nombre de places — Invité en premier.',
    whyHint: 'Sans au moins un type configuré, vous ne pouvez pas passer à l’aperçu.',
  },
  publish: {
    stepLabel: 'Aperçu',
    title: 'Aperçu des accès',
    subtitle: 'Vérifiez les cartes d’accès choisies, puis publiez.',
    whyHint: 'Après publication : ajoutez vos invités et distribuez le lien sécurisé.',
  },
};

const CREATE_VENDRE: Record<CreateFlowStepKey, CreateStepCopy> = {
  intent: {
    stepLabel: 'Univers',
    title: 'Choisir votre univers',
    subtitle: 'Spectacle, gala, sport… — choisissez votre billetterie.',
    whyHint: 'Chaque type d’événement a sa carte d’invitation officielle.',
  },
  gestion: {
    stepLabel: 'Gestion',
    title: 'Comment souhaitez-vous gérer cet événement ?',
    subtitle: 'Seul ou avec une équipe — vous restez l\'administrateur unique.',
    whyHint: 'En mode collaboratif, vous déléguez des missions sans partager l\'administration.',
  },
  essentiel: {
    stepLabel: 'Événement',
    title: 'Votre événement',
    subtitle: 'Titre, date, lieu et photo — vitrine de votre billetterie.',
    whyHint: 'Le public verra ces informations sur la page d\'achat.',
  },
  participants: {
    stepLabel: 'Billetterie',
    title: 'Billetterie',
    subtitle: 'Configurez chaque type de billet — un par un.',
    whyHint: 'Standard d\'abord, puis VIP, Loge… Chaque type a son prix et son stock.',
  },
  publish: {
    stepLabel: 'Publication & vente',
    title: 'Publication & vente',
    subtitle: 'Publiez et activez le QR Achat + lien billetterie.',
    whyHint: 'Le public achète en ligne — chaque acheteur reçoit son billet numérique.',
  },
};

export function getCreateStepCopy(
  universe: MotherCardUniverse | undefined,
  stepKey: CreateFlowStepKey,
): CreateStepCopy {
  if (universe === 'vendre') return CREATE_VENDRE[stepKey];
  if (universe === 'inviter') return CREATE_INVITER[stepKey];
  return CREATE_INVITER[stepKey];
}

export function getCreateFlowStepLabel(
  universe: MotherCardUniverse | undefined,
  stepKey: CreateFlowStepKey,
): string {
  return getCreateStepCopy(universe, stepKey).stepLabel;
}

export function getUniverseAccent(universe: MotherCardUniverse | undefined): string {
  if (universe === 'vendre') return UNIVERSE_ACCENT.vendre;
  return UNIVERSE_ACCENT.inviter;
}

/** Libellé court pour le rail hub (6–7 étapes). */
export function operatingStepShortLabel(step: Pick<OperatingStepDef, 'id' | 'title'>): string {
  const SHORT: Record<string, string> = {
    access_types: 'Accès',
    guests: 'Invités',
    distribute: 'Distribuer',
    claim: 'Récup.',
    ticket_types: 'Billets',
    prices: 'Prix',
    publish: 'Publier',
    sales: 'Ventes',
    revenue: 'Revenus',
    event_day: 'Jour J',
    close: 'Bilan',
  };
  return SHORT[step.id] ?? step.title;
}

export function hubJourneyTitle(universe: MotherCardUniverse): string {
  return universe === 'vendre' ? 'Parcours billetterie' : 'Parcours invitation';
}
