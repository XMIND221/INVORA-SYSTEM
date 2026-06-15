/** Terminologie officielle INVORA — Phase 12D */

export const VOCAB = {
  experience: 'Expérience',
  experiences: 'Expériences',
  wallet: 'Wallet',
  diffusion: 'Diffusion',
  holder: 'Détenteur d’accès',
  analyticsExperience: 'Analytics expérience',
  analyticsPersonal: 'Statistiques personnelles',
  dashboard: 'Tableau de bord',
} as const;

export type ExperienceAnalyticsView =
  | 'global'
  | 'inviter'
  | 'vendre'
  | 'diffusion'
  | 'scanner';

export const EXPERIENCE_ANALYTICS_VIEWS: {
  key: ExperienceAnalyticsView;
  label: string;
}[] = [
  { key: 'global', label: 'Vue globale' },
  { key: 'inviter', label: 'INVITER' },
  { key: 'vendre', label: 'VENDRE' },
  { key: 'diffusion', label: 'Diffusion' },
  { key: 'scanner', label: 'Scanner' },
];
