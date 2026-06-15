# MOTHER CARD CANON — Phase 0.5

---

## Modèle retenu (unique)

```
Wizard (8 étapes)
    ↓
Créer la Mother Card  [useCreateMotherCard]
    ↓
create_experience (16) + publish_experience + provisioning backend
    ↓
Hub événementiel  [evenements/[id]/]
```

**Rejeté :** `Draft → Activation hub → Hub` (chemin parallèle supprimé Phase 0.5).

---

## Chaîne canonique

| Étape | Composant | Action |
|-------|-----------|--------|
| 1 | `evenements/create/*` | Wizard 8 steps, draft local |
| 2 | `create/publish.tsx` | Bouton « Créer la Mother Card » |
| 3 | `useCreateMotherCard` | Mutation React Query |
| 4 | `mother-card.service.ts` | `createMotherCard(draft, organizerId)` |
| 5 | `experience-publish.service.ts` | `publishExperienceFromMobile` |
| 6 | `experience.service.ts` | `rpcCreateExperience` + `rpcPublishExperience` |
| 7 | Backend 034 | `seed_event_access_types`, statut `published` |
| 8 | `evenements/[id]/index.tsx` | Hub Mother Card |

---

## Changements Phase 0.5

| Avant | Après |
|-------|-------|
| Hub draft → `hub.publish` → `rpcPublishExperience` seul | Hub draft → `complete_mother_card` → redirect wizard `create/publish` |
| `useExperienceHub.publish` mutation | **Supprimée** |
| `event-hub-action` kind `publish` | Remplacé par `complete_mother_card` |
| Label « Activer la Mother Card » | « Créer la Mother Card » |

---

## Provisioning automatique (backend)

Défini dans `lib/mother-card.ts` → `MOTHER_CARD_AUTO_PROVISION` :

- Hub événementiel
- Wallet
- QR sécurisés
- Supports
- Rôles
- Accès

---

## Legacy restant (Phase 1 — suppression)

| Symbole | Fichier | Action Phase 1 |
|---------|---------|----------------|
| `usePublishExperience` | `hooks/usePublishExperience.ts` | Supprimer (0 imports) |
| `publishExperienceFromDraft` (web) | `event-engine` | Garder si studio ; aligné 16 params |
| Docs PRE-1 obsolètes | `MOTHER_CARD_ALIGNMENT.md` | Référencer ce canon |

---

## Verdict

**Mother Card = 1 seul flux** ✅ (Wizard → Mother Card → Hub)
