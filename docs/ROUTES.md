# INVORA Mobile — Carte des routes (Phase 0)

## Légende

| Statut | Signification |
|--------|---------------|
| **ACTIVE** | Écran fonctionnel, navigation prévue |
| **LEGACY** | Redirect uniquement — compat deep links |
| **DEPRECATED** | Remplacé, plus dans la nav canon |
| **REMOVAL_CANDIDATE** | Suppression Phase 1 après audit liens |
| **STUB** | Route active, contenu placeholder |

---

## Racine

| Route | Statut | Fichier |
|-------|--------|---------|
| `/` | ACTIVE | `app/index.tsx` → gate session |
| `app/_layout.tsx` | ACTIVE | providers, fonts |

---

## Auth (`app/auth/`)

| Route | Statut | Notes |
|-------|--------|-------|
| `/auth/enter` | ACTIVE | Entrée passwordless |
| `/auth/verify` | ACTIVE | OTP |
| `/auth/password` | ACTIVE | Fallback email/password |
| `/auth/login` | LEGACY → REMOVAL_CANDIDATE | Redirect `enter` |
| `/auth/register` | LEGACY → REMOVAL_CANDIDATE | Redirect `enter` |

---

## Public (`app/public/`)

| Route | Statut |
|-------|--------|
| `/public` | ACTIVE — landing |
| `/public/access` | ACTIVE — lookup invitation |
| `/public/ticket` | ACTIVE — lookup billet |
| `/public/pass` | ACTIVE — deep link pass |
| `/public/scanner` | ACTIVE — scanner temporaire |
| `/public/partner` | ACTIVE — onboarding partenaire |
| `/public/team` | ACTIVE — activation équipe |

---

## Tabs — visibles

| Route | Statut | Label |
|-------|--------|-------|
| `/(tabs)/accueil` | ACTIVE | Accueil |
| `/(tabs)/evenements` | ACTIVE | Expériences |
| `/(tabs)/wallet` | ACTIVE | Wallet |
| `/(tabs)/compte` | ACTIVE | Compte |

---

## Tabs — masqués (`href: null`)

| Route | Statut | Accès |
|-------|--------|-------|
| `/(tabs)/scanner` | ACTIVE | Hub, rôle scanner |
| `/(tabs)/finance` | ACTIVE | Compte, wallet CTAs |
| `/(tabs)/finance/transactions` | ACTIVE | Hub vendre |
| `/(tabs)/finance/retraits` | ACTIVE | Finance |
| `/(tabs)/finance/partenaire` | ACTIVE | Wallet commissions |
| `/(tabs)/wallet/history` | ACTIVE | Wallet footer |
| `/(tabs)/wallet/[id]` | ACTIVE | Détail pass |

---

## Tabs — redirects

| Route | Statut | Cible |
|-------|--------|-------|
| `/(tabs)/parametres` | LEGACY → REMOVAL_CANDIDATE | `/compte` |
| `/(tabs)/partenaires` | LEGACY → REMOVAL_CANDIDATE | `/evenements` |
| `/(tabs)/evenements/inviter` | LEGACY → REMOVAL_CANDIDATE | `/evenements` |
| `/(tabs)/evenements/vendre` | LEGACY → REMOVAL_CANDIDATE | `/evenements` |

---

## Création (`evenements/create/`)

| Route | Statut | Étape |
|-------|--------|-------|
| `create/index` | LEGACY | → `category` |
| `create/category` | ACTIVE | 1 |
| `create/photo` | ACTIVE | 2 |
| `create/info` | ACTIVE | 3 |
| `create/location` | ACTIVE | 4 |
| `create/participants` | ACTIVE | 5 |
| `create/variant` | ACTIVE | 6 |
| `create/preview` | ACTIVE | 7 |
| `create/publish` | ACTIVE | 8 Mother Card |
| `create/access` | LEGACY → REMOVAL_CANDIDATE | → `participants` |
| `create/config` | LEGACY → REMOVAL_CANDIDATE | → `access` |
| `create/recap` | LEGACY → REMOVAL_CANDIDATE | → `publish` |

---

## Hub événement (`evenements/[id]/`)

| Route | Statut | Nav hub |
|-------|--------|---------|
| `[id]/index` | ACTIVE | Aperçu |
| `[id]/invitations` | STUB | oui |
| `[id]/billets` | STUB | oui |
| `[id]/equipe` | ACTIVE | oui |
| `[id]/scanner-share` | ACTIVE | oui |
| `[id]/wallet` | ACTIVE | oui |
| `[id]/statistiques` | ACTIVE | oui |
| `[id]/studio` | ACTIVE | Supports |
| `[id]/parametres` | STUB | oui |
| `[id]/partenaires` | ACTIVE | **non** (hors nav) |

---

## Comptage

| Statut | Nombre |
|--------|--------|
| ACTIVE | 38 |
| STUB | 3 |
| LEGACY / REMOVAL_CANDIDATE | 10 |
| **Total fichiers route** | ~51 |
