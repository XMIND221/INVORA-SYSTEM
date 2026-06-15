# Fix RPC `create_experience` — erreur 42883 `gen_random_bytes`

## Cause racine

| Champ | Valeur |
|-------|--------|
| Erreur SQL | `function gen_random_bytes(integer) does not exist` |
| Code PostgreSQL | `42883` |
| RPC | `create_experience` |
| Fichier migration | `supabase/migrations/20250601000011_source_of_truth_events.sql` |
| Ligne fautive | **50** (slug) — aussi **206** dans `duplicate_experience` |

L’extension `pgcrypto` n’est pas disponible (ou `gen_random_bytes` hors `search_path`) sur la base Supabase distante, alors que `gen_random_uuid()` est supporté.

## Ancienne version (ligne 50)

```sql
v_slug := lower(regexp_replace(trim(p_title), '[^a-zA-Z0-9]+', '-', 'g')) || '-' || substr(encode(gen_random_bytes(4), 'hex'), 1, 8);
```

## Nouvelle version (ligne 50)

```sql
v_slug := lower(regexp_replace(trim(p_title), '[^a-zA-Z0-9]+', '-', 'g'))
  || '-'
  || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
```

## Déploiement

**Statut : appliqué** sur `njucvyxucacgiztaczkn` via `supabase db push` (migration `20250601000018_fix_create_experience_gen_random.sql`).

Pour re-pousser ou autre environnement :

```bash
npm run supabase:db:push
```

Vérification locale (nécessite `.env` complet) :

```bash
npm run supabase:verify:create-experience
```

## Fonction `create_experience` complète (après correctif)

Voir `supabase/migrations/20250601000018_fix_create_experience_gen_random.sql`.

## Vérification obligatoire

1. Publier une expérience test depuis `/creer`.
2. Network : `create_experience` → **200**, pas de 42883.
3. Table `events` : nouvelle ligne, `id` UUID, `slug` suffixé 8 caractères hex.
4. `publish_experience` → status `published`.
5. Redirection `/evenements/:id` + entrée dans **Mes expériences**.

## Preuve SQL (dashboard)

```sql
SELECT id, slug, title, status, organizer_id, created_at
FROM public.events
ORDER BY created_at DESC
LIMIT 5;
```
