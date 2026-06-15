# PHASE 12D-CRITICAL — Rapport forensique : flux de publication

Date : 2026-06-01  
Symptôme : bouton « Publication… » puis retour à « Publier l’expérience » sans toast, sans redirection, expérience absente de la liste.

---

## 1. Chaîne d’exécution (clic → fin)

| Étape | Fichier | Fonction / élément |
|-------|---------|-------------------|
| UI | `src/pages/lovable/CreerPage.tsx` | `<button onClick={handlePublishClick}>` ligne ~351 — libellé « Publier l’expérience » / « Publication… » |
| État | `CreerPage.tsx` | `useState(publishing)`, `useAuth()`, `useEventStore()`, `useQueryClient()` |
| Validation UI | `CreerPage.tsx` | `validatePublication()` via `publishCheck` (titre, universe, visibility, startsAt si public) |
| Orchestration | `src/features/studio/publish-studio-experience.ts` | `publishStudioExperience()` |
| Moteur | `src/features/event-engine/index.ts` | `createExperienceFromDraft()` / `publishExperienceFromDraft()` |
| Supabase | `src/services/events.service.ts` | `rpcCall('create_experience')` puis `rpcCall('publish_experience')` |
| RPC SQL | `supabase/migrations/20250601000011_source_of_truth_events.sql` | `create_experience`, `publish_experience` |
| Upload image | `publish-studio-experience.ts` | `scheduleCoverUpload()` — **après** succès, non bloquant |
| Liste | `src/hooks/useOrganizerEvents.ts` | React Query `['organizer-events', userId]` → `getOrganizerEvents()` |
| Navigation | `CreerPage.tsx` | `navigate(lovableEventHub(event.id))` → `/evenements/:id` |
| Garde | `src/components/lovable/ExperienceRouteGuard.tsx` | `canAccessEvent(eventId)` via cache `organizerEvents` |

**React Query mutations :** aucune mutation dédiée à la publication — uniquement invalidation/refetch de `organizer-events` après succès (ajouté dans le correctif).

---

## 2. Retours silencieux identifiés (avant correctif)

| Fichier | Condition | Comportement | Message utilisateur |
|---------|-----------|--------------|---------------------|
| `CreerPage.tsx` | `if (publishing) { setPublishing(false); }` puis continue | Réinitialisait l’état sans `return` — course possible | Aucun |
| `CreerPage.tsx` | `useEffect` timeout 15s | `setPublishing(false)` + toast timeout | Masquait l’erreur réelle (supprimé) |
| `CreerPage.tsx` | Bouton actif si `!publishCheck.canPublish` | Clic possible avec blocage validation | Toast seulement si branche atteinte |
| `ExperienceRouteGuard.tsx` | `!canAccessEvent(eventId)` après navigate | Redirection **accueil** (pas hub) | Aucun toast — perçu comme « pas de redirection hub » |
| `publish-studio-experience.ts` | `scheduleCoverUpload` catch | `console.warn` uniquement | N/A (post-succès) |
| `events.service.ts` | Stub retourné sans `getEvent` | Succès client même si RPC échoue… | N/A si RPC throw (normal) |

---

## 3. Vérification Supabase

### Requêtes exécutées (chemin nominal)

1. **RPC `create_experience`**
   - Tables : `events` (INSERT, status=`draft`, `organizer_id=auth.uid()`), `event_metrics`, `event_roles`, `audit_logs`
   - Policies : fonction `SECURITY DEFINER` — pas d’INSERT direct client
   - Échecs possibles : `auth_required`, `invalid_title` (titre &lt; 2 car.), **CHECK `capacity > 0`** si `p_capacity = 0`

2. **RPC `publish_experience`**
   - Table : `events` UPDATE `status='published'`
   - Échec : `invalid_status_transition` si status ∉ (`draft`, `scheduled`)
   - Échec : `forbidden` si pas organisateur

3. **Upload image** : Storage via `uploadStudioCover` — **non appelé avant RPC** (arrière-plan)

4. **Lecture liste** : `SELECT events, event_metrics` WHERE `organizer_id = :userId` — policy `events_select` (orga = `auth.uid()`)

### Cause racine confirmée (production)

**RPC `create_experience` — PostgreSQL 42883**

```text
function gen_random_bytes(integer) does not exist
```

- Fichier : `supabase/migrations/20250601000011_source_of_truth_events.sql` ligne **50**
- Correctif : `supabase/migrations/20250601000018_fix_create_experience_gen_random.sql`
- Détail : `PHASE12D_FIX_CREATE_EXPERIENCE_RPC.md`

### Autres causes possibles (impact symptôme)

**A. Échec RPC après timeout ou erreur Postgres (ex. `capacity = 0`)**

- Le studio envoyait `capacity: 0` (input numérique vidé → `Number(...) || 0`).
- Violation : `capacity INTEGER CHECK (capacity IS NULL OR capacity > 0)` sur `events`.
- Le RPC `create_experience` **échoue** → exception → `finally` remet `publishing` à false.
- L’utilisateur voit le bouton revenir ; le toast pouvait être peu visible ou message PostgREST peu explicite.

**B. Création OK + `publish_experience` en échec**

- Brouillon créé en base (`status=draft`) mais pas publié.
- Liste « Mes expériences » : visible section **Brouillons**, pas « Publiées » → perçu comme « rien créé ».

**C. Succès client + garde d’accès (cache stale)**

- `ExperienceRouteGuard` utilise `organizerIds` issu de React Query **non invalidé** après publication.
- `canAccessEvent(newId) === false` → redirect `/accueil` au lieu du hub.
- Interprété comme échec / absence de redirection vers l’expérience.

---

## 4. Rapport final (format demandé)

### Fichier fautif

- **Principal UI :** `src/pages/lovable/CreerPage.tsx`
- **Orchestration :** `src/features/studio/publish-studio-experience.ts`
- **Données :** `src/services/events.service.ts` (`draftToCreateInput`)
- **Accès post-nav :** `src/components/lovable/ExperienceRouteGuard.tsx` (cache)

### Fonction fautive

- `handlePublishClick` (gestion d’état / absence refetch cache)
- `draftToCreateInput` (envoi `capacity: 0`)
- `publishStudioExperience` (double étape create + publish sans message si publish seul échoue)
- `useAccountExperiences` → `canAccessEvent` (liste stale)

### Cause racine

1. **`p_capacity = 0`** → rejet SQL CHECK sur `events.capacity`.
2. **`publish_experience`** peut échouer après create (`invalid_status_transition`, `forbidden`, session).
3. **Cache `organizer-events` non rafraîchi** avant navigation → garde refuse l’accès au hub.
4. **Timeout 15s UI** masquait la cause (retiré).

### Impact

- Aucune ligne publiée visible si create échoue.
- Brouillon seul si publish échoue (liste filtre par status).
- Hub inaccessible si garde + cache stale même après succès RPC.

### Correction appliquée

1. `capacity` : envoyé **uniquement si &gt; 0** (`draftToCreateInput` + `sanitizeDraftForPublish`).
2. `coverUrl` blob exclu du RPC create.
3. Erreur explicite si `publish_experience` échoue après create (id brouillon dans le message).
4. Logs `[PUBLISH] CLICK` … `SUCCESS` + `[PUBLISH ERROR]` sur chaque catch/RPC.
5. `toast.error(message)` systématique dans `handlePublishClick`.
6. **Invalidation + refetch** `['organizer-events', userId]` avant `navigate`.
7. Hub direct : `lovableEventHub` → `/evenements/:id`.
8. Suppression du timeout UI 15s.
9. Bouton désactivé si `!publishCheck.canPublish`.
10. `if (publishing) return` + toast au lieu de reset silencieux.

### Vérification (à faire manuellement)

1. Console : enchaînement `[PUBLISH] CLICK` → `VALIDATION OK` → `BEFORE CREATE` → `AFTER CREATE` → `BEFORE REDIRECT` → `SUCCESS`.
2. Network : `create_experience` puis `publish_experience` (200).
3. `/evenements` : expérience en **Publiées** (ou brouillon si publish a échoué — toast d’erreur obligatoire).
4. Redirection vers `/evenements/:id` (hub).
5. Bouton ne repasse à « Publier » qu’après erreur **avec toast** ou après succès + navigation.

---

## 5. Instrumentation temporaire (active)

```
[PUBLISH] CLICK
[PUBLISH] VALIDATION OK
[PUBLISH] BEFORE CREATE
[PUBLISH] AFTER CREATE
[PUBLISH] BEFORE REDIRECT
[PUBLISH] SUCCESS
[PUBLISH ERROR] …
```

Retirer ces logs une fois la QA validée en production.
