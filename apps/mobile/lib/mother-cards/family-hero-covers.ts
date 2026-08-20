/**
 * Covers hero liste familles — modules Metro directs (pas d’URI relative / Unsplash).
 * 1 JPG ZIP signature par famille.
 */
export const FAMILY_HERO_COVER_MODULE: Record<string, number> = {
  famille_ceremonies: require('@/assets/mother-cards/famille-celebrations/mariage/mother-mariage.jpg'),
  ceremonies_famille: require('@/assets/mother-cards/famille-celebrations/mariage/mother-mariage.jpg'),
  religion_spiritualite: require('@/assets/mother-cards/religion-spiritualite/ceremonie-religieuse/bg.jpg'),
  business_pro: require('@/assets/mother-cards/business-professionnel/business-professionnel/bg.jpg'),
  education_jeunesse: require('@/assets/mother-cards/education-jeunesse/journee-culturelle/bg.jpg'),
  prestige_prive: require('@/assets/mother-cards/prestige-prive/gala-prive/bg.jpg'),
  associations_communautes: require('@/assets/mother-cards/associations-communautes/reunion-associative/bg.jpg'),
  culture_tradition: require('@/assets/mother-cards/culture-tradition/ceremonie-traditionnelle/bg.jpg'),
  institutionnel_officiel: require('@/assets/mother-cards/institutionnel-officiel/ceremonie-officielle/bg.jpg'),
};

export function familyHeroCoverModule(familyId: string): number | undefined {
  const mod = FAMILY_HERO_COVER_MODULE[familyId];
  return mod != null && Number.isFinite(mod) ? mod : undefined;
}
