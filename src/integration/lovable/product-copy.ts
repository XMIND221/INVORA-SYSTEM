import type { EventUniverse } from '@/types/event';

export const ROLE_INTENT = {
  organisateur: {
    label: 'Organisateur',
    verb: 'Créer et gérer vos expériences',
    youAre: 'Vous créez et pilotez l’expérience',
    youGet: 'Invitations, billets, accès et contrôle — générés par INVORA',
    nextHint: 'Choisissez Inviter ou Vendre — puis la visibilité',
  },
  participant: {
    label: 'Détenteur d’accès',
    verb: 'Recevoir et utiliser vos accès',
    youAre: 'Vous détenez des billets ou invitations — wallet transversal',
    youGet: 'Billets, invitations et QR dans votre wallet',
    nextHint: 'Ouvrez le wallet et présentez votre QR',
  },
  partenaire: {
    label: 'Partenaire',
    verb: 'Promouvoir et gagner',
    youAre: 'Vous diffusez — vous ne créez pas l’expérience',
    youGet: 'Liens, visuels et commissions sur un seul wallet',
    nextHint: 'Partagez vos liens et suivez vos gains',
  },
  scanner: {
    label: 'Scanner',
    verb: 'Contrôler les accès sur place',
    youAre: 'Vous validez les entrées à l’événement',
    youGet: 'Scan, validation, refus et historique en direct',
    nextHint: 'Lancez le scan à l’entrée',
  },
} as const;

export const UNIVERSE_COPY: Record<
  EventUniverse,
  { title: string; subtitle: string; badge: string; nature: string }
> = {
  inviter: {
    title: 'INVITER',
    subtitle: 'Vous connaissez vos invités — invitations et accès nominatifs',
    badge: 'INVITER',
    nature: 'Mariages, VIP, corporate, famille, presse, staff',
  },
  vendre: {
    title: 'VENDRE',
    subtitle: 'Vous vendez des billets — acheteurs inconnus à l’avance',
    badge: 'VENDRE',
    nature: 'Concerts, festivals, conférences, culturel',
  },
};

export const INVITER_FLOW = [
  { key: 'event', label: 'Créer l’expérience' },
  { key: 'access', label: 'Créer accès' },
  { key: 'invites', label: 'Ajouter invités' },
  { key: 'distribuer', label: 'Distribuer' },
  { key: 'utiliser', label: 'Utiliser accès' },
  { key: 'scanner', label: 'Scanner' },
  { key: 'analyser', label: 'Analyser' },
] as const;

export const INVITER_ENGINE_COPY = {
  title: 'INVITER',
  subtitle: 'Système d’accès privés — pas une billetterie',
  noAccount: 'L’invité ouvre le lien, voit son QR, entre — sans compte obligatoire',
  withAccount: 'Avec compte INVORA, les accès apparaissent automatiquement dans le wallet',
  reconcile: 'Réconciliation par téléphone et email à la création de compte',
  security: 'Lien unique · QR unique · validation unique · historique complet',
} as const;

export const VENDRE_FLOW = [
  { key: 'event', label: 'Créer l’expérience' },
  { key: 'billets', label: 'Créer billets' },
  { key: 'publier', label: 'Publier' },
  { key: 'acheter', label: 'Acheter' },
  { key: 'payer', label: 'Paiement' },
  { key: 'qr', label: 'Recevoir accès' },
  { key: 'scanner', label: 'Scanner' },
  { key: 'analyser', label: 'Analyser' },
] as const;

export const VENDRE_ENGINE_COPY = {
  title: 'VENDRE',
  subtitle: 'Billetterie publique — pas des accès privés INVITER',
  financeNote: 'Commissions calculées côté Supabase (RPC / Edge Functions) uniquement',
  buyerNoAccount: 'Achat sans compte — réception Email, WhatsApp ou lien sécurisé',
  buyerWithAccount: 'Avec compte, billets regroupés dans le Wallet',
  security: 'QR & accès valides uniquement si payment_status = paid',
} as const;

export const WALLET_COPY = {
  title: 'Wallet',
  subtitle: 'Vos invitations et billets — un seul endroit',
  notARole: 'Ce n’est pas un rôle — c’est la destination de tous vos accès',
  youGet: 'QR, cartes et historique — compte optionnel',
} as const;

export const WALLET_ENGINE_COPY = {
  hubDesc: 'INVITER · VENDRE · VIP · billets — tout converge ici.',
  noAccount: 'WhatsApp, email, lien sécurisé ou QR — sans compte obligatoire.',
  reconcile: 'Réconciliation auto · téléphone & email historiques',
  historyDesc: 'Date, expérience, type, statut, validation scanner.',
  analyticsDesc: 'Statistiques personnelles — accès actifs, utilisés, taux.',
  searchDesc: 'Nom, téléphone, email, code accès, expérience.',
  passApple: 'Apple Wallet — pass .pkpass (préparé)',
  passGoogle: 'Google Wallet — save to phone (préparé)',
  passDownload: 'Pass téléchargeable PDF/PNG',
  detailInstructions: 'Instructions d’entrée',
} as const;

export const PARTNER_ENGINE_COPY = {
  title: 'Partenaire',
  subtitle: 'Vous distribuez l’audience — pas l’événement. Un compte, un wallet, un retrait.',
  organizerHint:
    'Les partenaires reçoivent liens traçables, QR et Media Kit auto. Commissions INVITER & VENDRE via RPC Supabase.',
  financeNote: 'Commissions prélevées sur la marge INVORA uniquement — jamais calculées dans React.',
  tracking: 'Partner ID · code partenaire · liens & QR traçables',
} as const;

export const PARTNER_FAQ = [
  {
    q: 'Comment gagner ?',
    a: 'Partagez votre lien unique. Chaque vente via ce lien vous rapporte une commission sur la marge INVORA.',
  },
  {
    q: 'Comment partager ?',
    a: 'Stories, WhatsApp, email — INVORA vous fournit affiches, visuels et textes prêts à publier.',
  },
  {
    q: 'Comment suivre ?',
    a: 'Clics, ventes et commissions en temps réel sur chaque expérience.',
  },
  {
    q: 'Comment retirer ?',
    a: 'Un seul wallet pour INVITER et VENDRE. Retrait SEPA en 1 à 2 jours ouvrés.',
  },
] as const;

export const SCANNER_COPY = {
  scan: 'Scannez le QR à l’entrée',
  valid: 'Validé — accès autorisé',
  deny: 'Refusé — doublon ou pass invalide',
  history: 'Historique des derniers passages',
} as const;

export const SCANNER_ENGINE_COPY = {
  scanHint: 'QR INVORA · code accès · < 2 s',
  recent: 'Derniers scans',
  historyDesc: 'Heure, porte, agent, résultat, motif — audit complet.',
  analyticsDesc: 'Validés, refusés, temps moyen, portes, pics d’entrée.',
  searchDesc: 'Nom, téléphone, email, code accès, n° billet.',
  noResults: 'Aucun accès trouvé.',
  offlineSync: 'Synchroniser la file hors ligne',
  teamRoles: 'Chef scanner · Agent · Superviseur',
} as const;

/** Parcours macro organisateur — visible sur tous les écrans orga. */
export const ORGANIZER_JOURNEY = [
  { key: 'creer', label: 'Créer' },
  { key: 'configurer', label: 'Configurer' },
  { key: 'publier', label: 'Publier' },
  { key: 'gerer', label: 'Gérer' },
  { key: 'analyser', label: 'Analyser' },
] as const;

export const STUDIO_STEP_LABELS = ['Informations', 'Type d’expérience', 'Publication'] as const;

export const STUDIO_STEP_COPY = [
  {
    step: 1,
    eyebrow: 'Étape 1',
    title: 'Informations',
    hint: 'Nom, date, lieu et photo — le socle de votre expérience',
  },
  {
    step: 2,
    eyebrow: 'Étape 2',
    title: 'Type d’expérience',
    hint: 'Un seul choix : INVITER ou VENDRE — la visibilité est appliquée automatiquement',
  },
  {
    step: 3,
    eyebrow: 'Étape 3',
    title: 'Résumé',
    hint: 'Vérifiez puis publiez — redirection immédiate vers le hub de l’expérience',
  },
] as const;

/** Type d’expérience — ne pas confondre avec la visibilité. */
export const STUDIO_TYPE_OPTIONS: Record<
  EventUniverse,
  { title: string; oneLine: string; examples: string; icon: 'inviter' | 'vendre' }
> = {
  inviter: {
    title: 'INVITER',
    oneLine: 'J’invite mes propres invités',
    examples: 'Accès privés · cartes · distribution',
    icon: 'inviter',
  },
  vendre: {
    title: 'VENDRE',
    oneLine: 'Je vends des billets',
    examples: 'Billetterie publique · checkout · QR billets',
    icon: 'vendre',
  },
};

export const STUDIO_TYPE_AUTO_VISIBILITY: Record<EventUniverse, string> = {
  inviter: 'Visibilité privée appliquée automatiquement',
  vendre: 'Visibilité publique appliquée automatiquement',
};

export const HUB_SPACE_COPY = {
  inviter: {
    title: 'INVITER',
    primaryCta: 'Ajouter des invités',
  },
  vendre: {
    title: 'VENDRE',
    primaryCta: 'Créer des billets',
  },
  diffusion: {
    title: 'DIFFUSION',
    primaryCta: 'Partager l’expérience',
  },
  scanner: {
    title: 'SCANNER',
    primaryCta: 'Ouvrir le scanner',
  },
} as const;

/** Hub — espace métier non activé pour ce type d’expérience. */
export const HUB_SPACE_INACTIVE = {
  badge: 'Non configuré',
  inviterForVendreEvent:
    'Cette expérience est de type VENDRE (billetterie). L’espace INVITER n’est pas activé.',
  vendreForInviterEvent:
    'Cette expérience est de type INVITER (accès privés). L’espace VENDRE n’est pas activé.',
} as const;

/** Libellés distribution (page Distribuer). */
export const DISTRIBUTION_STATUS_LABEL: Record<string, string> = {
  created: 'Non envoyé',
  distributed: 'Envoyé',
  opened: 'Ouvert',
  claimed: 'Ajouté au wallet',
  scanned: 'Scanné',
  expired: 'Expiré',
  cancelled: 'Annulé',
};

/** Visibilité — indépendante du type Inviter / Vendre. */
export const STUDIO_VISIBILITY_OPTIONS = [
  {
    value: 'private' as const,
    label: 'Privé',
    description: 'Réservé aux personnes que vous invitez — pas de page publique',
  },
  {
    value: 'unlisted' as const,
    label: 'Non listé',
    description: 'Accessible uniquement via un lien que vous partagez',
  },
  {
    value: 'public' as const,
    label: 'Public',
    description: 'Page billetterie ouverte — visible dans la découverte INVORA',
  },
] as const;

export const STUDIO_VISIBILITY_HINT =
  'La visibilité ne change pas le type : Inviter reste Inviter, Vendre reste Vendre.';

export const STUDIO_AFTER_PUBLISH: Record<EventUniverse, string> = {
  inviter: 'Après publication : ajoutez vos invités, distribuez les accès, puis scannez à l’entrée.',
  vendre: 'Après publication : configurez vos billets, ouvrez les ventes, puis Diffusion pour promouvoir.',
};

export const DESIGN_ENGINE_COPY = {
  title: 'INVORA Design Engine',
  subtitle: 'Vous construisez l’expérience — INVORA prépare automatiquement vos supports.',
  footer: 'Contraste & lisibilité auto · pas de galerie à choisir',
} as const;

export const FINANCE_ENGINE_COPY = {
  rule: 'Aucun calcul financier dans React — RPC & Edge uniquement.',
  inviterTitle: 'Devis INVITER',
  inviterDesc: 'Prix unitaire par palier · total en temps réel · prochain palier.',
  vendreTitle: 'Avant publication',
  organizerDesc: 'Disponible, en attente, retiré — répartitions figées à la transaction.',
  partnerNote: 'Commissions partenaires prélevées sur la marge INVORA uniquement.',
  reportsDesc: 'Rapports organisateur, partenaire et INVORA — export CSV préparé.',
  immutable: 'Commissions figées — les anciennes opérations ne changent jamais.',
} as const;

export const LUXURY_DESIGN_COPY = {
  title: 'Luxury Design Engine',
  subtitle: 'Vous créez l’expérience — INVORA compose l’identité visuelle premium.',
  footer: 'Signature INVORA · jamais de template à choisir',
  noGallery: 'Pas de galerie · pas de Template 1/2/3 — composition automatique unique.',
  toneTitle: 'Affiner l’ambiance',
  toneHint: 'INVORA recalcule grille, photo et palette — sans changer de modèle.',
  diversityDesc: '10 mariages · 10 galas · 10 festivals · 10 conférences · 10 VIP.',
} as const;

export const DIFFUSION_PHASES = [
  {
    key: 'avant',
    label: 'Avant',
    description: 'Teasing, invitations, partenaires — préparer l’écho',
    status: 'preview' as const,
  },
  {
    key: 'pendant',
    label: 'Pendant',
    description: 'Live, stories, scans — l’expérience en direct',
    status: 'preview' as const,
  },
  {
    key: 'apres',
    label: 'Après',
    description: 'Remerciements, stats, relances — prolonger l’impact',
    status: 'preview' as const,
  },
] as const;

/** @deprecated Phase 12B — utiliser DIFFUSION_PHASES */
export const RAYONNER_PHASES = DIFFUSION_PHASES;

export const PUBLICATION_BLOCKER_LABELS: Record<string, string> = {
  title_required: 'Nom de l’expérience requis',
  universe_required: 'Choisissez Inviter ou Vendre (étape 2)',
  visibility_required: 'Choisissez INVITER ou VENDRE (étape 2)',
  starts_at_required_for_public:
    'Pour une visibilité Publique, saisissez une date reconnue (ex. 2026-12-24 ou 24 Dec 2026)',
};
