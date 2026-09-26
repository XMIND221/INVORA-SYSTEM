/**
 * Un accès publié n’apparaît dans Explorer / Accueil / vitrine que si
 * l’établissement est public (visibility + status). Ce module décide
 * ce qui bloque encore la vitrine — sans appeler Supabase.
 */

export type VenueListingChecklist = {
  title?: boolean;
  description?: boolean;
  address?: boolean;
  coverImage?: boolean;
  contactPhone?: boolean;
  contactEmail?: boolean;
  openingHours?: boolean;
  afterPurchaseInvora?: boolean;
  onSiteOnly?: boolean;
  logo?: boolean;
  hasActiveOffer?: boolean;
  applicationApproved: boolean;
  isPublishable: boolean;
};

const FIELD_LABELS: { key: keyof VenueListingChecklist; label: string }[] = [
  { key: 'title', label: 'nom' },
  { key: 'description', label: 'description' },
  { key: 'address', label: 'adresse' },
  { key: 'coverImage', label: 'photo de couverture' },
  { key: 'logo', label: 'logo établissement' },
  { key: 'contactPhone', label: 'téléphone' },
  { key: 'contactEmail', label: 'e-mail' },
  { key: 'openingHours', label: 'horaires' },
  { key: 'afterPurchaseInvora', label: 'après achat INVORA' },
  { key: 'onSiteOnly', label: 'sur place uniquement' },
  { key: 'hasActiveOffer', label: 'au moins un accès' },
];

export function venueListingMissingFields(checklist: VenueListingChecklist): string[] {
  return FIELD_LABELS.filter((item) => checklist[item.key] === false).map((item) => item.label);
}

/** Message à afficher, ou null si le lieu peut être publié. */
export function venueListingGap(checklist: VenueListingChecklist): string | null {
  if (!checklist.applicationApproved) {
    return "Votre dossier professionnel n'est pas approuvé — la vitrine visiteur reste fermée.";
  }
  if (checklist.isPublishable) return null;
  const missing = venueListingMissingFields(checklist);
  if (missing.length > 0) {
    return `Complétez le profil établissement (${missing.join(', ')}) puis publiez-le pour qu’il apparaisse dans Explorer.`;
  }
  return 'Le profil établissement est incomplet — publiez-le pour qu’il apparaisse dans Explorer.';
}

export function isPublicVenueListingStatus(
  status: string | null | undefined,
  visibility: string | null | undefined,
): boolean {
  return (
    visibility === 'public' && (status === 'published' || status === 'live')
  );
}
