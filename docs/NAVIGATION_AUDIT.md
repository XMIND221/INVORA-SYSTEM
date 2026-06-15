# NAVIGATION AUDIT — INVORA V1

**Date :** 2025-06-01  
**Méthode :** Inventaire routes · graphe clics · stacks cachées

---

## Métriques globales

| Métrique | Valeur |
|----------|--------|
| Fichiers route mobile (`app/`) | ~54 |
| Tabs visibles | 4 (accueil, evenements, wallet, compte) |
| Tabs cachés | 2 (scanner, finance) |
| Stacks auth | 3 écrans |
| Stacks public | 8+ écrans |
| Hub modules par événement | 12 + studio |
| Wizard create steps | 8 |
| Composants | ~76 |
| Hooks | ~19 |
| Services | ~36 |

---

## 1. Tab bar (BottomNav)

```
┌─────────┬─────────────┬────────┬────────┐
│ Accueil │ Expériences │ Wallet │ Compte │
└─────────┴─────────────┴────────┴────────┘
     ↑ scanner/finance ABSENTS
```

### Problème
- **Scanner** : feature production, tab caché → `href: null` ou deep link only
- **Finance** : 4 écrans existants, stack invisible

**Sévérité : P0 (découvrabilité)**

---

## 2. Graphe principal organisateur

```
Accueil (1)
  ├─ Créer → Wizard ×8 (9) → Hub (10)
  │              └─ retour ×N possible (+2–8)
  ├─ Expériences (2) → Hub (3) → Module (4)
  │                              └─ retour (5)
  ├─ Wallet (2) → Pass detail (3) → History (4)
  └─ Compte (2) → Identity edit (3)
```

### Clics moyens par tâche

| Tâche | Clics | Retours |
|-------|-------|---------|
| Créer événement | 9–17 | 0–8 |
| Voir invitations | 4 | 1 |
| Scanner (sans lien) | 3+ | 1 |
| Commissions partenaire | 3–5 | 2 |
| Modifier profil public | 3 | 1 |
| Lookup pass (public) | 2 | 0 |

---

## 3. Hub navigation (MotherCardHubNav)

**12 chips horizontales** + scroll

| Module | Route segment | Clics depuis hub |
|--------|---------------|------------------|
| Aperçu | index | 0 |
| Invitations | invitations | 1 |
| Billets | billets | 1 |
| Participants | participants | 1 |
| Badges | badges | 1 |
| Pass digitaux | pass-digitaux | 1 |
| Équipe | equipe | 1 |
| Scanner | scanner-share | 1 |
| Wallet | wallet | 1 |
| Partenaires | partenaires | 1 |
| Statistiques | statistiques | 1 |
| Paramètres | parametres | 1 |
| Studio | studio | 1 (non dans nav) |

### Lourdeur
- **Changement de contexte** : pass-digitaux → wallet tab (sort du hub)
- **Double nav** : chips + portal grid sur même index

**Sévérité : P1**

---

## 4. Stacks cachées

### Finance (`/(tabs)/finance/`)
- index, transactions, retraits, partenaire
- Accès : deep link, quick action accueil, wallet cards
- **Pas dans tab bar** — dette navigation

### Scanner (`/(tabs)/scanner`)
- Production scanner dashboard
- Accès : role guard, quick action

**Sévérité : P1**

---

## 5. Public stack

| Route | Liée depuis UI ? |
|-------|------------------|
| `/public` | Oui (landing) |
| `/public/access` | Oui |
| `/public/ticket` | Oui |
| `/public/pass` | **NON** |
| `/public/scanner` | Lien token |
| `/public/profile/[slug]` | Compte seulement |
| `/public/partner` | Accueil |
| `/public/team` | ? |

**Routes orphelines = dette navigation**

**Sévérité : P1**

---

## 6. Auth flow

```
index → auth/enter → auth/verify → auth/password → (tabs)
         1              2               3
```

**3 écrans minimum** — acceptable mais sans skip social login.

**Sévérité : P2**

---

## 7. Retours arrière problématiques

| Scénario | Problème |
|----------|----------|
| Hub module → wallet tab | Perte contexte hub |
| Wizard step 7 → 3 | Long back stack |
| Public → auth → tabs | Perte URL public |
| Studio → back | Hors hub nav |

**Sévérité : P1**

---

## 8. Route guards

**`RouteGuard`**, **`useTabRouteProtection`**

- Scanner/finance protégés par capabilities
- Bon pattern mais **masque** au lieu de **guider**

**Sévérité : P2**

---

## 9. Navigation lourde — TOP zones

| Zone | Score lourdeur (1–10) |
|------|----------------------|
| Hub index scroll | **9** |
| Wizard 8 steps | **8** |
| MotherCardHubNav 12 chips | **7** |
| Finance discovery | **7** |
| Auth 3-step | **5** |
| Public lookup | **2** ✅ |

---

## Recommandations navigation (audit)

1. **P0** — Hub index : réduire scroll (portal first)
2. **P0** — Scanner : tab visible pour rôles staff
3. **P1** — Finance : fusionner dans Wallet avec sous-nav claire
4. **P1** — Studio dans MotherCardHubNav
5. **P1** — Supprimer ou lier `/public/pass`
6. **P2** — Wizard : mode « express » 4 steps
