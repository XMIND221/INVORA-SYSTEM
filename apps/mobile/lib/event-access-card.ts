import { eventAccessCardArt, type EventAccessCardArt } from '@/lib/event-motif';

/** Éléments de coin posés sur le cadre doré. */

export const ACCESS_CARD_FRAME = require('@/assets/access-event-cards/frame.png');

const ART: Record<EventAccessCardArt, number> = {
  mariage: require('@/assets/access-event-cards/elements/mariage.png'),
  bapteme: require('@/assets/access-event-cards/elements/bapteme.png'),
  anniversaire: require('@/assets/access-event-cards/elements/anniversaire.png'),
  'baby-shower': require('@/assets/access-event-cards/elements/baby-shower.png'),
  communion: require('@/assets/access-event-cards/elements/communion.png'),
  'ceremonie-religieuse': require('@/assets/access-event-cards/elements/ceremonie-religieuse.png'),
  'rencontre-communautaire': require('@/assets/access-event-cards/elements/rencontre-communautaire.png'),
  'business-professionnel': require('@/assets/access-event-cards/elements/business-professionnel.png'),
  seminaire: require('@/assets/access-event-cards/elements/seminaire.png'),
  'conference-professionnelle': require('@/assets/access-event-cards/elements/conference-professionnelle.png'),
  'reunion-vip': require('@/assets/access-event-cards/elements/reunion-vip.png'),
  'assemblee-generale': require('@/assets/access-event-cards/elements/assemblee-generale.png'),
  networking: require('@/assets/access-event-cards/elements/networking.png'),
  'journee-culturelle': require('@/assets/access-event-cards/elements/journee-culturelle.png'),
  concours: require('@/assets/access-event-cards/elements/concours.png'),
  'remise-prix': require('@/assets/access-event-cards/elements/remise-prix.png'),
  'forum-etudiant': require('@/assets/access-event-cards/elements/forum-etudiant.png'),
  soutenance: require('@/assets/access-event-cards/elements/soutenance.png'),
  'portes-ouvertes': require('@/assets/access-event-cards/elements/portes-ouvertes.png'),
  'conference-universitaire': require('@/assets/access-event-cards/elements/conference-universitaire.png'),
  'gala-prive': require('@/assets/access-event-cards/elements/gala-prive.png'),
  'diner-prive': require('@/assets/access-event-cards/elements/diner-prive.png'),
  'soiree-vip': require('@/assets/access-event-cards/elements/soiree-vip.png'),
  'reception-privee': require('@/assets/access-event-cards/elements/reception-privee.png'),
  'cocktail-prive': require('@/assets/access-event-cards/elements/cocktail-prive.png'),
  'rencontre-exclusive': require('@/assets/access-event-cards/elements/rencontre-exclusive.png'),
  ong: require('@/assets/access-event-cards/elements/ong.png'),
  association: require('@/assets/access-event-cards/elements/association.png'),
  'evenement-caritatif': require('@/assets/access-event-cards/elements/evenement-caritatif.png'),
  'rencontre-quartier': require('@/assets/access-event-cards/elements/rencontre-quartier.png'),
  'reunion-membres': require('@/assets/access-event-cards/elements/reunion-membres.png'),
  cooperative: require('@/assets/access-event-cards/elements/cooperative.png'),
  'ceremonie-traditionnelle': require('@/assets/access-event-cards/elements/ceremonie-traditionnelle.png'),
  'soiree-culturelle': require('@/assets/access-event-cards/elements/soiree-culturelle.png'),
  'evenement-culturel': require('@/assets/access-event-cards/elements/evenement-culturel.png'),
  'ceremonie-officielle': require('@/assets/access-event-cards/elements/ceremonie-officielle.png'),
  inauguration: require('@/assets/access-event-cards/elements/inauguration.png'),
  'rencontre-diplomatique': require('@/assets/access-event-cards/elements/rencontre-diplomatique.png'),
  'reunion-administrative': require('@/assets/access-event-cards/elements/reunion-administrative.png'),
  'forum-institutionnel': require('@/assets/access-event-cards/elements/forum-institutionnel.png'),
};

export function eventAccessCardSource(
  slug?: string | null,
  label?: string | null,
  title?: string | null,
): number | null {
  const kind = eventAccessCardArt(slug, label, title);
  return kind ? ART[kind] : null;
}
