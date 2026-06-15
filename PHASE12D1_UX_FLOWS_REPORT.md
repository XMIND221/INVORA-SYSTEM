# Phase 12D.1 — UX simplification finale + flows complets

## Objectif

Compréhension en &lt; 30 s : un choix **INVITER** ou **VENDRE**, visibilité automatique, hub à 4 espaces, flows invités / distribution / wallet sans nouvelle table ni RPC.

---

## 1. Studio simplifié

| Avant | Après |
|-------|--------|
| Étape 2 : type + Privé / Non listé / Public | Étape 2 : **INVITER** ou **VENDRE** uniquement |
| Visibilité manuelle | **INVITER → privé**, **VENDRE → public** (`studio-defaults.ts`) |
| Capacité dans le studio | Retirée de l’étape 2 |

**Fichiers :** `CreerPage.tsx`, `StudioTypeSelector.tsx`, `StudioPublicationSummary.tsx`, `studio-defaults.ts`, `publish-studio-experience.ts`, `publication.engine.ts`, `product-copy.ts`

**Composant retiré du studio :** `StudioVisibilitySelector` (fichier conservé pour réglages avancés futurs)

---

## 2. Publication

- Toast succès + `navigate(/experiences/:id)` + `resetStudio()` (pas de retour studio)
- Invalidation cache `organizer-events` avant redirection
- `lovableEventHub()` → `/experiences/:id` (alias → `/evenements/:id`)

---

## 3. Hub expérience

**Nouveau composant :** `EventHubSpaces.tsx`

Affiche pour chaque expérience :

- En-tête : nom, date, lieu, badge statut
- 4 blocs : **INVITER · VENDRE · DIFFUSION · SCANNER**
- Liens secondaires + CTA principal par espace
- CTA primaire mis en avant selon le type (`inviter` / `vendre`)

**Fichier :** `EventHubPage.tsx` (remplace `EventSpaceTabs` + `EventHubQuickActions` sur le hub)

---

## 4. Flow INVITER

| Étape | Route | Écran |
|-------|--------|--------|
| 1 | `…/inviter/guests` | Ajouter invités (nom, tél., email, type d’accès) |
| 2 | (formulaire invité) | Types : Standard, VIP, Staff, **Partenaire**, **Presse** |
| 3 | `…/inviter/distribuer` | Distribuer les accès |

**Moteurs :** `inviter.service`, `useInviter`, génération auto token / QR / lien à la création invité.

---

## 5. Flow distribution

**Page :** `InviterDistributePage.tsx`

- Liste : invité, type, statut (**Non envoyé · Envoyé · Ouvert · Ajouté au wallet**)
- Actions : Copier lien, WhatsApp, Email, SMS
- **Tout envoyer** (invités `created` + canaux WhatsApp/Email)
- `DISTRIBUTION_STATUS_LABEL` dans `product-copy.ts`

---

## 6. Carte INVORA (invité)

**Page :** `InvitePublicPage.tsx` (`/invite/:token`)

- Carte : nom, expérience, type d’accès, QR, ID unique
- Boutons : Ajouter au wallet, Télécharger PDF, QR affiché
- Statut « Ajouté au wallet » après claim

---

## 7. Flow VENDRE

Hub CTA → `…/vendre/billets` (créer billets) et `…/vendre/publier` (billetterie) — pages existantes `VendreTicketsPage`, `VendrePublishPage`.

---

## 8. Dashboard

**Fichier :** `AccountDashboardPage.tsx`

Section **À faire maintenant** guidée par métriques :

- Ajouter premiers invités
- Distribuer N accès
- Créer billets / Publier billetterie
- Partager l’expérience
- Ouvrir le scanner

---

## Routes modifiées

| Route | Changement |
|-------|------------|
| `/creer` | Studio sans visibilité |
| `/experiences/:id` | Hub principal post-publication |
| `/evenements/:id` | Alias inchangé |
| `/evenements/:id/inviter/guests` | Copy étapes INVITER |
| `/evenements/:id/inviter/distribuer` | UX distribution complète |
| `/invite/:token` | Carte INVORA invité |

Aucune nouvelle route — réorganisation UX uniquement.

---

## Composants modifiés / créés

| Composant | Action |
|-----------|--------|
| `EventHubSpaces.tsx` | **Créé** |
| `studio-defaults.ts` | **Créé** |
| `EventHubPage.tsx` | Refonte hub |
| `CreerPage.tsx` | Studio 12D.1 |
| `StudioPublicationSummary.tsx` | Sans visibilité manuelle |
| `StudioTypeSelector.tsx` | Titre spec |
| `InviterDistributePage.tsx` | Distribution complète |
| `InviterGuestsPage.tsx` | Étapes + lien distribuer |
| `InvitePublicPage.tsx` | Carte INVORA |
| `AccountDashboardPage.tsx` | À faire maintenant |

---

## Bugs / ambiguïtés corrigés

- Double choix type + visibilité → **un seul choix**
- VENDRE bloqué sans date pour « public » → validation assouplie pour `vendre`
- Hub peu lisible → **4 espaces explicites**
- Distribution peu claire → statuts FR + canaux + tout envoyer
- Types d’accès incomplets → Partenaire + Presse en défaut

---

## Validation manuelle

1. `/creer` → INVITER → publier → `/experiences/:id`
2. Hub → Ajouter des invités → créer invité → Distribuer → Tout envoyer
3. Ouvrir `/invite/:token` → wallet
4. Flow VENDRE : hub → Créer des billets
5. Dashboard : actions « À faire maintenant »

---

## Contraintes respectées

- Aucune nouvelle table
- Aucun nouveau RPC
- Moteurs existants : `inviter.service`, `events.service`, `access.service`, `publication.engine`
