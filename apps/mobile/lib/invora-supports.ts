import { officialAccessName } from '@/lib/access-catalog/accessTheme';
import type { ExperienceUniverse } from '@/types/experience-create';

/** Signature visuelle unique — 1 événement = 1 Mother Card */
export const OFFICIAL_INVORA_CARD = {
  title: 'Invitation officielle',
  width: 1080,
  height: 1920,
  aspectRatio: 9 / 16,
} as const;

/** Cartes d'accès INVITER — générées après réclamation, pas envoyées par l'organisateur */
export const INVITER_ACCESS_CODES = ['standard', 'vip', 'press', 'staff', 'famille'] as const;

/** Billets numériques VENDRE — générés après achat */
export const VENDRE_TICKET_CODES = ['standard', 'vip', 'vvip', 'backstage', 'loge', 'press', 'staff'] as const;

/** Badges équipe — rôles autorisés */
export const TEAM_BADGE_CODES = [
  'organization',
  'scanner',
  'security',
  'press',
  'photographer',
  'videographer',
  'technician',
  'partner',
  'sponsor',
  'volunteer',
] as const;

const INVITER_ACCESS_LABELS: Record<(typeof INVITER_ACCESS_CODES)[number], string> = {
  standard: 'Invité',
  vip: 'VIP',
  press: 'Presse',
  staff: 'Staff',
  famille: 'Famille',
};

const VENDRE_TICKET_LABELS: Record<(typeof VENDRE_TICKET_CODES)[number], string> = {
  standard: 'Standard',
  vip: 'VIP',
  vvip: 'VVIP',
  backstage: 'Backstage',
  loge: 'Loge',
  press: 'Presse',
  staff: 'Staff',
};

const TEAM_BADGE_LABELS: Record<(typeof TEAM_BADGE_CODES)[number], string> = {
  organization: 'Organisation/Staff',
  scanner: 'Scanner',
  security: 'Sécurité',
  press: 'Presse',
  photographer: 'Photographe',
  videographer: 'Vidéaste',
  technician: 'Technique',
  partner: 'Partenaire',
  sponsor: 'Sponsor',
  volunteer: 'Bénévole',
};

export function officialCardAdaptHint(): string {
  return 'L’invitation sert à distribuer les accès — les cartes nominatives sont générées automatiquement après vérification.';
}

export function invoraSupportsSummary(universe: ExperienceUniverse): string {
  return universe === 'vendre'
    ? 'Invitation · Billets numériques · Badges équipe'
    : 'Invitation · Cartes d\'accès · Badges équipe';
}

export function inviterAccessLabel(code: string): string {
  return (
    officialAccessName(code) ??
    INVITER_ACCESS_LABELS[code as (typeof INVITER_ACCESS_CODES)[number]] ??
    code
  );
}

export function vendreTicketLabel(code: string): string {
  return (
    officialAccessName(code) ??
    VENDRE_TICKET_LABELS[code as (typeof VENDRE_TICKET_CODES)[number]] ??
    code
  );
}

export function teamBadgeLabel(code: string): string {
  return (
    officialAccessName(code) ??
    TEAM_BADGE_LABELS[code as (typeof TEAM_BADGE_CODES)[number]] ??
    code
  );
}

export function guestCodesForUniverse(universe: ExperienceUniverse): readonly string[] {
  return universe === 'vendre' ? VENDRE_TICKET_CODES : INVITER_ACCESS_CODES;
}
