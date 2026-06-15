# AUDIT PRODUIT & UX STRATÉGIQUE — INVORA SYSTEM

**Date :** 2026-06-02  
**Type :** audit stratégique produit et expérience utilisateur — **aucun code, aucune modification**  
**Question centrale :** le produit construit est-il **cohérent** avec la vision INVORA (système d’expériences), indépendamment du fait que le code « fonctionne » ?

---

## Synthèse exécutive

| Question | Réponse courte |
|----------|----------------|
| **Le produit respecte-t-il « un compte, plusieurs espaces » ?** | **Non** — il fonctionne encore comme **un utilisateur = un rôle actif** |
| **Les 4 espaces vision sont-ils définis ?** | **Partiellement en copy** ; **non en navigation** |
| **Wallet = destination finale ?** | **En intention oui** ; **en produit non** (secondaire, auth, données mixtes) |
| **INVITER indépendant ?** | **En discours oui** ; **en réalité non** (mock, non branché) |
| **VENDRE séparé ?** | **~70 %** (univers + hubs) ; mélanges wallet / checkout |
| **RAYONNER = moteur ?** | **Non** — écrans « Bientôt », pas réduit au partenaire mais **pas de moteur** |
| **SCANNER = univers ?** | **Plutôt outil opérationnel** présenté comme **rôle Welcome** |
| **A ou B ?** | **Aujourd’hui : A (plateforme événementielle)** avec **habillage vision B** |
| **Respect vision INVORA** | **4 / 10** |

---

## Réponses aux 14 questions stratégiques

### Question n°1 — Un compte, plusieurs espaces, ou un utilisateur = un rôle ?

**Verdict : le produit fonctionne encore comme un utilisateur = un rôle.**

| Mécanisme produit | Effet |
|-------------------|--------|
| **Welcome** : choix parmi Organisateur · Invité · Partenaire · Scanner | Quatre identités **exclusives**, pas un menu de contextes |
| **`invora.role` + `primary_role`** | Un seul mode actif après login |
| **`RoleRouteGuard`** | Impossible d’être sur `/scanner` et `/evenements` sans changer d’« espace » |
| **`event_roles` (DB)** | Existe pour les droits par événement ; **invisible** dans la navigation grand public |

**Cas vision non couverts :**

- Organiser l’expérience A **et** être invité à B **sans** repasser par Welcome.
- Acheter un billet (parcours public) **et** retrouver tout dans le wallet **sans** choisir le rôle Invité.
- Scanner l’événement C **le soir même** tout en restant organisateur le jour.

**Ce qui va dans le bon sens :**

- Un **seul compte** Auth pour tous les parcours.
- Routes publiques (`/ticket`, `/invite`, `/billetterie`) hors garde de rôle.
- Copy Welcome : « Mes accès = portefeuille, pas un rôle à choisir ici » — **intention correcte**, **non tenue** pour l’accès au wallet.

---

### Question n°2 — Les espaces ORGANISER · INVITER · RAYONNER · SCANNER sont-ils correctement définis ?

**Verdict : confusion persistante entre rôle, espace, permission et fonction métier.**

| Concept vision | Implémentation produit | Écart |
|--------------|------------------------|-------|
| **ORGANISER** (espace) | Rôle **Organisateur** + nav Créer / Mes événements / Finance | Nom **événement** > **expérience** ; VENDRE n’est pas un espace top-level mais un **univers** sous l’expérience |
| **INVITER** (espace) | Hub `/evenements/:id/inviter` + rôle non dédié | INVITER = **sous-arbre** d’une expérience, pas espace global ; **données mock** |
| **RAYONNER** (espace) | Pages `.../rayonner` + partenaire `.../rayonner` | **Placeholder** ; partenaire ≠ RAYONNER mais seul endroit « actif » |
| **SCANNER** (espace) | Rôle **Scanner** au Welcome + `/scanner/*` | Traité comme **identité**, pas comme **fonction** activée sur un événement |

**Concepts absents de la vision « 4 espaces » mais présents dans le produit :**

| Élément | Statut dans le produit | Problème stratégique |
|---------|------------------------|----------------------|
| **VENDRE** | Univers `vendre` au studio + hub billetterie | Vision officielle (cet audit) ne le liste pas parmi les 4 espaces → **flou** : VENDRE est-il sous ORGANISER ou un 5ᵉ pilier ? Le produit le traite comme **pair d’INVITER** (cohérent métier, **incohérent** avec grille « 4 espaces ») |
| **PARTENAIRE** | Onglet nav + 6+ pages | Ni espace vision ni rôle Welcome explicite dans les 4 → **satellite** mal rattaché (proche RAYONNER + commissions) |
| **WALLET** | Mes accès (rôle Invité) | Vision : **destination** ; produit : **module** |

**Matrice de confusion :**

```
Vision          Produit actuel
────────        ──────────────
Espace          → Rôle (Welcome)
Permission      → Garde URL par rôle
Fonction métier → Parfois univers (inviter/vendre), parfois rôle (scanner)
Événement       → « Expérience » dans le copy, « événement » dans l’UI
```

---

### Question n°3 — Wallet : destination finale ou module secondaire ?

**Chaîne vision :**

```
INVITER → Accès → Wallet
VENDRE  → Billet → Wallet
```

| Critère vision | Produit actuel | Conforme ? |
|----------------|----------------|------------|
| Wallet = **aboutissement** de tout accès reçu | Pages wallet riches (historique, analytics, recherche) | **Partiel** |
| Accessible **sans** installer l’app | `/ticket/:token` oui ; `/invite/:token` non fiable ; `/mes-acces` = **auth + rôle Invité** | **Non** |
| **Une** vérité des accès | RPC + **fusion invités mock** | **Non** |
| Premier plan dans le parcours invité | Accueil invité pousse le wallet ; lien reçu **devrait suffire** | **Partiel** |
| Position dans la nav | Organisateur : **pas** de wallet ; Invité : 1 onglet sur 3 | **Secondaire** pour l’orga qui reçoit aussi des billets ailleurs |

**Verdict :** le Wallet est **conceptuellement central** dans le discours (`WALLET_COPY`, engines) mais **structurellement secondaire** : il dépend d’un rôle, d’une connexion, et n’est pas le **seul** point de convergence fiable.

**Symptôme UX :** trois libellés (Mes accès · Wallet · INVORA Pass) pour le même objet → charge cognitive.

---

### Question n°4 — INVITER : univers indépendant ou sous-version de VENDRE ?

**Verdict : indépendant dans la structure UI et le copy ; non indépendant dans l’exécution produit.**

| Attendu INVITER | Produit |
|-----------------|---------|
| Créer accès | UI oui ; **persistance non** |
| Inviter personnes | Liste mock |
| Distribuer (WA / Email) | UI + enqueue RPC **si** IDs réels ; sinon fiction |
| Gérer présence | Analytics mock ; scan via moteur scanner **si** accès réels |
| **Jamais vendre** | Pas de vente **à l’invité** ✓ ; checkout orga « Payer avant distribution » **ressemble** à VENDRE |

**Traces de confusion avec VENDRE :**

- Checkout **partagé** (`/checkout`) pour capacité INVITER et achat billet.
- Wallet **commun** billets + invitations (vision OK) mais **données** mélangées.
- Hub événement : métriques « accès » vs « billets » selon univers — **bon** séparateur.

**INVITER n’est pas une sous-version de VENDRE** au niveau navigation ; c’est une **sous-version non livrée** au niveau **réalité utilisateur** (l’invité ne vit pas le parcours).

---

### Question n°5 — VENDRE clairement séparé de INVITER ?

**Verdict : séparation **structurelle** correcte (~70 %) ; séparation **expérientielle** incomplète.**

| Séparation | État |
|------------|------|
| Choix univers au studio (étape 2) | ✓ Clair |
| Hubs distincts (`/inviter` vs `/vendre`) | ✓ |
| Pages publiques distinctes (`/invite` vs `/billetterie`) | ✓ |
| Règles métier (paiement invité vs capacité orga) | ✓ En moteur / copy |
| Parcours acheteur sans compte | ✓ Billet public |
| Wallet | Mélange si INVITER mock |
| Langage financier global | « Revenus », checkout, € sur accueil orga → **langage billetterie** |

**Mélanges de logique restants :** wallet, checkout shell, dashboard organisateur orienté **revenus/scans** type plateforme billetterie.

---

### Question n°6 — RAYONNER : moteur avant / pendant / après ou simple partenaire ?

**Verdict : RAYONNER n’est ni un moteur complet ni « seulement » le système partenaire — c’est un **espace vide** avec **quelques relais partenaires**.**

| Capacité vision | Organisateur `EventRayonnerPage` | Partenaire `PartnerRayonnerPage` | Vendre `VendreRayonnerPage` |
|-----------------|----------------------------------|----------------------------------|-----------------------------|
| Avant — teasing, invitations | Badge **Bientôt** | Actions listées, non exécutées | Similaire |
| Pendant — live, stories | Bientôt | — | — |
| Après — résultats, remerciements | Bientôt | Copy « après l’événement » | — |
| Publications / stories / médias | Non | Media kit RPC **partiel** | Labels engine « ready » sans envoi |
| Partenaires / promotions | Hors page | Campagnes **ailleurs** | — |

**Constat :** le **seul** morceau « vivant » proche de RAYONNER est le **media kit partenaire** — d’où le risque de perception « RAYONNER = partenaires ». Ce n’est **pas** la vision complète (qui inclut orga, public, médias, cycle de vie).

**RAYONNER n’est pas réduit au partenaire** dans l’architecture des routes ; il est **réduit à un placeholder** pour tout le monde.

---

### Question n°7 — SCANNER : univers ou outil ? Emplacement cohérent ?

| Lecture | Argument |
|---------|----------|
| **Univers vision** | Contrôle d’entrée, équipes, gates, multi-scanners |
| **Produit** | Espace Welcome dédié + bottom nav ; parcours scan **efficace** |
| **Outil opérationnel** | Une action (scanner QR), pas un projet à « gérer » comme une expérience |

**Verdict stratégique :** SCANNER est **métierement** un **outil / fonction** sur une expérience donnée ; **produitement** il est un **4ᵉ rôle** au même niveau qu’Organisateur.

**Cohérence d’emplacement :**

- ✓ Accessible rapidement (onglet principal, primary CTA).
- ✗ Pas d’entrée depuis le hub **expérience** (« Scanner cet événement ») pour l’orga qui assigne.
- ✗ Pas de narrative « vous êtes scanner **pour** [titre expérience] ce soir ».

**Incohérence avec la vision « fonction temporaire »** : l’utilisateur **choisit Scanner** comme identité durable au Welcome.

---

### Question n°8 — Accueil : compréhension immédiate ?

### Welcome (`/`)

| Dimension | Évaluation |
|-----------|------------|
| Ce qu’est INVORA | **Faible** — « Expériences » en eyebrow, pas de pitch système |
| Ce qu’on peut faire | **Moyen** — 4 cartes verbe d’action |
| Où aller | **Clair** — un tap → `/accueil` |
| Confusion | **Élevée** — « espace » vs 4 rôles ; wallet mentionné en bas mais **pas cliquable** directement |

### Accueil par rôle (`/accueil`)

| Rôle | Clarté | Confusion |
|------|--------|-----------|
| Organisateur | Créer / événements — **clair mais SaaS** | Stats €, « Mes événements », journey 5 étapes |
| Invité | Wallet — **clair** | Exemple fictif « Soirée Velours » ; contradiction « pas un rôle » |
| Partenaire | Gains — **trompeur** | Chiffres **hardcodés** (840€, campagne Showcase) |
| Scanner | Scan — **clair** | Stats littérales |

**Verdict :** l’utilisateur comprend **son espace courant**, pas **INVORA en tant que système**. Pas de carte « Vous avez 2 expériences en cours, 1 billet, 1 invitation ».

---

### Question n°9 — Navigation : cohérence, hubs, profondeur ?

### Cartographie nav principale (bottom)

| Rôle | Onglets | Commentaire |
|------|---------|-------------|
| Organisateur | Accueil · Mes événements · **Créer** · **Partenaires** · Paramètres | 5 items ; **Partenaires** hors vision 4 espaces |
| Invité | Accueil · Mes accès · Paramètres | **Simple** — le plus aligné |
| Partenaire | Accueil · Promouvoir · Paramètres | OK |
| Scanner | Accueil · Scanner · Paramètres | OK |

### Profondeur (approximatif)

| Zone | Niveaux typiques | Verdict |
|------|------------------|---------|
| Créer expérience | Welcome → Accueil → Créer → **5 étapes studio** → Hub | **Profond** |
| INVITER | Hub événement → Inviter → Invités / Distribuer / Analytics / Tarifs | **4–5 clics** |
| VENDRE | Hub → Vendre → Billets / Publier / Analytics / Rayonner | Idem |
| Wallet | Mes accès → Détail / Historique / Analytics / Recherche | **Hub dans hub** |
| Scanner | Scanner → Historique / Analytics / Recherche | Acceptable |
| Partenaire | Liste → Campagne → Wallet / Retraits / Analytics / Rayonner | **Dense** |

**~49 écrans** — nombre **élevé** pour une promesse « épuré / rapide ».

**Trop de hubs ?** Oui : **Accueil**, **Liste événements**, **Hub expérience**, **Hub INVITER**, **Hub VENDRE**, **Hub Partenaire**, **Hub Wallet** — l’utilisateur doit savoir **quel hub est le bon**.

**Recommandation stratégique (sans code) :** réduire la hiérarchie mentale à **Expérience → Espace (Inviter / Vendre / Rayonner / Scanner) → Action** avec Wallet en **couche transversale**, pas en rôle parallèle.

---

### Question n°10 — Simplicité : Premium · Épuré · Rapide · Mobile First · Élégant ?

| Principe | Respect produit | Preuve |
|----------|-----------------|--------|
| **Premium / Élégant** | **Oui** (typographie serif, surfaces, spacing) | Direction visuelle cohérente |
| **Épuré** | **Partiel** | Beaucoup de strips, stats, journey, copy dense |
| **Rapide** | **Non** pour l’orga | 5 étapes création + multiples hubs |
| **Mobile First** | **Partiel** | Layout mobile OK ; profondeur et charge cognitive élevées |
| **Simple métier** | **Non** | INVITER non fonctionnel = complexité **sans valeur** |

**Verdict :** l’**esthétique** porte le positionnement premium ; la **structure** ressemble encore à un **back-office événementiel** mobile.

---

### Question n°11 — Mobile First (iPhone mental)

| Critère | Estimation | Friction |
|---------|------------|----------|
| Nombre de clics (orga → publier inviter) | **12–18+** | Welcome, accueil, créer, 5 steps, hub, inviter, invités… |
| Étapes | Studio **5** obligatoires | Lourd pour une « expérience » |
| Charge cognitive | **Élevée** | Rôle + univers + hub + journey strip |
| Lisibilité | **Bonne** | Contrastes, hiérarchie typo |
| Compréhension | **Moyenne** | Termes multiples (événement, expérience, univers, espace, rôle) |
| Rapidité perçue | **Moyenne-faible** | Chargements Suspense ; pas de skeletons partout |

**Points mobile connus (audit UI) :** bottom nav ne highlight pas les sous-routes ; boutons QR télécharger souvent morts ; scanner search sans feedback.

**Parcours invité iPhone le plus sain :** lien WhatsApp → `/ticket/:token` → QR (peu de clics) — **aligné vision**.

**Parcours le plus fragile :** organisateur INVITER bout en bout sur mobile.

---

### Question n°12 — Parcours utilisateur : frictions et duplications

| Parcours | Frictions | Étapes inutiles / duplications |
|----------|-----------|--------------------------------|
| **Organiser** | Auth ; choix rôle ; vocabulaire événement | Welcome si déjà connecté ; double nav Accueil ↔ Événements |
| **Inviter** | **Données fictives** ; distribution sans effet réel | Tarifs/checkout **déconnectés** des invités mock ; Parcours page redondante |
| **Acheter** | Paiement mock en démo | Billetterie → achat → checkout → statut — **long mais cohérent** |
| **Recevoir** | Invitation KO ; billet OK | Claim wallet = compte ; « Télécharger QR » souvent inerte |
| **Scanner** | Pas d’assignation visible | Changer de rôle au Welcome pour accéder |
| **Partager** (partenaire) | Accueil fake | Campagne + media kit — **bon** |
| **Retirer commissions** | — | Wallet partenaire + retraits — **aligné** |

**Duplications majeures :**

- **RAYONNER** sur 3 arbres (événement inviter/vendre, partenaire) sans contenu.
- **Analytics** éclatés (événement, inviter, vendre, wallet, scanner, partenaire).
- **Welcome + Paramètres + Auth** pour changer d’« espace ».

---

### Question n°13 — A) Plateforme événementielle ou B) Système d’expériences ?

### Réponse : **A — avec discours B**

| Indice **A** (plateforme événementielle) | Présent ? |
|----------------------------------------|-----------|
| « Mes événements » | ✓ |
| Créer → configurer → publier | ✓ |
| Billetterie, checkout, revenus | ✓ |
| Analytics par événement | ✓ |
| Finance / rapports organisateur | ✓ |
| Liste + hub + sous-modules | ✓ |

| Indice **B** (système d’expériences INVORA) | Présent ? |
|---------------------------------------------|-----------|
| Choix INVITER vs VENDRE (nature d’expérience) | ✓ Studio |
| Copy « pas une billetterie » pour INVITER | ✓ |
| Wallet comme convergence | **Partiel** |
| Invité sans compte | **Partiel** (billet) |
| RAYONNER cycle de vie | ✗ |
| Multi-espace un compte | ✗ |
| ORGANISER comme espace (pas rôle) | ✗ |
| Design Engine auto-supports | **Partiel** (preview) |

**Justification :** le produit **organise des événements** avec des **modules** (inviter, vendre, scanner, partenaires). La vision INVORA demande d’**organiser des expériences** où les **espaces** sont des **modes de vie** du même compte. Aujourd’hui, l’utilisateur **choisit qui il est** (rôle) avant **ce qu’il fait** (espace sur une expérience).

**Pour devenir B**, il faudrait (stratégiquement, sans parler code) : INVITER réel, Wallet central sans rôle, RAYONNER moteur, suppression du choix rôle exclusif, vocabulaire expérience partout, VENDRE positionné clairement sous ORGANISER ou comme mode d’expérience — **aucun de ces cinq points n’est acquis**.

---

### Question n°14 — Notes production ready **produit**

| Critère | Note /10 | Commentaire |
|---------|----------|-------------|
| Vision produit | **4** | Discours aligné, livraison non |
| Cohérence UX | **5** | Belle UI, logique navigation contradictoire |
| Architecture produit | **4** | Rôles > espaces ; ~49 écrans |
| Navigation | **4** | Trop de hubs et profondeur |
| Mobile First | **5** | Layout oui, parcours orga lourds |
| Simplicité | **5** | Esthétique simple, parcours non |
| Clarté utilisateur | **4** | Rôle/espace/wallet mélangés |
| Respect vision INVORA | **4** | Voir synthèse |
| **Moyenne** | **4,4 / 10** | |

---

## 1. Ce qui respecte la vision INVORA

1. **Positionnement verbal** : « système d’expériences », INVITER ≠ billetterie, VENDRE = public.
2. **Studio étape 2** : choix d’univers — décision structurante correcte.
3. **Séparation hubs INVITER / VENDRE** par expérience.
4. **Wallet** (intention + pages historique / recherche / analytics).
5. **Billet public** : parcours recevoir sans app proche de la vision.
6. **Partenaire** : partager, convertir, retirer — le plus mature socialement.
7. **Scanner** : validation, refus, historique — crédible sur le terrain.
8. **Finance** : grilles officielles documentées côté moteur (hors UI).
9. **Esthétique** premium mobile.
10. **Welcome** : vocabulaire « espace » (intention).

---

## 2. Ce qui ne respecte pas la vision INVORA

1. **Un compte ≠ multi-espaces simultanés** — un rôle actif.
2. **« Expérience » vs « événement »** — UI dominée par événement.
3. **INVITER** non réalisé comme univers vécu.
4. **RAYONNER** absent comme moteur avant / pendant / après.
5. **SCANNER** comme rôle permanent, pas fonction sur expérience.
6. **Wallet** non destination fiable (auth, rôle Invité, mock).
7. **ORGANISER** non formalisé comme espace — noyé dans rôle Organisateur + liste événements.
8. **Grille 4 espaces** vs produit (VENDRE, Partenaire, Wallet, Finance en satellites).
9. **Accueil** ne raconte pas le système INVORA.
10. **Simplicité / rapidité** non tenues pour l’organisateur.

---

## 3. Confusions de concepts

| Confusion | Manifestation |
|-----------|---------------|
| Événement / Expérience | Copy vs labels nav |
| Espace / Rôle | Welcome « espace » + Paramètres « rôle actif » |
| Univers / Espace | INVITER = univers sous expérience, pas espace global vision |
| Wallet / Rôle Invité | « Pas un rôle » mais accès via participant |
| RAYONNER / Partenaire | Seul contenu partenaire actif |
| RAYONNER / Médias | `EventMediasPage` séparé, non intégré au cycle |
| Paiement orga INVITER / Vente billet | Même checkout UI |
| Organisateur / Partenaire | Même onglet nav pour l’orga |

---

## 4. Confusions de rôles

- **4 rôles Welcome** ≠ **4 espaces vision** (pas de ORGANISER ni RAYONNER au Welcome ; Invité et Partenaire en plus).
- **`participant`** vs **Invité** (technique vs produit).
- **`admin`** invisible.
- **Partenaire** : rôle Welcome mais aussi onglet **organisateur**.
- **Scanner** : rôle vs `event_roles.scanner`.

---

## 5. Confusions d’espaces

| Espace vision | Ce que l’utilisateur croit voir | Réalité |
|-------------|----------------------------------|---------|
| ORGANISER | Organisateur + Mes événements | Pas d’espace nommé ORGANISER |
| INVITER | Hub sous une expérience | Mock |
| RAYONNER | Page Bientôt | Pas un espace navigable au quotidien |
| SCANNER | App Scanner dédiée | Pas lié à une expérience affichée |
| *(absent vision)* VENDRE | Univers billetterie | Bien séparé d’INVITER mais absent des « 4 espaces » |
| *(absent vision)* Partenaire | Promouvoir | Hors grille officielle cet audit |

---

## 6. Écrans inutiles (stratégique)

**Ou à fusionner conceptuellement** — pas « supprimer du code », mais **redondants pour l’utilisateur** :

| Écran / zone | Raison |
|--------------|--------|
| `ParcoursPage` | Duplique hub + journey si mal paramétré |
| `VendreRayonnerPage` / `EventRayonnerPage` (état actuel) | Placeholder sans action |
| `DesignDiversityPage` | Démo hors parcours |
| `UniverseShortcutPage` | Raccourci technique, pas produit |
| Analytics multiples | Même besoin « comment ça va » éclaté |
| Accueil partenaire (stats fixes) | **Trompe** — mieux vide qu’ faux |
| Double `Auth` route | Invisible utilisateur |

---

## 7. Écrans manquants (stratégique)

| Écran / concept manquant | Pourquoi vision |
|------------------------|----------------|
| **Tableau de bord compte** (multi-contexte) | Voir orga + invitations + billets + scans à venir |
| **INVITER réel** (invités, distribution confirmée) | Pilier différenciant |
| **RAYONNER** — calendrier avant/pendant/après | Moteur communication |
| **Assignation scanner** par expérience | Fonction temporaire |
| **Wallet entry** sans choix rôle (deep link) | Destination finale |
| **Invitation publique fiable** | Parité avec billet |
| **ORGANISER** comme espace nommé | Alignement grille 4 espaces |
| **Clarification VENDRE** dans l’architecture produit | vs 4 espaces |
| **Onboarding « qu’est-ce qu’INVORA »** | Accueil système |

---

## 8. Simplifications possibles (stratégie produit uniquement)

1. **Un seul hub par expérience** avec onglets Inviter · Vendre · Rayonner · Scanner · Stats (au lieu de 4 arbres de routes).
2. **Supprimer le choix rôle au Welcome** pour utilisateur connecté → **dashboard contextuel**.
3. **Wallet en tab persistant** (icône pass) pour tout utilisateur authentifié.
4. **RAYONNER** : une entrée, trois phases — pas trois pages vides.
5. **Création expérience** : 3 étapes (Essentiel · Univers · Publier) au lieu de 5.
6. **Partenaires** : retirer de la nav orga ; garder uniquement espace Partenaire.
7. **Un langage** : « Expérience » partout, jamais « événement » en UI.
8. **Analytics** : une vue par expérience, filtres par espace.

---

## 9. Incohérences majeures (top 10)

| # | Incohérence | Impact |
|---|-------------|--------|
| 1 | **Un rôle actif** vs multi-espaces | Casque vision brisé |
| 2 | **INVITER fictionnel** | Produit ≠ promesse différenciation |
| 3 | **RAYONNER vide** | Pilier 4 non existant |
| 4 | **Wallet secondaire + pollué** | Chaîne Inviter/Vendre → Wallet incomplète |
| 5 | **4 espaces vision ≠ 4 rôles Welcome** | Modèle mental cassé |
| 6 | **VENDRE hors grille espaces** | Architecture produit floue |
| 7 | **Scanner = rôle** | Contradiction « fonction temporaire » |
| 8 | **Plateforme événements** (liste, revenus, finance) | Perception A |
| 9 | **~49 écrans / hubs multiples** | Anti-simplicité |
| 10 | **Partenaire dans nav orga** | Confusion identités |

---

## 10. Recommandations stratégiques (sans code)

### Priorité stratégique P0 — Cohérence vision

1. **Redéfinir le modèle mental produit** : Compte → **Mes expériences** → **Espaces** (Inviter, Vendre, Rayonner, Scanner) — plus **Wallet transversal**.
2. **Abandonner le paradigme « choisir qui je suis »** au profit de « **où j’en suis** » (contexte).
3. **Livrer INVITER comme preuve du système d’expériences** — sans cela, INVORA = billetterie + contrôle d’accès.
4. **Décider officiellement** où vit **VENDRE** (sous ORGANISER ou espace 5) et **Partenaire** (sous RAYONNER ou espace dédié) — **document vision** + **alignement UI**.

### Priorité P1 — UX

5. **Wallet** : point d’entrée depuis tout lien reçu ; pas de rôle Invité requis.
6. **RAYONNER** : livrer **une** phase minimale (ex. « Avant » — une publication) plutôt que trois cartes Bientôt.
7. **Réduire profondeur** création + navigation (moins de hubs).
8. **Accueil système** : une phrase INVORA + prochaines actions réelles (billet, invitation, expérience à gérer).

### Priorité P2 — Positionnement

9. **Harmoniser vocabulaire** (expérience, FCFA, espaces).
10. **Supprimer données demo** sur accueils (partenaire, invité).
11. **Scanner** : narrative par expérience + assignation orga visible.

### Ce qu’il ne faut pas faire stratégiquement

- Ajouter de nouveaux écrans avant de **fusionner les hubs**.
- Investir dans RAYONNER « partenaire only » — ce n’est pas la vision complète.
- Marketed INVORA comme « système d’expériences » tant que **INVITER** et **multi-espace** ne sont pas vérifiables en démo réelle.

---

## Conclusion

Le produit INVORA System est **cohérent avec lui-même en tant que prototype avancé de plateforme événementielle mobile** (option **A**), et **incohérent avec la vision officielle** d’un système d’expériences à espaces multiples sur un compte (option **B**).

La **cohérence interne** (INVITER vs VENDRE en structure) est **meilleure que la cohérence vision** (espaces vs rôles, RAYONNER, Wallet, ORGANISER).

**Pour qu’un audit stratégique futur donne B :** l’utilisateur doit pouvoir, **sans changer de rôle**, voir ses expériences organisées, ses accès reçus dans le wallet, et vivre une invitation privée réelle — **en trois gestes ou moins** sur iPhone.

---

*Rapport stratégique uniquement — aucune modification du système.*
