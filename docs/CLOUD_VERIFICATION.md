# CLOUD VERIFICATION — Phase 0.5

**Date :** 2025-06-01  
**Projet :** `njucvyxucacgiztaczkn`  
**Commande :** `npm run supabase:verify:create-experience`

---

## Résultat global : **FAIL**

| Test | Résultat | Détail |
|------|----------|--------|
| RPC accessible | **FAIL** | Script non exécuté — `SUPABASE_SERVICE_ROLE_KEY` absente |
| RPC exécutable | **FAIL** | Bloqué avant appel réseau |
| Signature 16 params | **PASS** | Code client + migration 034 alignés (audit statique) |
| Retour valide (create + publish) | **FAIL** | Non testé en live |

---

## Exécution

```
> npm run supabase:verify:create-experience
Manque VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY ou SUPABASE_SERVICE_ROLE_KEY
```

### Variables `.env`

| Variable | État |
|----------|------|
| `VITE_SUPABASE_URL` | ✅ Présente (40 chars) |
| `VITE_SUPABASE_ANON_KEY` | ✅ Présente (46 chars) |
| `SUPABASE_SERVICE_ROLE_KEY` | ❌ **Absente** |
| `TEST_USER_EMAIL` | ❌ Absente (défaut script : `organisateur@invora.test`) |
| `TEST_USER_PASSWORD` | ❌ Absente (défaut script : `InvoraTest2026!`) |

---

## Migrations (complément — validé via CLI)

```
npx supabase migration list --linked
→ 35/35 migrations Local = Remote
→ 20250601000033 ✅
→ 20250601000034 ✅
→ 0 pending
```

Le schéma cloud est synchronisé. Seul le **test fonctionnel RPC** est en échec.

---

## Procédure de passage en PASS

1. Dashboard Supabase → Settings → API → copier **service_role** dans `.env` :
   ```
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```
2. Créer l'utilisateur test (voir `docs/TEST_USER_AUTH.md`) :
   ```bash
   npm run auth:create-test-user
   ```
3. Relancer :
   ```bash
   npm run supabase:verify:create-experience
   ```
4. Sortie attendue :
   ```
   OK create_experience + publish_experience
   ```

---

## Verdict

| Critère Phase 0.5 | Statut |
|-------------------|--------|
| Cloud validé (test RPC) | **FAIL** |
| Schéma migrations | **PASS** |
