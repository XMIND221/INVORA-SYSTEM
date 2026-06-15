# CREATE_EXPERIENCE ALIGNMENT — Phase 0.5

**Signature autorisée unique :** 16 paramètres (migration `20250601000034_experience_creator_v2.sql`)

---

## Signature canonique

```sql
create_experience(
  p_title, p_universe, p_visibility,
  p_description, p_location, p_starts_at, p_ends_at,
  p_cover_url, p_capacity,
  p_creative_category, p_location_lat, p_location_lng,
  p_location_place_id, p_location_address,
  p_selected_variant, p_access_types
) → UUID
```

---

## Audit par couche

| Couche | Fichier | Params | Statut |
|--------|---------|--------|--------|
| **RPC Cloud** | migration 034 | 16 | ✅ Canon |
| **Mobile service** | `apps/mobile/services/experience.service.ts` | 16 | ✅ Canon |
| **Mobile publish** | `apps/mobile/services/experience-publish.service.ts` | via service | ✅ Canon |
| **Web service** | `src/services/events.service.ts` | 16 | ✅ Aligné Phase 0.5 |
| **Web types** | `src/types/event.ts` (`ExperienceDraft`) | champs Phase 34 | ✅ Aligné |
| **Web mapper** | `draftToCreateInput()` | 16 | ✅ Aligné |
| **Web engine** | `src/features/event-engine/index.ts` | via events.service | ✅ Aligné |
| **Verify script** | `scripts/verify-create-experience-rpc.mjs` | 16 | ✅ Canon |
| **Probe script** | `scripts/probe-create-experience-anon.mjs` | 16 | ✅ Canon |

---

## Interdits — état post Phase 0.5

| Interdit | Présent ? |
|----------|-----------|
| Ancienne signature 9 params | ❌ Supprimée du Web |
| Fallback legacy PGRST202 silencieux | ❌ Aucun (mobile throw explicite) |
| Wrapper legacy séparé | ❌ Aucun |
| Double mapping divergent | ❌ Mobile + Web → même RPC args |

---

## Flux d'appel

### Mobile (Mother Card)

```
useCreateMotherCard
  → mother-card.service.createMotherCard
    → experience-publish.publishExperienceFromMobile
      → experience.service.rpcCreateExperience (16)
      → experience.service.rpcPublishExperience
```

### Web (Studio Lovable)

```
publish-studio-experience
  → event-engine.createExperienceFromDraft
    → events.service.createExperience (16)
  → event-engine.publishExperienceFromDraft
    → events.service.publishExperience
```

---

## Champs Phase 34 dans `ExperienceDraft` (Web)

```typescript
creativeCategory?: string;
locationLat?: number | null;
locationLng?: number | null;
locationPlaceId?: string;
locationAddress?: string;
selectedVariant?: string;
accessTypes?: Record<string, unknown>;
```

Valeurs optionnelles → `null` côté RPC si absentes (comportement migration 034).

---

## Verdict

**create_experience = 100 % aligné (code)** — en attente validation live cloud (`CLOUD_VERIFICATION.md`).
