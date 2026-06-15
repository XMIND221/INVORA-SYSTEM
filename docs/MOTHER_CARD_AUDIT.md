# Mother Card — Audit architecture (Phase 0)

## Canon actuel

| Artefact | Chemin | Rôle |
|----------|--------|------|
| Concept | `lib/mother-card.ts` | `MOTHER_CARD_AUTO_PROVISION`, `MOTHER_CARD_HUB_SECTIONS` |
| Service | `services/mother-card.service.ts` | `createMotherCard()` |
| Hook | `hooks/useCreateMotherCard.ts` | Mutation React Query |
| UI finale | `create/publish.tsx` | « Créer la Mother Card » |
| Hub cible | `evenements/[id]/index.tsx` | Post-création redirect |
| Nav hub | `components/experience-hub/MotherCardHubNav.tsx` | 9 sections |

## Auto-provision documenté

À la création (`createMotherCard` → `publishExperienceFromMobile`) :

1. Event row + metrics (RPC `create_experience`)
2. Publication (RPC `publish_experience`)
3. Ticket type si VENDRE
4. Redirect hub

**Non automatisé côté client (backend partiel) :**

- Génération PNG/PDF supports (Edge Function Phase 33 — non build)
- Provisioning explicite wallet rows (RLS + publish côté serveur)
- QR batch (post-publish serveur)

## Duplications identifiées

### 1. Double chemin publication

| Chemin | Déclencheur | RPC |
|--------|-------------|-----|
| **Canon** | Wizard step 8 | `create_experience` + `publish_experience` + draft complet |
| **Legacy** | Hub « Activer la Mother Card » sur `draft` | `publish_experience` seul |

**Fichiers legacy :**

- `hooks/useExperienceHub.ts` L94–100 (`publish` mutation)
- `lib/event-hub-action.ts` → `kind: 'publish'`
- `evenements/[id]/index.tsx` bloc `nextBlock`

**Recommandation Phase 1 :** brouillon = Mother Card créée mais non publiée ; supprimer second publish ou renommer en « Republier ».

### 2. Hooks nommés trompeurs

| Hook | Réalité |
|------|---------|
| `useCreateExperience` | Navigation vers wizard — **ne crée rien** |
| `useCreateMotherCard` | Création réelle |
| `usePublishExperience` | @deprecated — doublon exact |

### 3. Route `publish.tsx`

Sémantique legacy. Fichier = écran Mother Card. Renommage `mother-card.tsx` planifié Phase 1.

### 4. Web backend

`src/services/events.service.ts` appelle `create_experience` **9 paramètres**.  
Mobile `experience.service.ts` appelle **16 paramètres** (migration 034).

**Risque :** parité web/mobile cassée jusqu'à alignement.

## Chaîne RPC

```
publishExperienceFromMobile
  ├── rpcCreateExperience (experience.service.ts)
  │     └── create_experience (034: + category, variant, location fields…)
  ├── uploadCoverIfNeeded (cover-upload.service)
  ├── insertTicketTypeIfVendre
  └── rpcPublishExperience
```

## Hub sections vs spec produit

| Spec OS | Implémenté | Nav |
|---------|------------|-----|
| Aperçu | index (surchargé) | oui |
| Supports | studio | oui |
| Invitations | stub | oui |
| Billets | stub | oui |
| Badges | dans LiveSupportRender seulement | non |
| Pass digitaux | public/pass | non |
| Participants | create flow seulement | non |
| Équipe | equipe | oui |
| Scanner | scanner-share | oui |
| Partenaires | partenaires | **hors nav** |
| Wallet | wallet | oui |
| Statistiques | statistiques | oui |
| Paramètres | stub | oui |

## État Mother Card — score Phase 0

| Critère | Statut |
|---------|--------|
| Concept unique | ✅ |
| Un seul hook création (actif) | 🟡 (legacy publish hub) |
| Auto-provision narratif UI | ✅ |
| Auto-provision technique complet | 🟡 |
| Hub comme centre | 🟡 (index trop lourd) |
| Web aligné | ❌ |

## Actions Phase 1

1. Fusionner `event-hub-action` + `event-next-action`
2. Supprimer `usePublishExperience`
3. Clarifier statut `draft` vs `published`
4. Renommer route `publish` → `mother-card`
5. Renommer `useCreateExperience` → `useStartCreateFlow`
6. Ajouter `partenaires` à `MOTHER_CARD_HUB_SECTIONS`
7. Aligner web `create_experience` sur migration 034
