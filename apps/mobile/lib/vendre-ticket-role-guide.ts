/** Copy pédagogique — ce que chaque billet signifie pour le public VENDRE. */
export type VendreRoleGuideCopy = {
  headline: string;
  audience: string;
  tip: string;
};

const GUIDE: Record<string, VendreRoleGuideCopy> = {
  standard: {
    headline: 'Billet grand public',
    audience: 'Accès général à l\'événement — le type le plus vendu.',
    tip: 'Commencez ici : fixez le stock total de places ouvertes à la vente.',
  },
  vip: {
    headline: 'Expérience VIP',
    audience: 'Placement prioritaire, zone confort ou avant-scène.',
    tip: 'Prix plus élevé que Standard — places limitées pour créer la rareté.',
  },
  vvip: {
    headline: 'Ultra VIP',
    audience: 'Accès premium : loge, carré or ou avantages exclusifs.',
    tip: 'Peu de places — réservé aux meilleures expériences.',
  },
  backstage: {
    headline: 'Backstage',
    audience: 'Accès coulisses ou zone artiste — événements live.',
    tip: 'À proposer si vous avez un parcours coulisses ou meet & greet.',
  },
  loge: {
    headline: 'Loge privée',
    audience: 'Espace fermé, service premium, vue privilégiée.',
    tip: 'Idéal concerts & galas — stock très limité.',
  },
  press: {
    headline: 'Presse & médias',
    audience: 'Accréditation presse — souvent gratuit ou sur invitation.',
    tip: 'Mettez le prix à 0 si réservé aux médias accrédités.',
  },
  staff: {
    headline: 'Staff invité',
    audience: 'Badges équipe invités sur liste — pas un billet public.',
    tip: 'Optionnel — laissez à 0 si non vendu au public.',
  },
  artist: {
    headline: 'Artistes & invités scène',
    audience: 'Accès artiste ou invité d\'honneur.',
    tip: 'Hors billetterie publique — quantité faible.',
  },
  famille: {
    headline: 'Famille & proches',
    audience: 'Places réservées famille ou cercle privé.',
    tip: 'Souvent gratuit — à activer seulement si vous vendez ce créneau.',
  },
};

const FALLBACK: VendreRoleGuideCopy = {
  headline: 'Type de billet',
  audience: 'Accès configuré pour votre événement.',
  tip: 'Définissez le stock et le prix pour ce type.',
};

export function vendreRoleGuideCopy(code: string): VendreRoleGuideCopy {
  return GUIDE[code] ?? FALLBACK;
}
