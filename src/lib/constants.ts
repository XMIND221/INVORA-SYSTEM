export const APP_NAME = 'INVORA';

export const EVENT_UNIVERSES = ['inviter', 'vendre'] as const;

export const EVENT_VISIBILITY = ['private', 'public', 'unlisted'] as const;

export const EVENT_STATUS = ['draft', 'scheduled', 'published', 'live', 'ended', 'archived'] as const;

export const USER_ROLES = ['organisateur', 'participant', 'partenaire', 'scanner', 'admin'] as const;

export const STORAGE_BUCKETS = {
  media: 'event-media',
  avatars: 'avatars',
  qrAssets: 'qr-assets',
  /** Privé — justificatifs de vérification professionnelle. Jamais public. */
  professionalDocuments: 'professional-documents',
} as const;

export const ROUTES = {
  root: '/',
  auth: '/auth',
  dashboard: '/dashboard',
  events: '/events',
  wallet: '/wallet',
  scanner: '/scanner',
  partner: '/partner',
} as const;

/** Routes UI Lovable — Phase 12B (compte → expérience → espace) */
export const LOVABLE_ROUTES = {
  root: '/',
  accueil: '/accueil',
  evenements: '/evenements',
  /** Alias produit « expériences » (redirect vers evenements) */
  experiences: '/experiences',
  creer: '/creer',
  wallet: '/wallet',
  acces: '/mes-acces',
  /** Legacy scanner global — redirects vers espace expérience */
  scanner: '/scanner',
  parcours: '/parcours',
  /** Legacy — redirects vers collaborations */
  partenaires: '/partenaires',
  collaborations: '/collaborations',
  parametres: '/parametres',
  finance: '/finance',
  credits: '/credits',
  professionnel: '/professionnel',
  professionnelDemande: '/professionnel/demande',
  decouvrir: '/decouvrir',
  adminPayouts: '/admin/retraits',
  adminCreditsPayments: '/admin/paiements-credits',
  auth: '/auth',
  uInviter: '/u/inviter',
  uVendre: '/u/vendre',
} as const;

/** Back-office plateforme INVORA — Super Admin uniquement */
export const ADMIN_ROUTES = {
  root: '/admin',
  login: '/admin/login',
  dashboard: '/admin',
  stats: '/admin/pilotage/statistiques',
  users: '/admin/comptes/utilisateurs',
  organizers: '/admin/comptes/organisateurs',
  professionalApplications: '/admin/comptes/etablissements',
  venues: '/admin/comptes/lieux',
  events: '/admin/activite/evenements',
  tickets: '/admin/activite/billets',
  accessControl: '/admin/securite/controle',
  fraud: '/admin/securite/fraude',
  liveFeed: '/admin/securite/direct',
  security: '/admin/securite/acces',
  transactions: '/admin/finance/transactions',
  payments: '/admin/finance/paiements',
  financeOverview: '/admin/finance/frais',
  payouts: '/admin/finance/retraits',
  credits: '/admin/finance/credits',
  referralApplications: '/admin/partenaires/parrainage',
  support: '/admin/support/tickets',
  settings: '/admin/systeme/parametres',
  logs: '/admin/securite/journal',
  sms: '/admin/systeme/sms',
} as const;

/** Anciennes adresses de l'admin web → nouvelles (liens et favoris existants). */
export const ADMIN_LEGACY_REDIRECTS: Record<string, string> = {
  utilisateurs: ADMIN_ROUTES.users,
  evenements: ADMIN_ROUTES.events,
  credits: ADMIN_ROUTES.credits,
  paiements: ADMIN_ROUTES.payments,
  'paiements-credits': ADMIN_ROUTES.payments,
  sms: ADMIN_ROUTES.sms,
  logs: ADMIN_ROUTES.logs,
  parametres: ADMIN_ROUTES.settings,
  retraits: ADMIN_ROUTES.payouts,
  professionnels: ADMIN_ROUTES.professionalApplications,
  parrainage: ADMIN_ROUTES.referralApplications,
  finances: ADMIN_ROUTES.financeOverview,
  lieux: ADMIN_ROUTES.venues,
  transactions: ADMIN_ROUTES.transactions,
  'activite/controle': ADMIN_ROUTES.accessControl,
  'systeme/journal': ADMIN_ROUTES.logs,
};

export const STUDIO_STEPS = 3 as const;

export function lovableEventHub(eventId: string): string {
  return `${LOVABLE_ROUTES.experiences}/${eventId}`;
}

export function lovableEventAnalytics(eventId: string, view?: string): string {
  const base = `${LOVABLE_ROUTES.evenements}/${eventId}/analytics`;
  return view && view !== 'global' ? `${base}?view=${view}` : base;
}

export function lovableEventDiffusion(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/diffusion`;
}

export function lovableEventDiffusionPartenaires(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/diffusion/partenaires`;
}

export function lovableEventDiffusionMedias(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/diffusion/medias`;
}

/** @deprecated Phase 12B — utiliser lovableEventDiffusion */
export function lovableEventRayonner(eventId: string): string {
  return lovableEventDiffusion(eventId);
}

export function lovableEventMedias(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/medias`;
}

/** Espace INVITER — action principale : invités */
export function lovableEventInviter(eventId: string): string {
  return lovableEventInviterGuests(eventId);
}

export function lovableEventInviterGuests(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/inviter/guests`;
}

export function lovableEventInviterDistribute(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/inviter/distribuer`;
}

/** @deprecated Phase 12D — analytics consolidés */
export function lovableEventInviterAnalytics(eventId: string): string {
  return lovableEventAnalytics(eventId, 'inviter');
}

export function lovableInvitePublic(token: string): string {
  return `/invite/${token}`;
}

/** Espace VENDRE — action principale : billets */
export function lovableEventVendre(eventId: string): string {
  return lovableEventVendreTickets(eventId);
}

export function lovableEventVendreTickets(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/vendre/billets`;
}

export function lovableEventVendrePublish(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/vendre/publier`;
}

/** @deprecated Phase 12D — analytics consolidés */
export function lovableEventVendreAnalytics(eventId: string): string {
  return lovableEventAnalytics(eventId, 'vendre');
}

/** @deprecated — contenu fusionné sous DIFFUSION */
export function lovableEventVendreRayonner(eventId: string): string {
  return lovableEventDiffusion(eventId);
}

export function lovableEventScanner(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/scanner`;
}

export function lovableEventScannerHistory(eventId: string): string {
  return `${lovableEventScanner(eventId)}/historique`;
}

/** @deprecated Phase 12D — analytics consolidés */
export function lovableEventScannerAnalytics(eventId: string): string {
  return lovableEventAnalytics(eventId, 'scanner');
}

export function lovableEventScannerSearch(eventId: string): string {
  return `${lovableEventScanner(eventId)}/recherche`;
}

export function lovablePublicTicketing(eventId: string): string {
  return `/billetterie/${eventId}`;
}

export function lovableTicketPurchase(eventId: string): string {
  return `/billetterie/${eventId}/acheter`;
}

export function lovableCheckout(paymentAttemptId: string): string {
  return `/checkout/${paymentAttemptId}`;
}

export function lovablePaymentStatus(paymentAttemptId: string): string {
  return `/paiement/statut/${paymentAttemptId}`;
}

export function lovableTicketPublic(token: string): string {
  return `/ticket/${token}`;
}

export function lovablePartnerCampaign(campaignId: string): string {
  return `${LOVABLE_ROUTES.partenaires}/campagnes/${campaignId}`;
}

export function lovablePartnerWallet(): string {
  return `${LOVABLE_ROUTES.partenaires}/wallet`;
}

export function lovablePartnerWithdrawals(): string {
  return `${LOVABLE_ROUTES.partenaires}/retraits`;
}

export function lovablePartnerAnalytics(): string {
  return `${LOVABLE_ROUTES.partenaires}/analytics`;
}

/** @deprecated — DIFFUSION par expérience */
export function lovablePartnerRayonner(eventId: string): string {
  return lovableEventDiffusion(eventId);
}

export function lovablePartnerTrackLink(partnerCode: string, eventId: string): string {
  return `/p/${partnerCode}/${eventId}`;
}

/** @deprecated — passer eventId */
export function lovableScannerHistory(eventId?: string): string {
  return eventId ? lovableEventScannerHistory(eventId) : `${LOVABLE_ROUTES.scanner}/historique`;
}

export function lovableScannerAnalytics(eventId?: string): string {
  return eventId ? lovableEventScannerAnalytics(eventId) : `${LOVABLE_ROUTES.scanner}/analytics`;
}

export function lovableScannerSearch(eventId?: string): string {
  return eventId ? lovableEventScannerSearch(eventId) : `${LOVABLE_ROUTES.scanner}/recherche`;
}

export function lovableWalletAccess(accessId: string): string {
  return `${LOVABLE_ROUTES.acces}/${accessId}`;
}

export function lovableWalletHistory(): string {
  return `${LOVABLE_ROUTES.acces}/historique`;
}

export function lovableWalletAnalytics(): string {
  return `${LOVABLE_ROUTES.acces}/analytics`;
}

export function lovableWalletSearch(): string {
  return `${LOVABLE_ROUTES.acces}/recherche`;
}

export function lovableEventDesign(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/design`;
}

export function lovableEventSeating(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/plan-de-salle`;
}

export function lovableDesignDiversity(): string {
  return '/design/diversity';
}

export function lovableFinance(): string {
  return LOVABLE_ROUTES.finance;
}

export function lovableProfessionalVenue(eventId: string): string {
  return `/professionnel/etablissement/${eventId}`;
}

export function lovableFinanceReports(): string {
  return `${LOVABLE_ROUTES.finance}/rapports`;
}

export function lovableEventInviterPricing(eventId: string): string {
  return `${LOVABLE_ROUTES.evenements}/${eventId}/inviter/tarifs`;
}
