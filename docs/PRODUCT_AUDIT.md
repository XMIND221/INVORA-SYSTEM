# PRODUCT AUDIT — INVORA V1

**Date :** 2025-06-01  
**Posture :** Head of Product · aucune modification code  
**Verdict global :** Système **fonctionnel** mais **pas prêt** pour un lancement premium face à Eventbrite / Ticketmaster / Apple Review sans clarification produit.

---

## Synthèse exécutive

INVORA est un **Event Operating System** ambitieux avec une couche **écosystème** naissante (Identity 4A). La Mother Card et le Hub sont réels, mais le produit souffre de **trois wallets**, **deux vitesses créatives** (wizard premium vs hub admin), et d’un **parcours VENDRE cassé** côté mobile.

| Zone | Maturité | Verdict |
|------|----------|---------|
| Accueil | Moyenne | Trop de CTAs, rôles mélangés |
| Expériences | Bonne | Liste claire, create long |
| Mother Card | Forte (create) | Centre réel à la naissance |
| Hub | Forte (data) | Faible (priorisation produit) |
| Wallet tab | Confuse | 3 sens du mot « wallet » |
| Compte / Identity | Nouvelle | Prometteur, pas viral encore |
| Scanner | Fort | Mal découvrable |
| Partenaire | Partielle | Web > Mobile |
| Public | Marketing | Stats fictives |

---

## 1. Accueil

**Fichier :** `apps/mobile/app/(tabs)/accueil.tsx`

### Ce qui fonctionne
- Hero cinématique, greeting personnalisé
- KPI dashboard agrégé
- Quick actions par intention (Participer / Créer / Partenaire / Scanner)
- Carte « Continuer » vers événement actif

### Inutile / redondant
- **Double CTA création** (hero + quick action + KPI)
- **Bloc partenaire** duplique Wallet/Finance
- **DashboardKpiGrid** recoupe Hub + Finance + Wallet

### Manque
- Feed découverte (Phase 4 non lancée — OK)
- Onboarding premier usage (0 événement)
- Différenciation claire participant vs organisateur dès l’accueil

### Confus
- Scanner : tab caché vs `/public/scanner` selon rôle
- « Partenaire » mène parfois à marketing, parfois à finance

**Sévérité : P1**

---

## 2. Expériences (liste)

**Fichier :** `evenements/index.tsx`

### Réel
- `useOrganizerEvents` — données Supabase
- `ExperienceRowCard` + next action

### Manque
- Filtres (live / draft / archived)
- Recherche
- Empty state orienté création Mother Card

### Redondant
- Statut affiché en brut (`published`) vs label localisé ailleurs

**Sévérité : P2**

---

## 3. Mother Card (wizard)

**Chemin :** `evenements/create/*` — 8 étapes

### Forces produit
- Parcours le plus abouti de l’app
- Live preview supports (`LiveSupportRender`)
- Devis RPC inviter
- Auto-provision listée au publish

### Problèmes critiques
| # | Problème | Impact |
|---|----------|--------|
| 1 | **Étape 5 force `universe: 'inviter'`** | Hub VENDRE inutilisable en création mobile |
| 2 | **8 clics minimum** avant valeur hub | Abandon créateur |
| 3 | **Pas de reprise brouillon** surfacée (sauf Continuer) | Perte de travail perçue |
| 4 | **Publish : SmartDistributionPanel** avec `eventId: 'preview'` | Incohérence métier |

**Sévérité : P0 (VENDRE)**

---

## 4. Hub événementiel

**12 modules + Aperçu** — données réelles (Phase 0.6)

### Forces
- Chaque module a son écran
- `HubScreenLayout` uniforme (sauf index, studio)
- Filtrage universe inviter/vendre

### Inutile / gadget sur Aperçu
L’index **n’est pas un portail pur** malgré la spec 0.6. Il empile encore :
- `EventHealthCard`
- `EventAutomationBanner`
- `EventInsightsPanel`
- `SmartDistributionPanel`
- `EventTimeline`
- `HubKpiGrid`
- `HubPortalGrid`

→ **7 couches** avant d’atteindre les modules. Surcharge cognitive.

### Redondant
- **Statistiques** ≈ KPI hub index
- **Wallet hub** ≈ finance + inviter/vendre résumés
- **Partenaires hub** ≈ finance partenaire global

### Manque
- Édition inline (paramètres read-only)
- Actions cross-module (« envoyer invitations » depuis aperçu)

**Sévérité : P0 (hiérarchie hub index)**

---

## 5. Modules Hub (détail)

| Module | Données | Faiblesse produit |
|--------|---------|-------------------|
| Invitations | Réelles | Tableau admin, pas d’action envoi |
| Billets | Réelles | Pas de CRUD types |
| Participants | Réelles | Pas de lien vers envoi |
| Badges | Réelles | Preview limitée, studio hors nav |
| Pass digitaux | Réelles | Redirige vers wallet (confusion) |
| Équipe | Réelles | Dense, peu guidé |
| Scanner | Réelles | Ops, pas brand scanner |
| Wallet | Réelles | Nom collision avec tab |
| Partenaires | Réelles | Résumé seul |
| Statistiques | Réelles | Doublon index |
| Paramètres | Réelles | Lecture seule |
| Studio | Réelles | Hors nav, Alert UX |

---

## 6. Wallet (tab personnel)

**Fichier :** `wallet/index.tsx`

### Trois sens de « Wallet »
1. **Tab wallet** — passes personnels invité
2. **Hub wallet** — ops événement + finance event
3. **Finance** — revenus globaux (stack cachée)

### Inutile / trompeur
- Boutons Apple Wallet / Google Wallet / PDF → **Alert « prochainement »**
- Cartes finance dans wallet tab alors que finance est « fusionné »

### Manque
- Un seul narratif : « Mes accès » vs « Mes revenus »

**Sévérité : P0**

---

## 7. Compte / Identity Layer

**Fichier :** `compte.tsx` (Phase 4A)

### Forces
- INVORA ID, QR, passeport totaux
- Profil public éditable

### Manque
- Web parity (identity mobile-only)
- Motivation virale (partage sans récompense)
- Lien passeport → timeline (4B)

### Confus
- « Compte » devenu « Identité » mais sections Compte/Sécurité restent
- Scanner public toujours accessible depuis identité

**Sévérité : P1**

---

## 8. Scanner

### Forces
- Production-ready : offline, history, search, insights
- Public scanner pour staff temporaire

### Manque
- Tab bar (découvrabilité)
- Onboarding premier scan

**Sévérité : P1**

---

## 9. Partenaire

- Mobile : dashboard partiel, commissions via finance
- Web : campagnes, tracking, rayonner
- **Pas de marketplace** (Phase 4+)

**Sévérité : P1 (parité)**

---

## 10. Public / Invités

| Route | Utilité |
|-------|---------|
| `/public` | Landing — stats **hardcodées** |
| `/public/access` | Lookup invitation ✅ |
| `/public/ticket` | Lookup billet ✅ |
| `/public/pass` | **Orphelin** (aucun lien UI) |
| `/public/profile/[slug]` | Identity ✅ |

**Sévérité : P1 (landing truthfulness)**

---

## Matrice : inutile · manque · redondant · confus

| Zone | Inutile | Manque | Redondant | Confus |
|------|---------|--------|-----------|--------|
| Accueil | Double CTAs | Onboarding | KPI/finance | Scanner route |
| Hub index | 5 panels Event OS | Priorisation | KPI vs stats | — |
| Wallet | Stub buttons | Split accès/revenus | 3× wallet | Finance cachée |
| Wizard | — | VENDRE path | — | universe lock |
| Finance stack | Tab invisible | — | Wallet cards | Meta « fusionné » |
| Studio | — | Nav hub | Variant picker dup | Alert downloads |

---

## Recommandation produit (sans implémentation)

1. **P0** — Unifier le vocabulaire Wallet / Finance / Hub Wallet
2. **P0** — Hub Aperçu = portail (portal + 1 insight max)
3. **P0** — Réparer création VENDRE mobile
4. **P1** — Retirer ou masquer actions stub (PDF, Apple Wallet)
5. **P1** — Landing stats réelles ou « démo »
