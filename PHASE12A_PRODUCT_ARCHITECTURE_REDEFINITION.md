# PHASE 12A — PRODUCT ARCHITECTURE REDEFINITION

**Date :** 2026-06-02  
**Type :** architecture produit, UX, navigation, modèle mental — **aucun code, aucune migration, aucun refactoring**  
**Sources :** audits forensique, métier, stratégique UX ; codebase actuel (lecture seule)  
**Statut :** proposition d’architecture cible officielle pour les phases d’implémentation ultérieures

---

## 0. Contexte et objectif

### Constat des audits

| Couche | Maturité | Problème principal |
|--------|----------|-------------------|
| Backend Supabase | Avancée | Moteurs VENDRE, PARTENAIRE, SCANNER, WALLET opérationnels |
| Frontend INVITER | Faible | Mock, non branché — **écart produit**, pas technique |
| Modèle mental | Obsolète | **Utilisateur → Rôle → Navigation** |
| Vision cible | Documentée | **Compte → Expérience → Espace → Action** |

### Objectif Phase 12A

Redéfinir **toute l’architecture produit** pour refléter la vision INVORA, **sans** :

- nouvelle fonctionnalité ;
- nouveau moteur ;
- nouvelle table ;
- nouveau RPC.

**Livrable = blueprint** pour Phase 12B+ (implémentation).

---

## 1. Vision cible

### 1.1 Positionnement

**INVORA n’est pas une plateforme de gestion d’événements.**  
C’est un **système d’expériences** : l’utilisateur **crée une expérience**, puis agit dans des **espaces fonctionnels** selon le contexte.

### 1.2 Principes non négociables

| # | Principe |
|---|----------|
| 1 | **Un compte INVORA** — une identité, plusieurs contextes |
| 2 | L’utilisateur **ne choisit plus qui il est** au démarrage ; il choisit **ce qu’il veut faire** |
| 3 | Chaque **expérience** expose **4 espaces** : INVITER · VENDRE · DIFFUSION · SCANNER |
| 4 | Le **Wallet** est **transversal** (ni rôle, ni espace) |
| 5 | Les **rôles** = **permissions** uniquement (DB + garde fine), pas navigation |
| 6 | Terme **RAYONNER** abandonné → **DIFFUSION** partout (produit ; backend documenté séparément) |

### 1.3 Ce qui change par rapport à aujourd’hui

| Aujourd’hui | Cible |
|-------------|-------|
| Welcome : 4 rôles | Connexion → **Tableau de bord compte** |
| Bottom nav par rôle | Bottom nav **fixe compte** + **espaces dans l’expérience** |
| `/scanner` global | `/experiences/:id/scanner` (+ raccourci contextuel) |
| `/partenaires` onglet orga | **DIFFUSION** → section Partenaires / Campagnes |
| `participant` = accès wallet | Wallet sans « rôle Invité » |
| « Mes événements » | **Mes expériences** |

---

## 2. Nouveau modèle mental utilisateur

### 2.1 Schéma mental officiel

```mermaid
flowchart TB
  subgraph compte [Compte INVORA]
    TD[Tableau de bord]
    ME[Mes expériences]
    CR[Créer une expérience]
    WL[Wallet transversal]
    PR[Paramètres]
    FN[Finance — si permission orga]
  end

  subgraph exp [Expérience X]
    HUB[Hub expérience]
    INV[ESPACE INVITER]
    VEN[ESPACE VENDRE]
    DIF[ESPACE DIFFUSION]
    SCN[ESPACE SCANNER]
  end

  TD --> ME
  ME --> HUB
  HUB --> INV
  HUB --> VEN
  HUB --> DIF
  HUB --> SCN
  INV --> WL
  VEN --> WL
  SCN --> WL
```

### 2.2 Questions utilisateur (cible)

| Avant (rôle) | Après (action) |
|--------------|----------------|
| « Je suis organisateur » | « Je gère **cette expérience** » |
| « Je suis invité » | « Je consulte **mon wallet** » ou « J’ouvre **mon lien** » |
| « Je suis partenaire » | « Je promeus **cette expérience** » (espace DIFFUSION) |
| « Je suis scanner » | « Je contrôle **les entrées de cette expérience** » |

### 2.3 Parcours d’entrée cible

1. **Lien reçu** (invite / billet) → page publique → QR → option « Ajouter au wallet » (compte optionnel).  
2. **Compte connecté** → tableau de bord : prochaines actions (**continuer expérience**, **ouvrir wallet**, **scanner assigné**).  
3. **Créer** → studio expérience → hub → choix d’espace (onglets).

### 2.4 Suppression du modèle « point d’entrée par rôle »

**À retirer comme navigation principale :**

- Cartes Welcome : Organisateur · Invité · Partenaire · Scanner  
- `invora.role` comme mode global  
- `NAV_BY_ROLE` / `ALLOWED_PATHS` par `LovableRole`  
- `AccueilPage` en 4 variantes selon rôle  
- Libellé Paramètres « Rôle actif »  
- Inscription avec choix de `primary_role` comme **identité produit** (peut rester en DB comme défaut technique, pas comme UX)

---

## 3. Architecture des espaces

Chaque **expérience** possède **4 espaces**. Ce ne sont **pas** des rôles utilisateur.

### 3.1 INVITER

| Dimension | Définition cible |
|-----------|------------------|
| **Mission** | Gérer les accès privés |
| **Fonctions** | Invités · Invitations · WhatsApp · Email · Distribution · Présence |
| **Interdit** | Vendre des billets aux invités ; confondre avec VENDRE |
| **Route cible** | `/experiences/:experienceId/inviter/*` (alias temporaire : `/evenements/:id/inviter`) |
| **Sous-écrans conservés** | Hub · Invités · Distribuer · Analytics · Tarifs (capacité orga) |

**Indépendance :** univers `inviter` au publish ; hub et routes **séparés** de VENDRE (déjà le cas) — **à préserver**.

### 3.2 VENDRE

| Dimension | Définition cible |
|-----------|------------------|
| **Mission** | Commercialiser des billets publics |
| **Fonctions** | Billetterie · Tarifs · Paiements · Revenus · QR · Acheteurs |
| **Route cible** | `/experiences/:experienceId/vendre/*` |
| **Sous-écrans conservés** | Hub · Billets · Publier · Analytics |
| **Pages publiques** | `/billetterie/:id`, `/ticket/:token` (hors layout expérience) |

**Note :** VENDRE est un **espace officiel** (pas un sous-module caché d’« Organiser »), au même niveau qu’INVITER.

### 3.3 DIFFUSION (ex-RAYONNER)

| Dimension | Définition cible |
|-----------|------------------|
| **Mission** | Faire connaître l’expérience |
| **Fonctions** | Réseaux sociaux · Partenaires · Influenceurs · Médias · Campagnes · **Avant / Pendant / Après** |
| **Ancien terme** | **RAYONNER** → **à migrer intégralement** (voir § 8) |
| **Route cible** | `/experiences/:experienceId/diffusion/*` |
| **Fusion produit** | `EventRayonnerPage` + `VendreRayonnerPage` + logique `PartnerRayonnerPage` → **un espace DIFFUSION** avec vues par phase et par acteur (orga / partenaire) |

**Partenaires :** les campagnes, liens, media kits et commissions **vivent sous DIFFUSION**, pas comme onglet principal du compte organisateur.

### 3.4 SCANNER

| Dimension | Définition cible |
|-----------|------------------|
| **Mission** | Contrôler les accès **de cette expérience** |
| **Fonctions** | Scan QR · Historique · Équipes · Points d’accès (gates) · Validation |
| **Nature** | **Espace opérationnel** lié à une expérience — pas identité globale |
| **Route cible** | `/experiences/:experienceId/scanner/*` |
| **Consomme** | Accès / billets issus du **Wallet** (vérité QR) |

**Raccourci compte :** si l’utilisateur a une session scanner active sur une expérience, le tableau de bord propose « Reprendre le scan » → deep link espace SCANNER.

### 3.5 Tableau synthèse espaces

| Espace | Lié à | Visible si (permission) |
|--------|-------|-------------------------|
| INVITER | Expérience `universe=inviter` ou hybride* | owner, organizer, staff |
| VENDRE | Expérience `universe=vendre` ou hybride* | owner, organizer, staff |
| DIFFUSION | Toute expérience publiée | owner, organizer, staff, partner (vue partenaire) |
| SCANNER | Expérience live / publiée | scanner, chef_scanner, supervisor, owner, organizer, staff |

\* *Décision produit Phase 12B : une expérience peut-elle activer INVITER **et** VENDRE ? Aujourd’hui : choix unique au studio — conserver jusqu’à décision contraire.*

### 3.6 Couche « Organiser » (hors des 4 espaces)

**Organiser** n’est **pas** le 5ᵉ espace : c’est la **capacité compte** de créer et piloter des expériences.

| Fonction « Organiser » | Emplacement cible |
|------------------------|-------------------|
| Liste expériences | Compte → Mes expériences |
| Créer / publier | Compte → Créer (studio) |
| Hub pilotage | `/experiences/:id` (résumé + accès 4 espaces) |
| Finance globale | Compte → Finance (permission orga) |
| Design identité | Espace transversal ou sous-hub **Aperçu** (lien vers studio design) |

---

## 4. Architecture du Wallet

### 4.1 Principes

| Règle | Détail |
|-------|--------|
| Wallet ≠ rôle | Supprimer le parcours « choisir Invité pour voir Mes accès » |
| Wallet ≠ espace | Pas d’onglet INVITER/VENDRE/DIFFUSION/SCANNER |
| Wallet = transversal | Toujours accessible depuis la nav compte (utilisateur connecté) |
| Flux | **INVITER → Accès → Wallet** · **VENDRE → Billet → Wallet** |
| Scanner | Lit les **tokens / QR** résolus via moteur scan (référence wallet / tickets / invitations DB) |

### 4.2 Navigation Wallet cible

| Route actuelle | Route cible (proposition) | Rôle |
|----------------|---------------------------|------|
| `/mes-acces` | `/wallet` (alias `/mes-acces` redirect) | Hub wallet |
| `/mes-acces/:accessId` | `/wallet/:accessId` | Détail pass |
| `/mes-acces/historique` | `/wallet/historique` | Historique |
| `/mes-acces/analytics` | `/wallet/analytics` | Stats personnelles |
| `/mes-acces/recherche` | `/wallet/recherche` | Recherche |

### 4.3 Incohérences actuelles (à corriger en 12B+)

| # | Incohérence | Impact vision |
|---|-------------|---------------|
| W1 | Wallet accessible via rôle `participant` + `RoleRouteGuard` | Wallet traité comme **espace Invité** |
| W2 | `access.service` fusionne invités **mock** INVITER | Wallet **pas** source de vérité |
| W3 | Claim invitation avec `demo-user` | Réconciliation vision brisée |
| W4 | Pas de wallet sur bottom nav **organisateur** | Orga qui achète un billet ailleurs ne voit pas le wallet |
| W5 | Trois libellés (Mes accès / Wallet / INVORA Pass) | Charge cognitive |
| W6 | Page publique billet OK ; invitation publique **non** | Chaîne INVITER → Wallet incomplète |
| W7 | Scanner global `/scanner` sans lien wallet / expérience | Scan décontextualisé |

### 4.4 Wallet dans la nav compte (cible)

**Bottom nav fixe (connecté) :**

1. Accueil (tableau de bord)  
2. Expériences  
3. **Wallet** (icône pass — toujours)  
4. Créer (FAB central)  
5. Paramètres  

*(Finance en entrée secondaire : hub accueil ou menu paramètres, si permission.)*

---

## 5. Architecture de navigation

### 5.1 Navigation cible — schéma complet

```mermaid
flowchart LR
  subgraph public [Public sans compte]
    INV_P["/invite/:token"]
    TKT_P["/ticket/:token"]
    BIL["/billetterie/:id"]
    CHK["/checkout/:id"]
    PTR["/p/:code/:eventId"]
  end

  subgraph app [App connectée — layout compte]
    ACC["/accueil — Dashboard"]
    EXP["/experiences — Liste"]
    WAL["/wallet"]
    CRE["/creer"]
    PAR["/parametres"]
    FIN["/finance"]
  end

  subgraph exp [Dans une expérience :id]
    HUB["/experiences/:id — Hub"]
    subgraph spaces [4 espaces — onglets ou barre]
      I["/inviter"]
      V["/vendre"]
      D["/diffusion"]
      S["/scanner"]
    end
    ANA["/analytics — transverse ou sous-hub"]
    DES["/design — identité"]
  end

  ACC --> EXP
  EXP --> HUB
  HUB --> I
  HUB --> V
  HUB --> D
  HUB --> S
  I --> WAL
  V --> WAL
  S --> WAL
```

### 5.2 Ce qui doit disparaître (navigation)

| Élément | Raison |
|---------|--------|
| **WelcomePage** choix de rôle | Remplacé par auth + dashboard |
| **`NAV_BY_ROLE`** | Nav unique compte |
| **`RoleRouteGuard`** basé sur `LovableRole` | Remplacé par garde **permission + contexte** |
| **Onglet Partenaires** (nav organisateur) | Intégré à DIFFUSION par expérience |
| **`/scanner` racine** comme home scanner | Remplacé par espace sous expérience |
| **`/parcours`** | Redondant avec hub + espaces |
| **`/u/:universe`** | Raccourci technique — remplacer par dashboard |
| **Double route `/auth`** | Nettoyage |
| **`/acces` alias** | Unifier vers `/wallet` |

### 5.3 Ce qui doit être fusionné

| Sources actuelles | Cible |
|-------------------|-------|
| `EventRayonnerPage` + `VendreRayonnerPage` | **`DiffusionHubPage`** (une entrée par expérience) |
| `PartnerRayonnerPage` | Section **DIFFUSION → Collaborations** (vue partenaire) |
| `EventMediasPage` | Sous-section **DIFFUSION → Médias** ou **Design → Assets** |
| Analytics éclatés (event, inviter, vendre, wallet, scanner, partner) | **Analytics expérience** + filtres par espace ; wallet garde analytics **personnel** |
| `AccueilPage` (4 variantes) | **`AccountDashboardPage`** unique |

### 5.4 Ce qui doit être déplacé

| Actuel | Cible |
|--------|-------|
| Scanner `/scanner/*` | `/experiences/:id/scanner/*` |
| Partenaires `/partenaires/*` (vue orga) | `/experiences/:id/diffusion/partenaires` |
| Partenaires (vue partenaire user) | `/collaborations` ou filtre sur expériences où `event_roles.partner` |
| Inviter / Vendre hubs | Inchangés sous `/experiences/:id/{espace}` |
| Finance | Reste **compte** (organisateur) |

### 5.5 Profondeur cible (simplification)

| Niveau | Max recommandé |
|--------|----------------|
| Compte → action | 2 clics (dashboard → expérience ou wallet) |
| Expérience → espace | 1 clic (onglet) |
| Espace → action | 1–2 clics |

**Objectif :** supprimer les **hubs de hubs** (hub inviter + hub vendre + hub partenaires global + hub scanner global).

---

## 6. Cartographie des écrans

Légende : **C** conserver · **F** fusionner · **D** déplacer · **S** supprimer · **R** renommer

### 6.1 Compte & auth

| Écran | Décision | Justification |
|-------|----------|---------------|
| `WelcomePage` | **S** → remplacé par auth/dashboard | Supprime rôles comme entrée |
| `AuthPage` | **C** | Toujours nécessaire |
| `AccueilPage` | **F** → `AccountDashboardPage` | Un seul accueil contextuel |
| `ParametresPage` | **C** **R** | Retirer « rôle actif » ; garder compte + préférences |
| `NotFoundPage` | **C** | — |
| `UniverseShortcutPage` | **S** ou **D** | Technique ; dashboard remplace |

### 6.2 Expériences (organiser)

| Écran | Décision | Justification |
|-------|----------|---------------|
| `EvenementsPage` | **C** **R** → Mes expériences | Vocabulaire vision |
| `CreerPage` | **C** | Studio création |
| `EventHubPage` | **C** **R** | Hub = portail vers 4 espaces (onglets) |
| `EventAnalyticsPage` | **C** **D** | Analytics transverse expérience |
| `DesignStudioPage` | **C** **D** | Lien depuis hub ou design |
| `DesignDiversityPage` | **S** | Démo hors produit |
| `ParcoursPage` | **S** | Redondant avec hub |
| `OrganizerFinancePage` | **C** | Finance compte |
| `FinanceReportsPage` | **C** | — |

### 6.3 Espace INVITER

| Écran | Décision | Justification |
|-------|----------|---------------|
| `InviterHubPage` | **C** | Entrée espace |
| `InviterGuestsPage` | **C** | Invités |
| `InviterDistributePage` | **C** | Distribution |
| `InviterAnalyticsPage` | **C** | Présence |
| `InviterPricingPage` | **C** | Capacité orga (pas vente invité) |
| `InvitePublicPage` | **C** | Parcours public ; hors espace |

### 6.4 Espace VENDRE

| Écran | Décision | Justification |
|-------|----------|---------------|
| `VendreHubPage` | **C** | Entrée espace |
| `VendreTicketsPage` | **C** | Billetterie |
| `VendrePublishPage` | **C** | Publication |
| `VendreAnalyticsPage` | **F** | Fusionner dans analytics expérience (filtre vendre) |
| `PublicTicketingPage` | **C** | Public |
| `TicketPurchasePage` | **C** | Public |
| `CheckoutPage` | **C** | Partagé inviter capacity + vendre |
| `PaymentStatusPage` | **C** | — |
| `TicketPublicPage` | **C** | Wallet entry public |

### 6.5 Espace DIFFUSION (ex-RAYONNER)

| Écran | Décision | Justification |
|-------|----------|---------------|
| `EventRayonnerPage` | **F** **R** → `DiffusionHubPage` | Une entrée / expérience |
| `VendreRayonnerPage` | **F** | Contenu promo → sous DIFFUSION |
| `PartnerRayonnerPage` | **F** **D** | Vue partenaire dans DIFFUSION |
| `EventMediasPage` | **F** **D** | Médias sous DIFFUSION |
| `PartenairesPage` | **D** | Liste campagnes → `/experiences/:id/diffusion/partenaires` |
| `PartnerCampaignPage` | **D** | Idem |
| `PartnerAnalyticsPage` | **D** | Sous DIFFUSION ou collaborations |
| `PartnerRedirectPage` | **C** | Lien public partenaire |

### 6.6 Espace SCANNER

| Écran | Décision | Justification |
|-------|----------|---------------|
| `ScannerPage` | **D** | Sous `/experiences/:id/scanner` |
| `ScannerHistoryPage` | **D** | — |
| `ScannerAnalyticsPage` | **D** | — |
| `ScannerSearchPage` | **D** | — |

### 6.7 Wallet (transversal)

| Écran | Décision | Justification |
|-------|----------|---------------|
| `AccesPage` | **C** **R** → Wallet hub | Nav compte |
| `AccessDetailPage` | **C** **D** | Sous `/wallet` |
| `WalletHistoryPage` | **C** | — |
| `WalletAnalyticsPage` | **C** | — |
| `WalletSearchPage` | **C** | — |

### 6.8 Partenaire — retrait nav globale orga

| Écran | Décision | Justification |
|-------|----------|---------------|
| `PartnerWalletPage` | **D** | Wallet **partenaire** = sous-compte finance ou `/collaborations/wallet` |
| `PartnerWithdrawalsPage` | **D** | — |

### 6.9 Synthèse quantitative

| Décision | Nombre approx. |
|----------|----------------|
| Conserver | 28 |
| Fusionner | 8 |
| Déplacer | 12 |
| Supprimer | 5 |
| Renommer | 10+ (copy + routes) |

---

## 7. Cartographie des rôles

### 7.1 Deux familles (cible)

| Famille | Usage | Exemples |
|---------|-------|----------|
| **Rôles compte** (`profiles.primary_role`, `admin`) | Permissions plateforme, support, défaut onboarding | `admin` |
| **Rôles expérience** (`event_roles`) | Permissions **par expérience** | `owner`, `organizer`, `staff`, `scanner`, `partner` |
| **Statut détenteur** (non rôle nav) | Possession wallet | `participant` → renommer conceptuellement **détenteur d’accès** |

### 7.2 Abandon comme navigation

| Rôle actuel UI | Devenir |
|----------------|---------|
| `organisateur` | Capacité : utilisateur avec `event_roles` owner/organizer/staff sur ≥1 expérience |
| `participant` | **Supprimé de Welcome** — accès wallet sans rôle |
| `partenaire` | Permission `partner` sur expérience → entrée DIFFUSION |
| `scanner` | Permission `scanner*` sur expérience → entrée SCANNER |

### 7.3 `primary_role` (stratégie)

| Option | Recommandation Phase 12B |
|--------|--------------------------|
| A — Supprimer colonne | **Non** (impact backend fort) |
| B — Garder pour analytics / défaut | **Oui** |
| C — Dériver automatiquement du dernier contexte | **Oui** à terme |

**Phase 12A :** `primary_role` **ne pilote plus la navigation** ; peut servir de hint onboarding uniquement.

---

## 8. Cartographie des permissions

### 8.1 Matrice cible (navigation — pas RLS)

| Route / espace | owner | organizer | staff | partner | scanner | participant (détenteur) |
|----------------|-------|-----------|-------|---------|---------|-------------------------|
| Dashboard compte | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Créer expérience | ✓ | ✓ | ○ | — | — | — |
| Hub expérience | ✓ | ✓ | ✓ | ○ | ○ | — |
| INVITER | ✓ | ✓ | ✓ | — | — | — |
| VENDRE | ✓ | ✓ | ✓ | — | — | — |
| DIFFUSION (orga) | ✓ | ✓ | ✓ | — | — | — |
| DIFFUSION (partenaire) | — | — | — | ✓ | — | — |
| SCANNER | ✓ | ✓ | ✓ | — | ✓ | — |
| Wallet | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Finance compte | ✓ | ✓ | ○ | — | — | — |

○ = lecture limitée selon politique staff.

### 8.2 Garde cible (remplace `RoleRouteGuard`)

```
canAccess(user, path):
  if path public → allow
  if path wallet → require auth
  if path experience/:id/:space → require event_permission(space)
  if path create → require canCreateExperience(user)
```

**Implémentation future :** hook `useExperiencePermissions(experienceId)` — **hors scope 12A**.

### 8.3 RLS backend

**Phase 12A :** aucune modification RLS. Les permissions existantes (`event_roles`, RLS) **supportent déjà** le modèle — le gap est **100 % frontend / UX**.

---

## 9. Inventaire migration RAYONNER → DIFFUSION

**Consigne Phase 12A :** lister précisément — **ne rien modifier**.

### 9.1 Routes à migrer

| Route actuelle | Route cible proposée |
|----------------|----------------------|
| `/evenements/:eventId/rayonner` | `/evenements/:eventId/diffusion` |
| `/evenements/:eventId/vendre/rayonner` | `/evenements/:eventId/diffusion` (section promo billetterie) |
| `/partenaires/rayonner/:eventId` | `/evenements/:eventId/diffusion/collaborations` ou `/collaborations/:eventId` |

### 9.2 Pages / fichiers

| Fichier actuel | Action future |
|----------------|---------------|
| `src/pages/lovable/EventRayonnerPage.tsx` | Renommer / fusionner → `DiffusionHubPage.tsx` |
| `src/pages/lovable/VendreRayonnerPage.tsx` | Fusionner dans Diffusion |
| `src/pages/lovable/PartnerRayonnerPage.tsx` | Déplacer sous Diffusion |

### 9.3 Composants

| Fichier | Références |
|---------|------------|
| `src/components/lovable/EventHubQuickActions.tsx` | Label `RAYONNER`, lien `lovableEventRayonner` |

### 9.4 Constantes (`src/lib/constants.ts`)

| Symbole actuel | Cible |
|----------------|-------|
| `lovableEventRayonner()` | `lovableEventDiffusion()` |
| `lovableEventVendreRayonner()` | `lovableEventDiffusionPromo()` ou supprimé |
| `lovablePartnerRayonner()` | `lovableEventDiffusionCollaboration()` |

### 9.5 Copy & labels

| Fichier | Symboles |
|---------|----------|
| `src/integration/lovable/product-copy.ts` | `RAYONNER_PHASES` → `DIFFUSION_PHASES` |
| `src/integration/lovable/use-role.ts` | `PILLAR_LABEL.rayonner` → `diffusion` |
| `src/features/engines/vendre.engine.ts` | texte « partenaires RAYONNER » |
| `src/features/engines/design-supports.engine.ts` | « Partenaires & RAYONNER » |
| `src/features/engines/media-kit.engine.ts` | commentaire RAYONNER |
| `src/features/engines/partner.engine.ts` | `getPartnerRayonnerPhases`, description « RAYONNER — bilan » |
| `src/features/engines/design.engine.ts` | `rayonnerPhases` → `diffusionPhases` |
| `src/features/engines/design-media-kit.engine.ts` | `rayonnerAssetsForPhase` → `diffusionAssetsForPhase` |
| `src/types/partner.ts` | `PartnerRayonnerPhase` → `PartnerDiffusionPhase` |
| `src/types/design.ts` | `rayonnerPhases` |

### 9.6 Pages — chaînes UI

| Fichier | Occurrences |
|---------|-------------|
| `EventRayonnerPage.tsx` | Titre « Rayonner », `RoleContextBar location="RAYONNER"` |
| `VendreRayonnerPage.tsx` | « RAYONNER · VENDRE », titre Rayonner |
| `PartnerRayonnerPage.tsx` | « RAYONNER · Partenaire », eyebrow RAYONNER |
| `VendreHubPage.tsx` | « RAYONNER · Promo » |

### 9.7 Backend (référence — hors scope modification 12A)

| Emplacement | Valeur |
|-------------|--------|
| `supabase/migrations/20250601000015_notifications_communication_engine.sql` | Enum / catégorie audience `'rayonner'` ; templates seed `rayonner` |

**Stratégie backend ultérieure (Phase 12C ou 13) :** alias enum `diffusion` + migration données `rayonner` → `diffusion` **sans nouveau RPC** (UPDATE catégories templates uniquement si autorisé).

### 9.8 Documentation (hors code runtime)

`PHASE0_LOVABLE_AUDIT.md`, `PHASE2_ORGANIZER_CORE.md`, `PHASE4_VENDRE_ENGINE.md`, `PHASE5_PARTNER_ENGINE.md`, `PHASE8_INVORA_DESIGN_ENGINE.md`, `PHASE11F_*.md`, `AUDIT_*.md` — remplacer terminologie lors des prochaines révisions doc.

---

## 10. Plan de migration (phases suggérées)

### Phase 12B — Navigation & modèle mental (frontend uniquement)

| Étape | Contenu | Dépendance |
|-------|---------|------------|
| 12B.1 | Nouveau `AccountDashboard` ; Welcome rôle supprimé | — |
| 12B.2 | `BottomNav` compte fixe + Wallet toujours visible | 12B.1 |
| 12B.3 | `ExperienceGuard` remplace `RoleRouteGuard` | 12B.2 |
| 12B.4 | Hub expérience : onglets 4 espaces | 12B.3 |
| 12B.5 | Scanner sous `/evenements/:id/scanner` + redirects | 12B.4 |
| 12B.6 | Partenaires → DIFFUSION ; fusion pages Rayonner | 12B.4 |
| 12B.7 | Renommage copy RAYONNER → DIFFUSION (UI) | 12B.6 |
| 12B.8 | Routes alias `/rayonner` → redirect `/diffusion` | 12B.7 |

### Phase 12C — Wallet transversal (frontend + branchement existant)

| Étape | Contenu |
|-------|---------|
| 12C.1 | `/wallet` ; suppression accès via rôle participant |
| 12C.2 | Retrait merge mock inviter dans `access.service` |
| 12C.3 | InvitePublic → RPC existants (pas nouveau RPC) |

### Phase 12D — Polish UX

| Étape | Contenu |
|-------|---------|
| 12D.1 | Vocabulaire expérience partout |
| 12D.2 | Analytics consolidés |
| 12D.3 | Suppression écrans S (Parcours, Diversity, UniverseShortcut) |

**Aucune étape 12B+ ne crée table/RPC/moteur** si respect strict du périmètre Phase 12.

---

## 11. Impacts frontend

| Zone | Impact | Effort estimé |
|------|--------|---------------|
| `WelcomePage`, `use-role.ts`, `navigation.ts` | **Élevé** — suppression modèle rôle | L |
| `LovableAppLayout`, `BottomNav`, `RoleRouteGuard` | **Élevé** | L |
| `AccueilPage` | **Moyen** — refonte dashboard | M |
| `routes.tsx`, `constants.ts` | **Moyen** — nouvelles routes + redirects | M |
| `EventHubPage`, `EventHubQuickActions` | **Moyen** — onglets espaces | M |
| Pages Rayonner (×3) | **Moyen** — fusion DIFFUSION | M |
| `PartenairesPage` + sous-pages | **Moyen** — déplacement | M |
| Scanner pages | **Moyen** — param `experienceId` | M |
| Wallet pages | **Faible** — renommage routes | S |
| `AuthPage` | **Faible** — retirer choix rôle inscription | S |
| `product-copy.ts` | **Moyen** — DIFFUSION + dashboard copy | M |
| Tests / stories | **Faible** | S |

**Fichiers cœur touchés (estimation ~25–35 fichiers).**

---

## 12. Impacts backend

**Phase 12A : zéro changement backend requis** pour le modèle mental.

| Élément | Impact futur | Obligatoire ? |
|---------|--------------|---------------|
| `event_roles` | Déjà aligné | Non |
| `wallet_access_unified` | Déjà aligné | Non |
| Enum notification `rayonner` | Renommage cosmetique | **Optionnel** Phase 13 |
| `profiles.primary_role` | Peut rester | Non |
| Nouveau RPC permission | **Interdit** Phase 12 | Non |

**Risque :** frontend appelle permissions via rôle UI au lieu de `event_roles` — **correction frontend uniquement** en 12B.

---

## 13. Risques

| Risque | Probabilité | Impact | Mitigation |
|--------|-------------|--------|------------|
| Régression navigation pour utilisateurs habitués aux rôles | Haute | Moyen | Redirects 12B.8 + message unique dashboard |
| Bookmarks `/rayonner` cassés | Haute | Faible | Redirects permanents |
| Partenaires perdent entrée nav | Moyenne | Moyen | « Collaborations » visible sur dashboard si `partner` |
| Scanner terrain sans `eventId` dans URL | Moyenne | Hauten | Session « expérience active » en store |
| Équipe confond DIFFUSION vs Partenaires | Moyenne | Moyen | Copy + IA visuelle espace |
| Tentation d’ajouter RPC permissions | Faible | Haute | Interdire — utiliser `event_roles` existant |
| Scope creep (nouvelles features DIFFUSION) | Haute | Haute | Phase 12B = **coquille** identique, renommée + regroupée |
| INVITER mock masqué par refonte nav | Moyenne | Critique | **12C obligatoire** avant communication externe |

---

## 14. Priorités P0 · P1 · P2

### P0 — Bloquant cohérence vision (architecture)

| ID | Action |
|----|--------|
| P0-1 | Adopter officiellement le modèle **Compte → Expérience → Espace → Action** |
| P0-2 | Supprimer **rôles comme navigation principale** (Welcome, NAV_BY_ROLE, RoleRouteGuard) |
| P0-3 | **4 espaces** sur chaque expérience (INVITER, VENDRE, DIFFUSION, SCANNER) |
| P0-4 | **Wallet transversal** dans nav compte (tous utilisateurs connectés) |
| P0-5 | **SCANNER** lié à `experienceId` |
| P0-6 | Migration terminologique **RAYONNER → DIFFUSION** (inventaire §9 exécuté en 12B) |
| P0-7 | **Partenaires** retirés de la nav organisateur → sous **DIFFUSION** |

### P1 — Important (cohérence UX)

| ID | Action |
|----|--------|
| P1-1 | Dashboard compte unique (remplace 4 accueils) |
| P1-2 | Hub expérience avec onglets espaces (réduit profondeur) |
| P1-3 | Fusion 3 pages Rayonner → 1 DIFFUSION |
| P1-4 | Permissions via `event_roles` (hook) |
| P1-5 | Renommer « événement » → « expérience » (UI) |
| P1-6 | Redirects routes legacy |
| P1-7 | Retirer `primary_role` de l’inscription comme choix d’identité |

### P2 — Amélioration

| ID | Action |
|----|--------|
| P2-1 | Fusion analytics |
| P2-2 | Supprimer Parcours, DesignDiversity, UniverseShortcut |
| P2-3 | Enum backend `rayonner` → `diffusion` |
| P2-4 | Session scanner « expérience active » mémorisée |
| P2-5 | Révision documentation PHASE*.md |

---

## 15. Réponse explicite aux questions Phase 12A

| Question audit | Réponse architecture 12A |
|----------------|--------------------------|
| Un compte, plusieurs contextes ? | **Oui — cible** ; **non — aujourd’hui** |
| 4 espaces bien définis ? | **Définis dans ce document** ; **à implémenter** |
| Wallet destination finale ? | **Oui en cible** ; nav + données à aligner |
| INVITER indépendant ? | **Oui en structure** ; branchement données = Phase 12C (sans nouveau RPC) |
| VENDRE séparé ? | **Oui** ; reste espace officiel |
| DIFFUSION remplace RAYONNER ? | **Oui** — inventaire §9 |
| SCANNER univers opérationnel ? | **Oui** — sous expérience |
| Rôles = permissions only ? | **Oui — stratégie §7–8** |

---

## 16. Annexe — Navigation actuelle vs cible (tableau)

| Zone | Nav actuelle | Nav cible |
|------|--------------|-----------|
| Entrée | Welcome 4 rôles | Auth → Dashboard |
| Bottom orga | Accueil · Événements · Créer · **Partenaires** · Paramètres | Accueil · **Expériences** · Wallet · Créer · Paramètres |
| Bottom invité | Accueil · Mes accès · Paramètres | *(supprimé — wallet dans nav commune)* |
| Bottom partenaire | Accueil · Promouvoir · Paramètres | Dashboard · Collaborations · Wallet · Paramètres |
| Bottom scanner | Accueil · Scanner · Paramètres | Dashboard · *(scan via expérience)* · Wallet · Paramètres |
| Dans expérience | Quick actions dispersées | **Onglets : INVITER · VENDRE · DIFFUSION · SCANNER** |

---

## 17. Conclusion Phase 12A

La Phase 12A fixe l’**architecture produit cible** sans toucher au code :

1. **Modèle mental** : Compte → Expérience → Espace → Action.  
2. **4 espaces** par expérience : INVITER, VENDRE, DIFFUSION (ex-RAYONNER), SCANNER.  
3. **Wallet** transversal, hors rôles et hors espaces.  
4. **Rôles** réservés aux **permissions**.  
5. **Navigation** simplifiée, partenaires absorbés par DIFFUSION, scanner contextualisé.  
6. **Inventaire complet** RAYONNER → DIFFUSION pour exécution Phase 12B.

**Prochaine étape recommandée :** Phase **12B** (implémentation navigation + dashboard + redirects) avant toute nouvelle feature DIFFUSION ou INVITER.

---

*Document d’architecture produit uniquement — aucune modification du dépôt effectuée pour Phase 12A.*
