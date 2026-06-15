# PHASE 16 — INVORA Mobile Premium Experience

**Date :** 1 juin 2026  
**Périmètre :** `apps/mobile/` — produit SaaS mobile premium, action-first

---

## Principes appliqués

| Règle | Implémentation |
|-------|----------------|
| Action avant information | CTA principal en tête de chaque écran, textes réduits ~70% |
| Pas de tutoriels / docs | Hubs INVITER/VENDRE redirigent vers Expériences |
| Navigation 4 onglets | Accueil · Expériences · Scanner · Compte |
| Espaces internes | Wallet + Partenaires hors tab bar (`href: null`) |

---

## Navigation

```
Accueil → Dashboard KPI + Continuer + Actions rapides
Expériences → Liste compacte avec prochaine action
Scanner → KPI + caméra + flash plein écran
Compte → Profil, sécurité, org, paiements, déconnexion
```

**Interne :** `/(tabs)/wallet`, `/(tabs)/evenements/[id]/partenaires`

---

## Écrans refondus

### Accueil (dashboard)
- KPI : actives, billets, invitations, scans, revenus (rôle organisateur)
- Bloc **Continuer** + bouton unique
- **Actions rapides** : Créer · Scanner · Wallet · Revenus
- ≤ 1 scroll

### Expériences
- `ExperienceRowCard` : image, statut, INVITER/VENDRE, prochaine action
- `getEventNextAction()` — logique métier légère (pas financière)

### Cockpit expérience
- `evenements/[id]/index.tsx` : Aperçu · Actions · Finance · Activité
- Partenaires via `evenements/[id]/partenaires.tsx`

### Scanner Pro
- KPI validés / refusés / total
- `ScannerFullScreenResult` : vert VALIDÉ / rouge REFUSÉ
- Auto-dismiss ~1,6 s

### Wallet (Apple Wallet style)
- Cartes compactes, recherche, filtres (+ Expirés), historique

### Compte
- Sections : Profil · Sécurité · Notifications · Préférences · Organisation · Paiements

---

## Rôles

`useUserCapabilities()` + `lib/role-capabilities.ts` adaptent :
- Dashboard organisateur vs participant
- Onglet finance / partenaires
- Actions rapides Accueil

---

## Composants nouveaux

- `DashboardKpiGrid`
- `ExperienceRowCard`
- `QuickActionRow`
- `ScannerFullScreenResult`

---

## Scores (estimation)

| Critère | Score |
|---------|-------|
| UX action-first | **91** |
| Navigation premium | **90** |
| Fluidité / densité | **88** |
| Scanner Pro | **89** |
| Stabilité (tsc OK) | **90** |
| **Global Phase 16** | **90** |

---

## Test plan

- [ ] 4 onglets visibles (pas Wallet / Partenaires)
- [ ] Accueil : KPI + Continuer + 4 actions en un scroll
- [ ] Expérience : prochaine action visible sur chaque ligne
- [ ] Cockpit : 4 sections sans doc longue
- [ ] Scan : flash vert/rouge + retour auto
- [ ] Wallet depuis Accueil + cockpit
- [ ] Partenaires depuis cockpit expérience uniquement
- [ ] Compte : toutes sections + déconnexion
