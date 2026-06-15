# CLOUD ALIGNMENT — Phase PRE-1

**Date :** 2025-06-01  
**Projet Supabase :** `njucvyxucacgiztaczkn`  
**Périmètre :** Repo local ↔ Supabase Cloud (aucune modification d'écran)

---

## 1. Commandes exécutées

| Commande | Résultat | Détail |
|----------|----------|--------|
| `npm run supabase:db:push` | ✅ Succès | Migrations `033` et `034` appliquées sur le cloud |
| `npx supabase migration list --linked` | ✅ Succès | 35 migrations locales = 35 migrations distantes |
| `npm run supabase:verify:create-experience` | ❌ Bloqué | `SUPABASE_SERVICE_ROLE_KEY` absente du `.env` |
| `node scripts/probe-create-experience-anon.mjs` | ❌ Bloqué | Utilisateur test introuvable (`Invalid login credentials`) |

---

## 2. État des migrations

### Avant push (audit initial)

```
20250601000033 | (vide)   ← NON APPLIQUÉE sur cloud
20250601000034 | (vide)   ← NON APPLIQUÉE sur cloud
```

### Après `supabase db push`

```
20250601000033 | 20250601000033 | creative_engine.sql
20250601000034 | 20250601000034 | experience_creator_v2.sql
```

**Total :** 35 fichiers locaux, 35 appliqués sur remote, **0 migration pending**.

### Migrations critiques

| Migration | Fichier | Contenu clé | Cloud |
|-----------|---------|-------------|-------|
| **033** | `20250601000033_creative_engine.sql` | Creative engine, colonnes `events.creative_*`, RPC `get_creative_studio` | ✅ |
| **034** | `20250601000034_experience_creator_v2.sql` | Suppression surcharges `create_experience`, signature unique 16 params, `seed_event_access_types` | ✅ |

**NOTICE lors du push 034 :** colonnes `creative_category`, `selected_variant_id`, etc. déjà présentes (idempotent) — pas d'erreur SQL bloquante.

---

## 3. Divergence local ↔ cloud

| Élément | Local | Cloud | Statut |
|---------|-------|-------|--------|
| Schéma migrations | 35 | 35 | ✅ ALIGNÉ |
| `create_experience` signature | 16 params (034) | 16 params (034 poussée) | ✅ ALIGNÉ (schéma) |
| Test fonctionnel RPC | Script 16 params | Non exécuté (credentials) | ⚠️ PARTIEL |
| Edge Functions | Définies localement | Non vérifiées dans PRE-1 | ⚠️ HORS SCOPE |

---

## 4. Configuration `.env`

| Variable | Présence | Impact |
|----------|----------|--------|
| `VITE_SUPABASE_URL` | ✅ Définie | CLI link OK |
| `VITE_SUPABASE_ANON_KEY` | ✅ Définie | Probe anon possible |
| `SUPABASE_ACCESS_TOKEN` | ✅ Définie | `migration list` / `db push` OK |
| `SUPABASE_SERVICE_ROLE_KEY` | ❌ **Absente** | `verify-create-experience-rpc.mjs` bloqué |
| `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` | Non configurés | Probe anon échoue (credentials invalides) |

---

## 5. Signature `create_experience` (Cloud attendu post-034)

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

La migration 034 supprime explicitement toutes les surcharges antérieures (cause historique `PGRST202`).

---

## 6. Actions requises avant validation complète

1. Ajouter `SUPABASE_SERVICE_ROLE_KEY` au `.env` racine (Dashboard → Settings → API).
2. Créer ou configurer l'utilisateur test : `npm run auth:create-test-user` (voir `docs/TEST_USER_AUTH.md`).
3. Relancer :
   ```bash
   npm run supabase:verify:create-experience
   ```
4. Confirmer sortie : `OK create_experience + publish_experience`.

---

## 7. Verdict Cloud

| Critère | Statut |
|---------|--------|
| Migrations 033/034 appliquées | ✅ ALIGNÉ |
| Aucune migration pending | ✅ ALIGNÉ |
| Aucune erreur SQL au push | ✅ ALIGNÉ |
| Divergence schéma local/cloud | ✅ ALIGNÉ |
| Test RPC fonctionnel | ⚠️ PARTIEL (credentials manquants) |

**Verdict global Cloud : PARTIEL** — schéma synchronisé, test end-to-end RPC non validé.
