# HUB STATUS — Phase 0.5

**Navigation :** `MotherCardHubNav` → `lib/mother-card.ts` → `MOTHER_CARD_HUB_SECTIONS`  
**Route racine :** `apps/mobile/app/(tabs)/evenements/[id]/index.tsx`

---

## Sections MotherCardHubNav

| Section | Route | Statut | Données | Notes |
|---------|-------|--------|---------|-------|
| **Aperçu** | `index.tsx` | ✅ Réelle | `useExperienceHub` — KPI, finance, scanner, team | Hub principal |
| **Invitations** | `invitations.tsx` | ⚠️ Partielle | Texte + lien wallet | Pas de liste invitations RPC |
| **Billets** | `billets.tsx` | ⚠️ Partielle | Texte + lien finance | Pas de CRUD ticket_types UI |
| **Équipe** | `equipe.tsx` | ✅ Réelle | `event-team.service` — dashboard, membres, annonces | Complet |
| **Scanner** | `scanner-share.tsx` | ✅ Réelle | `event-scanner-share.service` | Partage staff + devices |
| **Wallet** | `wallet.tsx` | ✅ Réelle | `useExperienceHub` finance + KPI | Données RPC |
| **Statistiques** | `statistiques.tsx` | ✅ Réelle | `useExperienceHub` — inviter/vendre/finance | KPI temps réel |
| **Supports** | `studio.tsx` | ✅ Réelle | `creative.service` — variants, kit | Creative Engine 033 |
| **Paramètres** | `parametres.tsx` | 🔶 Stub | Texte statique | Pas d'édition event |

---

## Section hors nav (existe)

| Écran | Route | Statut |
|-------|-------|--------|
| Partenaires | `partenaires.tsx` | ⚠️ Partielle — `fetchEventPartnerSummary` |
| Invitations (dup nav) | via hub index modules | Réelle dans index |

---

## Routes hub complètes

```
evenements/[id]/
  index.tsx          → Aperçu (REAL)
  invitations.tsx    → PARTIAL
  billets.tsx        → PARTIAL
  equipe.tsx         → REAL
  scanner-share.tsx  → REAL
  wallet.tsx         → REAL
  statistiques.tsx   → REAL
  studio.tsx         → REAL
  parametres.tsx     → STUB
  partenaires.tsx    → PARTIAL (hors nav)
```

---

## Flux hub post Mother Card

1. Wizard crée + publie → redirect hub `evenements/[id]/`
2. Draft existant → CTA « Créer la Mother Card » → wizard `create/publish` (plus d'activation RPC directe)
3. `MotherCardHubNav` filtre billets/invitations selon universe

---

## Dette hub (Phase 1+)

- Alléger `index.tsx` — KPI dupliqués dans statistiques/wallet
- Compléter invitations/billets avec RPC dédiées
- Paramètres → brancher `update_experience`
- Ajouter partenaires à `MOTHER_CARD_HUB_SECTIONS` ou fusionner dans index
