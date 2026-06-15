# AUDIT MÉTIER & COHÉRENCE PRODUIT — INVORA V2

**Date :** 2026-06-02  
**Périmètre :** produit livré (parcours, copy, règles métier, comportement observable) — **pas un audit de code**  
**Méthode :** confrontation de la vision officielle INVORA avec l’application actuelle (UI, flux, terminologie, engines documentés, comportement déduit)  
**Contrainte :** aucune modification du dépôt dans le cadre de cet audit

**Documents de référence croisés (lecture seule) :** `product-copy.ts`, parcours Lovable, `PHASE9_BUSINESS_FINANCE_ENGINE.md`, audit forensique existant

---

## 1. Résumé exécutif

### Verdict en une phrase

**Le discours produit INVORA est aligné sur la vision ; le produit livré ressemble encore à une plateforme événementielle classique avec des « rôles » figés, un hub « Mes événements », et un pilier INVITER non réalisé métier.**

### Ce qui respecte la vision

- Séparation **conceptuelle** INVITER (privé) / VENDRE (public) dans le studio, le copy et les hubs.
- **Un compte** Supabase Auth + profil `primary_role`.
- **Wallet** présenté comme portefeuille (pas un cinquième rôle au Welcome).
- **VENDRE** : billetterie publique, paiement, commission côté serveur (grille documentée Phase 9).
- **PARTENAIRE** : campagnes, liens, wallet, retraits — parcours le plus cohérent avec la vision.
- **SCANNER** : validation d’accès, historique, offline — fonction opérationnelle.
- **Invité sans app** : intention explicite dans le copy ; **page billet publique** (`/ticket/:token`) proche du parcours cible.

### Ce qui s’en éloigne ou manque

- **Espaces ≠ rôles** : l’app impose un **rôle actif unique** (Welcome + `localStorage` + garde navigation), pas une navigation par **contexte d’événement**.
- **INVITER** : vision respectée en **texte**, **non respectée en produit** (invités fictifs, lien public mock, distribution non fiable).
- **RAYONNER** et **Design Engine** : surtout **promesse** ; peu de moteur métier « avant / pendant / après ».
- **Wallet** : pas la **seule** source de vérité (fusion mock + RPC).
- **Organisateur** voit l’onglet **Partenaires** — brouille organisateur vs espace partenaire.

### Note produit global

| Indicateur | Note |
|------------|------|
| **VISION INVORA RESPECTÉE** | **4 / 10** |
| **PRODUIT GLOBAL** | **41 / 100** |

| Pilier | Note /10 |
|--------|----------|
| INVITER | 3 |
| VENDRE | 6 |
| PARTENAIRE | 7 |
| SCANNER | 6 |
| WALLET | 4 |
| RAYONNER | 2 |
| DESIGN ENGINE | 4 |

---

## 2. Incohérences produit (vision ↔ livré)

| # | Vision | Produit actuel | Type |
|---|--------|----------------|------|
| P1 | Système d’**expériences**, pas gestion d’événements | Accueil orga : « Mes événements », journey « Créer · Configurer · Publier », hub « Centre de contrôle » | **Plateforme classique** |
| P2 | Espaces fonctionnels, **pas rôles figés** | Welcome : choix Organisateur / Invité / Partenaire / Scanner ; `RoleRouteGuard` bloque les autres URLs | **Rôle figé** |
| P3 | **Un compte**, plusieurs espaces selon les événements | `profiles.primary_role` + un seul rôle UI ; `event_roles` peu exploité côté navigation | **Mono-espace** |
| P4 | Invité **sans compte obligatoire** | `/mes-acces` exige auth ; claim wallet exige compte ; invite publique en mock | **Compte imposé** (wallet) |
| P5 | INVITER ≠ billetterie | Copy OK ; tarifs + checkout « Payer avant distribution » ressemble à un achat (risque confusion UX, pas vente invité) | **Ambiguïté UX** |
| P6 | Wallet = convergence | `access.store` + inviter mock injectés dans wallet | **Double vérité** |
| P7 | Rayonner = moteur transverse Avant/Pendant/Après | Pages « Bientôt » / badges preview ; partenaire : liste d’actions sans exécution | **Coquille** |
| P8 | Design Engine génère les supports | Identité + **previews CSS** ; pas de fichiers invitation/billet livrés à l’envoi | **Manuel / simulé** |
| P9 | Scanner = fonction **temporaire** | Scanner = **espace** au Welcome, équivalent permanent aux autres | **Modèle rôle** |
| P10 | Partenaire ≠ organisateur | Nav organisateur inclut **Partenaires** | **Chevauchement** |

---

## 3. Incohérences métier (règles INVORA)

| Domaine | Règle métier officielle | Constat produit |
|---------|-------------------------|-----------------|
| INVITER | Accès privés, pas de vente de billets aux invités | Pas de cycle invité réel ; paiement orga = achat de **capacité d’accès** (cohérent métier) mais **non relié** aux invités mock |
| VENDRE | Paiement obligatoire avant QR valide | Moteur + copy OK ; mock paiement par défaut affaiblit la garantie métier en démo |
| Partenaire | Commission sur marge INVORA uniquement | Aligné en doc/RPC ; UI partenaire avec **chiffres en dur** sur l’accueil |
| Scanner | Une validation = un passage | Aligné si RPC actif ; pas d’UI d’**attribution temporaire** par l’organisateur |
| Wallet | Réconciliation téléphone/email | RPC existe ; parcours invité public ne l’utilise pas avant compte |
| Finance | Grilles officielles serveur | Grilles Phase 9 en SQL ; UI peut afficher **fixtures** si RPC échoue |

---

## 4. Confusions de rôles

### 4.1 Quatre « espaces » traités comme quatre rôles

- **Welcome** : « Choisissez votre espace » mais stockage `invora.role` et garde `ALLOWED_PATHS` = **un seul espace à la fois**.
- **Paramètres** : libellé « Rôle actif » (pas « contexte » ou « espace courant »).
- **Auth** : inscription fixe `primary_role` ; après login, sync vers un seul `LovableRole`.

### 4.2 Invité vs Participant vs Wallet

- Enum technique : `participant` ; copy produit : **Invité** (`PILLAR_LABEL.invite`).
- Welcome : « Mes accès = portefeuille invité, **pas un rôle à choisir** » — mais pour ouvrir **Mes accès**, l’utilisateur doit choisir l’espace **Invité** (`participant`) dans la liste des 4 rôles.

**Contradiction produit :** le wallet n’est pas un rôle, mais l’accès au wallet passe par le rôle Invité.

### 4.3 Organisateur vs Partenaire

- Organisateur : onglet bottom nav **Partenaires** → même routes que l’espace partenaire.
- Un organisateur peut **promouvoir** sans être partenaire métier (liens campagnes) — mélange **gestion** et **distribution**.

### 4.4 Scanner permanent vs temporaire

- Vision : fonction sur un événement, révocable.
- Produit : espace Scanner au même niveau que Organisateur ; pas de parcours « on vous a désigné scanner pour l’événement X ».

### 4.5 Situations multi-espaces impossibles ou difficiles

| Personne réelle | Devrait | Produit |
|-----------------|---------|---------|
| Organisateur de l’événement A + invité à B | Voir hub orga + wallet B | Un seul rôle UI ; wallet inaccessible en mode organisateur |
| Partenaire + invité | Promouvoir + Mes accès | Changer d’espace via Welcome (friction) |
| Staff scanner + organisateur | Scanner gate + config | Scanner OU organisateur, pas les deux sans manip `localStorage` |
| Même compte, 2 événements (1 inviter, 1 vendre) | Hubs distincts par expérience | OK **si** organisateur ; inviter/vendre hubs séparés par `universe` |
| Admin plateforme | Console | Rôle DB sans produit |

---

## 5. Confusions INVITER / VENDRE

### 5.1 Ce que la vision impose

| INVITER | VENDRE |
|---------|--------|
| Accès privés nommés | Billets publics |
| Organisateur paie la **capacité** (grille paliers) | Acheteur paie le **billet** |
| Distribution WhatsApp / Email | Lien billetterie + achat |
| Pas de « vente » à l’invité | Commission INVORA + net orga |

### 5.2 Respect du principe dans le produit

| Critère | INVITER | VENDRE |
|---------|---------|--------|
| Choix univers au studio | Oui (`inviter` / `vendre`) | Oui |
| Hub dédié | Oui | Oui |
| `assertInviterUniverse` / `assertVendreUniverse` | Oui (engines) | Oui |
| Pages croisées interdites par redirect | Oui (ex. distribute → hub si mauvais univers) | Oui |
| Données réelles bout en bout | **Non** | **Partiel** |

### 5.3 Traces de logique billetterie dans INVITER

| Élément | Analyse |
|---------|----------|
| Page **Tarifs** + bouton **Payer avant distribution** | Métier **légitime** (achat de slots d’accès par l’organisateur), mais **lexique checkout** proche VENDRE → confusion utilisateur |
| Checkout partagé `/checkout/:id` avec query `universe=inviter` | Même shell UI que billet — risque perception « j’achète un billet » |
| Analytics / stats « revenus » sur accueil orga | Vocabulaire **billetterie** sur tableau de bord global |
| Hub inviter : étape « Scanner » dans `INVITER_FLOW` | Cohérent (contrôle entrée), pas une vente |

### 5.4 Traces de logique INVITER dans VENDRE

| Élément | Analyse |
|---------|----------|
| Types VIP / Corporate dans presets billets | OK (typologie billet, pas invitation privée) |
| Wallet regroupe invitations + billets | **Vision wallet** OK, mais données inviter **mock** polluent VENDRE |
| Partenaire : commissions **INVITER & VENDRE** (copy) | Cohérent vision écosystème |

### 5.5 Synthèse INVITER / VENDRE

- **Séparation architecturale** : respectée à ~70 % (routes, univers, engines, copy).
- **Séparation expérience réelle** : **~30 %** à cause d’INVITER non branché et wallet mixte.

---

## 6. Confusions Wallet

### 6.1 Vision

- Portefeuille unique : invitations privées + billets + historique + scans.
- Compte **optionnel** ; réconciliation ultérieure.

### 6.2 Produit

| Attendu | Réel |
|---------|------|
| Source de vérité unique | RPC `wallet_access_unified` **+** invités mock fusionnés |
| Sans compte : lien → QR → entrée | `/ticket/:token` OK ; `/invite/:token` **mock** ; `/mes-acces` **auth obligatoire** |
| Réclamation | Billet : RPC si connecté ; invitation : `demo-user` |
| Historique / analytics / recherche | Pages existent, dépendent auth + données réelles |
| Apple / Google Wallet | Copy « préparé » ; pas de parcours bout en bout garanti |

### 6.3 Confusions terminologiques

- « Mes accès » vs « Wallet » vs « INVORA Pass » — trois libellés pour le même objet.
- Onglets wallet (`today`, `upcoming`, …) : logique métier claire, mais contenu peut mélanger **faux** invités.

---

## 7. Confusions Partenaire

### 7.1 Vision : avant / pendant / après

| Phase | Attendu |
|-------|---------|
| Avant | Partager, teasing, media kit |
| Pendant | Promouvoir, convertir live |
| Après | Bilan, résultats, relances |

### 7.2 Produit

| Fonction | État |
|----------|------|
| Campagnes + liens traçables | **Fonctionnel** (RPC) |
| Media kit (Rayonner partenaire) | **Partiel** (page + RPC) |
| Publications planifiées | **Non** (actions en badges, pas de calendrier éditorial) |
| Conversion / commission | **Backend** OK ; UI analytics partielle |
| Retraits | **Fonctionnel** |
| Accueil partenaire | **Chiffres hardcodés** (840,50€, campagne Showcase) — **démo**, pas vision fiable |

### 7.3 Confusions

- Organisateur accède à `/partenaires` comme onglet principal → « je suis partenaire de mon propre événement ? »
- FAQ dit wallet unique INVITER & VENDRE — vrai en modèle, **pas vérifiable** si INVITER mock.

---

## 8. Confusions Scanner

| Vision | Produit |
|--------|---------|
| Fonction temporaire, assignée | Espace permanent au Welcome |
| Multi-scanners, gates, équipes | RPC `scanner_team_members` ; **pas d’UI** orga pour assigner / révoquer |
| Chef scanner / agent | Copy + enum DB ; pas de gestion produit |
| Synchronisation offline | Présent (file + sync) — **aligné** |

**Incohérence majeure :** le scanner métier est **opérationnel à l’entrée**, mais le **modèle d’attribution** (qui scanne, pour quel événement, jusqu’à quand) n’est pas visible dans le parcours organisateur.

---

## 9. Confusions Rayonner

### 9.1 Vision

Moteur transverse **Avant · Pendant · Après** l’événement (teasing, live, remerciements, stats, relances).

### 9.2 Produit

| Surface | Contenu |
|---------|---------|
| `EventRayonnerPage` | 3 cartes ; statut **« Bientôt »** (`RAYONNER_PHASES.status: preview`) |
| `VendreRayonnerPage` | Similaire (UI) |
| `PartnerRayonnerPage` | Phases **après** + tags d’actions (non exécutables) |
| `product-copy` | Descriptions correctes, **pas de moteur** |

**Verdict :** RAYONNER est aujourd’hui un **écran de positionnement**, pas un moteur métier complet.

---

## 10. Confusions Design Engine

### 10.1 Vision

INVORA **génère** automatiquement : invitation, billet, QR card, stories, publication, affiche, résultat événement.

### 10.2 Produit

| Support | Automatique | Manuel / absent |
|---------|-------------|-----------------|
| Identité visuelle (palette, typo, fingerprint) | Oui (engine + store + RPC `upsert_event_design_identity`) | — |
| Liste assets (invitation, ticket, stories, affiche, wallet pass, media kit) | **Métadonnées + preview CSS** (`design-supports.engine`) | **Pas de PNG/PDF export** branché à Email/WhatsApp |
| QR réel sur invitation | Non sur `/invite` (grille décorative) | Oui sur `/ticket` (`TicketQrDisplay`) |
| Story / Publication prêtes à poster | Labels « ready » dans engine VENDRE | Pas d’envoi depuis Rayonner |
| Résultat événement (post-event) | Non | Rayonner « après » vide |
| Luxury / Diversity | Page démo `/design/diversity` | Hors parcours orga standard |

**Verdict :** Design Engine = **moteur d’identité + catalogue de formats**, pas encore **chaîne de production** des supports distribués.

---

## 11. Audit des espaces (détail)

### 11.1 Organisateur

| Dimension | Détail |
|-----------|--------|
| **Objectif réel** | Créer expérience, choisir INVITER/VENDRE, publier, piloter |
| **Pages** | Accueil, Mes événements, Créer, hub événement, finance, parcours, (partenaires) |
| **Parcours** | Créer → studio 5 étapes → publier → hub — **cohérent « expérience »** sauf vocabulaire « événement » |
| **Données** | Supabase pour événements ; INVITER en mock |
| **Actions** | Publish, archive, analytics partiel, design preview |
| **Confusions** | Partenaires dans nav ; revenus € ; journey plateforme SaaS |

### 11.2 Invité

| Dimension | Détail |
|-----------|--------|
| **Objectif réel** | Recevoir accès, entrer sans friction |
| **Pages** | Accueil invité, Mes accès (+ sous-pages), `/invite`, `/ticket` publics |
| **Parcours sans app** | **Billet** : web + QR + WA share — **oui** ; **Invitation** : page existe mais **données fictives** |
| **Compte imposé** | Wallet hub, claim billet wallet, réconciliation |
| **Redondances** | Choisir rôle Invité alors que copy dit que ce n’est pas un rôle |

### 11.3 Partenaire

| Dimension | Détail |
|-----------|--------|
| **Objectif réel** | Distribuer audience, gagner, retirer |
| **Pages** | Accueil, campagnes, wallet, retraits, analytics, rayonner |
| **Parcours** | Lien `/p/:code/:eventId` → attribution — **aligné** |
| **Manques** | Publications avant/pendant/après ; chiffres accueil non réels |

### 11.4 Scanner

| Dimension | Détail |
|-----------|--------|
| **Objectif réel** | Valider entrées rapidement |
| **Pages** | Scanner, historique, analytics, recherche |
| **Parcours** | Scan → résultat → historique — **aligné** |
| **Incohérences** | Rôle permanent ; pas d’onboarding « vous scannez l’événement X » |

---

## 12. Audit logique de rôles (synthèse)

| Type | Où | Utilisation produit |
|------|-----|---------------------|
| **Rôle système** | `profiles.primary_role` | Définit espace par défaut après login |
| **Rôle événement** | `event_roles` | Contrôle accès hub (forbidden) ; **pas** navigation multi-espace |
| **Rôle profil** | Auth signup | Choix à l’inscription |
| **Rôle temporaire** | `scanner_team_members`, session scanner | **Backend oui**, **produit non** |

---

## 13. Audit INVITER (checklist vision)

| Étape vision | Respect vision ? | Commentaire produit |
|--------------|------------------|---------------------|
| Création accès (types) | Partiel | UI mock ; types en store local |
| Invités | Non | Liste fictive, pas persistée |
| Distribution WhatsApp / Email | Partiel | UI + preview texte ; enqueue RPC **si UUID** ; sinon mock only |
| Réclamation | Non | `demo-user` ; pas RPC token |
| Wallet | Non | Fusion mock |
| Utilisation accès (scan) | Oui côté scanner | Indépendant d’INVITER data |
| Historique invité | Partiel | Wallet RPC si données réelles |
| **Aucune vente billet invité** | Oui | Pas de prix invité ; orga paie capacité |

---

## 14. Audit VENDRE (checklist vision)

| Étape vision | Respect vision ? | Commentaire produit |
|--------------|------------------|---------------------|
| Création billets | Partiel / Oui | RPC types ; publish partiel |
| Achat | Oui | Page achat + checkout |
| Paiement | Partiel | Moteur oui ; mock env fragilise démo |
| Distribution | Partiel | Ticket public WA/email ; download bouton faible |
| Wallet | Partiel | RPC + claim auth |
| Scanner | Oui | Lié payment_status |
| Historique | Oui | Pages wallet / analytics |

---

## 15. Audit invité sans compte

### Parcours cible vision

```
WhatsApp/Email → page web → QR/téléchargement → entrée (sans installer l’app)
```

### Parcours réels

| Canal | Page | Compte requis ? | Données réelles ? |
|-------|------|-----------------|-------------------|
| Lien billet | `/ticket/:token` | Non pour **voir** QR ; oui pour **wallet** | Oui (RPC) |
| Lien invitation | `/invite/:token` | Non pour **voir** ; claim → wallet ou demo | **Non (mock)** |
| Mes accès | `/mes-acces` | **Oui** | RPC si auth |
| App install | PWA non auditée | — | — |

### Où un compte INVORA est imposé

1. Navigation **Mes accès** (rôle participant + auth).  
2. **Claim** billet vers wallet.  
3. **Réconciliation** téléphone/email (bouton wallet).  
4. **Accueil invité** oriente vers wallet (pas vers dernier lien reçu).  
5. Organisateur / partenaire / scanner : auth sur accueil orga.

**Écart vision :** l’invité **peut** entrer via billet public ; l’invité **INVITER** n’a pas de parcours public fiable ; le wallet **suppose** un compte pour l’expérience « utilisateur INVORA ».

---

## 16. Audit financier métier

### Grilles officielles (Phase 9 — source attendue)

**INVITER** — prix unitaire par rang d’accès (950 → 300 FCFA) : implémenté en RPC `calculate_inviter_pricing_quote`.

**VENDRE** — commission par tranche de prix billet : RPC `calculate_vendre_pricing_quote` / `calculate_invora_commission`.

**Partenaire** — commissions sur marge INVORA : RPC Phase 5.

### Écarts produit vs grille

| Risque | Cause |
|--------|-------|
| Devis INVITER faux en UI | `finance.service` → fixture si RPC fail |
| Paiement inviter non bloquant distribution | Invités mock ; distribute sans capacité payée réelle |
| Solde organisateur fictif | Fallback `MOCK_ORGANIZER_BALANCE` |
| Accueil partenaire | Montants **hardcodés**, pas RPC |
| Revenus en **€** sur accueil orga | Unité métier officielle **FCFA** (XOF) — **incohérence de présentation** |

### Net organisateur / commissions

- **VENDRE** : logique serveur alignée vision (commission figée à la transaction).  
- **INVITER** : l’organisateur paie INVORA pour des **slots** ; pas de commission sur « vente invité » (correct).  
- **Partenaire** : modèle cohérent ; UI peut mentir si données demo.

---

## 17. Audit expérience utilisateur (bout en bout)

### Organisateur

| Étape | Friction |
|-------|----------|
| Choisir espace orga | OK |
| Créer expérience | 5 étapes — **complexité élevée** mais guidée |
| INVITER invités | **Bloqué métier** (mock) — frustration majeure |
| Payer capacité inviter | Checkout existe — **déconnecté** des invités mock |
| Vendre | Plus fluide |
| Partenaires (onglet) | Confusion identité |
| Analytics | Par événement ; « global » trompeur |

### Invité

| Étape | Friction |
|-------|----------|
| Doit choisir « Invité » au Welcome | Contredit « pas un rôle » |
| Invitation reçue | Lien OK si distribué ; **contenu pas fiable** |
| Sans compte | OK billet ; KO invitation + wallet |
| Terminologie | Participant vs Invité |

### Partenaire

| Étape | Friction |
|-------|----------|
| Accueil fake stats | Perte confiance |
| Campagnes réelles | Bon |
| Rayonner | Promesses sans action |

### Scanner

| Étape | Friction |
|-------|----------|
| Choisir espace scanner | Pas « invitation » par orga |
| Scan | Fluide |
| Équipe / gates | Configuration invisible |

### Actions cachées / inutiles

- QR « Télécharger » souvent non fonctionnel (invite + audits UI).  
- Double navigation Welcome ↔ Paramètres ↔ Auth.  
- Parcours sans `?event=` vide.  
- Design diversity hors flux principal.

---

## 18. Audit cohérence produit — question centrale

### Le produit ressemble-t-il à la vision INVORA ?

**Partiellement, par le discours et la structure des univers — pas par l’exécution métier complète.**

| Critère vision | Score ressenti |
|----------------|----------------|
| « Système d’expériences » | 5/10 — studio + univers, mais hub « événements » domine |
| « Espaces, pas rôles figés » | 2/10 — 4 rôles + garde stricte |
| « Un compte, plusieurs contextes » | 3/10 — un rôle UI dominant |
| « INVITER privé » | 2/10 — copy oui, produit non |
| « VENDRE public » | 6/10 — le plus proche |
| « Invité sans app » | 4/10 — billet oui, invitation non |
| « Wallet convergence » | 4/10 — concept oui, vérité non |
| « Rayonner transverse » | 2/10 — placeholder |
| « Design auto » | 4/10 — identité oui, livrables non |

### Ressemble-t-il à une plateforme événementielle classique ?

**Oui, sur la coque :**

- Liste d’événements, création, publication, finance, analytics, checkout.  
- Navigation type **SaaS événementiel** (bottom nav, hubs, stats).

**Non, sur la différenciation affichée :**

- INVITER / VENDRE / Partenaire / Design / Rayonner sont **nommés et expliqués** — rare sur une plateforme classique.  
- La **séparation univers** au publish est un vrai choix produit INVORA.

**Conclusion :** INVORA V2 est une **plateforme événementielle en progression** avec **branding et copy vision**, mais **sans le cœur INVITER ni le moteur Rayonner** qui distinguent la vision d’Eventbrite-like tools.

---

## 19. Audit production métier (notes détaillées)

| Pilier | Note | Justification courte |
|--------|------|----------------------|
| **INVITER** | **3/10** | Vision claire en copy ; parcours invité/distribution non réel |
| **VENDRE** | **6/10** | Billetterie + paiement + ticket public alignés ; mock paiement & publish partiel |
| **PARTENAIRE** | **7/10** | Meilleur alignement ; UI demo sur accueil |
| **SCANNER** | **6/10** | Validation OK ; modèle temporaire non respecté |
| **WALLET** | **4/10** | Bonne intention ; auth obligatoire hub ; données mixtes |
| **RAYONNER** | **2/10** | Écrans « Bientôt » |
| **DESIGN ENGINE** | **4/10** | Identité auto ; pas de pipeline supports |
| **VISION RESPECTÉE** | **4/10** | Écart discours / réalité sur rôles et INVITER |
| **PRODUIT GLOBAL** | **41/100** | Moyenne pondérée vision + piliers critiques |

---

## 20. Priorisation métier

### P0 — Contraire à la vision INVORA

| ID | Item |
|----|------|
| M-P0-1 | **INVITER non réel** : invités, distribution, invitation publique — le pilier différenciant est absent |
| M-P0-2 | **Espaces traités comme rôles exclusifs** — empêche « un compte, plusieurs espaces selon les événements » |
| M-P0-3 | **Wallet non source de vérité** — mock inviter dans portefeuille |
| M-P0-4 | **Parcours invité INVITER sans compte** non fiable (mock + claim demo) |
| M-P0-5 | **RAYONNER absent comme moteur** Avant/Pendant/Après |
| M-P0-6 | **Scanner comme rôle permanent** vs fonction temporaire assignée |

### P1 — Important

| ID | Item |
|----|------|
| M-P1-1 | Séparer navigation **organisateur** vs **espace partenaire** (retirer onglet partenaire du nav orga ou le renommer « Programme partenaires ») |
| M-P1-2 | Wallet accessible **sans choisir rôle Invité** (lien profond depuis lien reçu) |
| M-P1-3 | Design Engine → **export réel** des supports liés à distribution |
| M-P1-4 | Harmoniser **FCFA** partout (fin accueil €) |
| M-P1-5 | UI attribution scanner (équipe, gates, révocation) pour l’organisateur |
| M-P1-6 | Partenaire : accueil branché sur RPC (supprimer chiffres demo) |
| M-P1-7 | Clarifier checkout INVITER (« achat de capacité d’accès », pas billet invité) |

### P2 — Amélioration

| ID | Item |
|----|------|
| M-P2-1 | Vocabulaire « événement » → « expérience » partout |
| M-P2-2 | Analytics organisateur multi-expériences |
| M-P2-3 | Publications partenaire planifiées (calendrier) |
| M-P2-4 | Apple/Google Wallet passes bout en bout |
| M-P2-5 | Parcours sans étape Welcome si déjà authentifié (déduction espace) |
| M-P2-6 | Admin / supervision INVORA |

---

## 21. Tableaux de synthèse livrables

### 21.1 Ce qui respecte la vision

- Copy officiel (`product-copy.ts`) : INVITER ≠ VENDRE, wallet pas un rôle, finance serveur.  
- Studio : choix univers à la création.  
- VENDRE public + commission modèle.  
- Partenaire distribution + commission + retrait.  
- Scanner validation + audit.  
- Ticket public sans installation app (consultation + partage).

### 21.2 Ce qui manque

- INVITER bout en bout réel.  
- Multi-espace simultané par compte.  
- Rayonner moteur temporel.  
- Design → fichiers distribuables automatiques.  
- Gestion scanner temporaire côté orga.  
- Invité invitation publique RPC.  
- Publications partenaire avant/pendant/après.

### 21.3 Ce qui est contradictoire

- « Espaces » vs 4 rôles + garde.  
- « Wallet pas un rôle » vs accès wallet via rôle Invité.  
- « Invité sans compte » vs Mes accès auth.  
- « Système d’expériences » vs « Mes événements » + métriques SaaS.  
- Organisateur nav Partenaires.  
- Scanner permanent vs temporaire.

---

## 22. Conclusion

INVORA V2 **connaît sa vision** — elle est écrite dans le produit (copy, flows, séparation univers). Ce n’est **pas encore** la vision **vécue** par l’utilisateur : le pilier **INVITER**, le modèle **espaces multiples**, **Rayonner** et la **production automatique des supports** restent largement **annoncés** plutôt que **livrés**.

Tant que INVITER reste une démo locale, le produit perçu reste une **billetterie + contrôle d’accès + programme partenaires** — c’est-à-dire une **plateforme événementielle avancée**, pas encore le **système d’expériences** décrit par la vision officielle.

---

*Fin du rapport métier INVORA V2 — aucune modification du code.*
