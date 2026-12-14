export type LegalDocId = 'privacy' | 'terms';

export type LegalSection = {
  heading: string;
  body: string;
};

export type LegalDocument = {
  id: LegalDocId;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
};

export const LEGAL_UPDATED = '8 décembre 2026';

/** Identité légale de l’éditeur — entreprise individuelle, avis NINEA. */
export const LEGAL_PUBLISHER =
  'L’éditeur de l’application INVORA est l’entreprise individuelle NDIAYE MAMADOU, gérant Mamadou Ndiaye, NINEA 011136357, RCCM SN DKR 2024 A 13065, Yoff, Quartier Ouest Foire, villa n° 29, Dakar, Sénégal, téléphone +221 77 722 37 55.';

export const PRIVACY_DOCUMENT: LegalDocument = {
  id: 'privacy',
  title: 'Politique de confidentialité',
  updated: LEGAL_UPDATED,
  intro:
    'INVORA est une application d’événements et d’accès (invitations, Pass QR, établissements). Cette page décrit les données réellement utilisées.',
  sections: [
    {
      heading: 'Qui traite vos données',
      body: `${LEGAL_PUBLISHER} Les données sont hébergées sur Supabase. Le paiement, quand il a lieu, passe par Bictorys — actuellement en mode test.`,
    },
    {
      heading: 'Ce que nous collectons',
      body: 'Compte : e-mail, mot de passe (stocké par Supabase Auth), nom si vous le renseignez. Événements : titre, dates, lieu, invités (nom, téléphone WhatsApp). Accès : codes, scans QR, Pass dans l’app ou via la page de récupération. Lieux professionnels : dossier d’établissement si vous en créez un. Paiement test : références de transaction Bictorys, pas de numéro de carte dans INVORA.',
    },
    {
      heading: 'À quoi ça sert',
      body: 'Créer et gérer vos événements, envoyer et réclamer un accès, afficher le QR à l’entrée, publier un lieu approuvé dans Explorer, recharger des crédits ou acheter un billet (Bictorys test).',
    },
    {
      heading: 'Ce que nous ne faisons pas',
      body: 'Nous ne vendons pas vos données. Nous n’ajoutons pas vos Pass à Apple Wallet ni Google Wallet. L’espace partenaire n’est pas ouvert au public.',
    },
    {
      heading: 'Partage',
      body: 'Supabase (hébergement et authentification). Bictorys (paiement en test). Meta WhatsApp Cloud API quand l’organisateur envoie depuis INVORA (numéro, lien d’invitation, code secret). L’organisateur voit les invités de son événement. Un scan est enregistré pour le contrôle d’accès.',
    },
    {
      heading: 'Vos droits',
      body: 'Vous pouvez consulter et modifier votre identité dans Profil. Vous pouvez supprimer votre compte depuis Profil → Sécurité. Cela anonymise votre profil et ferme la session.',
    },
    {
      heading: 'Conservation',
      body: 'Tant que le compte existe. Après suppression, le profil est anonymisé. Les scans et invitations déjà émis peuvent rester pour l’historique de l’événement, sans vos coordonnées personnelles.',
    },
    {
      heading: 'Cookies et traceurs',
      body: 'L’application mobile n’affiche pas de bandeau cookies. Sur le web, seuls les cookies nécessaires à la session et à la sécurité sont utilisés. Aucun cookie publicitaire n’est chargé. Un outil d’analyse n’est activé que s’il est configuré, et seulement après consentement lorsqu’il n’est pas strictement nécessaire.',
    },
    {
      heading: 'Contact',
      body: 'Pour exercer vos droits ou signaler un problème : Profil → Support dans l’application INVORA.',
    },
  ],
};

export const TERMS_DOCUMENT: LegalDocument = {
  id: 'terms',
  title: 'Accord utilisateur',
  updated: LEGAL_UPDATED,
  intro:
    'En créant un compte INVORA, vous acceptez ces règles. Elles décrivent le service tel qu’il existe aujourd’hui, pas un produit promis.',
  sections: [
    {
      heading: 'Éditeur',
      body: LEGAL_PUBLISHER,
    },
    {
      heading: 'Le service',
      body: 'INVORA permet de créer des événements privés (Mother Cards), d’inviter des personnes, de récupérer un Pass (dans l’app ou sur la page HTTPS), et de scanner un QR à l’entrée. Les établissements publics n’apparaissent dans Explorer que s’ils sont approuvés et publiés.',
    },
    {
      heading: 'Votre compte',
      body: 'Vous êtes responsable de vos identifiants. Un compte n’est pas administrateur par défaut. Vous pouvez supprimer votre compte depuis Profil → Sécurité.',
    },
    {
      heading: 'Invitations',
      body: 'Le lien partagé est une page HTTPS publique (chemin /i/…, configurée dans l’app). L’organisateur peut l’envoyer depuis son WhatsApp, ou demander à INVORA de l’envoyer via WhatsApp Business (numéro d’entreprise INVORA). L’invité récupère sa carte avec le code secret et le numéro WhatsApp enregistré. La première récupération lie la carte à cet appareil.',
    },
    {
      heading: 'Paiement',
      body: 'Bictorys est en mode test. Le montant débité est le prix affiché. Ce n’est pas un encaissement commercial définitif tant que Bictorys n’a pas validé la billetterie. Les crédits ou billets de test sont ajoutés après confirmation du prestataire.',
    },
    {
      heading: 'Contenu',
      body: 'Vous restez responsable des événements, invitations et visuels que vous publiez. Les invitations privées n’apparaissent pas dans Explorer.',
    },
    {
      heading: 'Disponibilité',
      body: 'Le service peut être interrompu pour maintenance. Les notifications push et le suivi des plantages ne sont actifs que si le projet store (EAS) et Sentry sont configurés — ce n’est pas le cas par défaut.',
    },
  ],
};

export function legalDocument(id: LegalDocId): LegalDocument {
  return id === 'terms' ? TERMS_DOCUMENT : PRIVACY_DOCUMENT;
}
