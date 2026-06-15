# MOTHER CARD AUDIT V2 — INVORA

**Date :** 2025-06-01  
**Question centrale :** La Mother Card est-elle **réellement** le centre du système ?

---

## Verdict

**Oui à la création. Partiellement à l’exploitation. Non à la distribution.**

| Phase | Mother Card = centre ? | Score |
|-------|------------------------|-------|
| Création (wizard) | ✅ Oui | 8/10 |
| Publication | ✅ Oui (RPC canon) | 7/10 |
| Hub post-publish | ⚠️ Partiel | 5/10 |
| Distribution | ❌ Gadget / preview | 4/10 |
| Identité visuelle | ✅ Variants + supports | 7/10 |

---

## 1. Canon technique (vérifié)

```
Wizard (ExperienceCreateContext)
  → useCreateMotherCard
  → mother-card.service
  → publishExperienceFromMobile (16 params)
  → Hub /evenements/[id]
```

**Sources :** `lib/mother-card.ts`, `hooks/useCreateMotherCard.ts`, `services/mother-card.service.ts`

### 12 sections Hub
`apercu`, `invitations`, `billets`, `participants`, `badges`, `pass-digitaux`, `equipe`, `scanner`, `wallet`, `partenaires`, `statistiques`, `parametres`

+ **Studio** (`studio.tsx`) — **hors navigation canon**

**Sévérité : P1 (studio orphelin)**

---

## 2. Mother Card comme centre opérationnel

### Ce qui confirme le centre
- Titre hub : « Mother Card · Centre opérationnel »
- `MotherCardHubNav` sur chaque module
- `motherCardHubTitle()` universe-aware
- KPI + portal stats depuis `useExperienceHub`

### Ce qui affaiblit le centre
| # | Problème | Impact |
|---|----------|--------|
| 1 | Index = Event OS dashboard, pas Mother Card portal | Narratif dilué |
| 2 | Event Intelligence ≠ Mother Card DNA | Deux produits sur 1 écran |
| 3 | Studio créatif hors nav | Supports déconnectés |
| 4 | Wizard step 5 lock inviter | Mother Card VENDRE incohérente |

---

## 3. Publication

### Forces
- `publishExperienceFromMobile` — auto-provision invitations, tickets, badges, passes
- Preview step avec `MotherCardVisual` + `LiveSupportRender`
- Validation par étape

### Faiblesses
- `SmartDistributionPanel` en preview avec `eventId: 'preview'`
- Pas de confirmation post-publish type « votre Mother Card est live »
- Distribution réelle = partage manuel (copy link)

**Sévérité : P1**

---

## 4. Distribution

| Canal | État | Mother Card centric ? |
|-------|------|----------------------|
| Lien slug | ✅ | Oui |
| QR événement | Partiel | Hub scanner-share |
| Smart Distribution panel | UI seule | Non — pas d’envoi |
| Email/SMS batch | RPC existe ? | Non exposé mobile |
| Partenaires | Hub résumé | Pas de flux distribution |

**Verdict distribution :** Mother Card **génère** les assets mais ne **orchestre** pas la mise en circulation.

**Sévérité : P0 (distribution = trou produit)**

---

## 5. Univers INVITER vs VENDRE

| Aspect | INVITER | VENDRE |
|--------|---------|--------|
| Hub modules filtrés | ✅ | ✅ (modules vendre) |
| Wizard universe | Forcé inviter step 5 | **❌ Cassé** |
| Quote pricing | RPC inviter | ? |
| Wallet hub | Inviter ops | Vendre ops |

**Mother Card VENDRE n’est pas un produit mobile complet aujourd’hui.**

**Sévérité : P0**

---

## 6. Relation Hub ↔ Expériences liste

- Liste = `ExperienceRowCard` + next action
- Hub = détail opérationnel
- **Pas de Mother Card thumbnail** sur la liste (cover seulement)

**Opportunité :** la Mother Card devrait être reconnaissable partout (mini render).

**Sévérité : P2**

---

## 7. Comparaison concurrence

| Capability | Eventbrite | INVORA Mother Card |
|------------|------------|-------------------|
| Create event | Rapide | Riche mais long |
| Brand kit | Limité | **Fort** (variants) |
| Ops hub | Séparé | **Intégré** (12 modules) |
| Distribution | Email intégré | **Manquant** mobile |
| Ticket design | Template | **Premium** (create) |

---

## Conclusion Mother Card V2

La Mother Card **est le centre à la naissance** (wizard + publish + identité visuelle) mais **perd son statut** sur le hub index (noyée sous Event OS) et **n’achève pas la boucle** distribution → participant.

### Actions prioritaires (audit)
1. **P0** — Hub index = portail Mother Card pur
2. **P0** — VENDRE wizard parity
3. **P1** — Studio dans nav hub
4. **P1** — Distribution actions réelles depuis hub
5. **P2** — Mother Card thumb sur liste expériences
