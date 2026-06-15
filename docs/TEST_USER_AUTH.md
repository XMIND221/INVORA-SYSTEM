# Utilisateur de test — sans confirmation email

## Projet Supabase à utiliser (important)

L’app locale (`.env`) pointe vers :

**`njucvyxucacgiztaczkn`** → `https://njucvyxucacgiztaczkn.supabase.co`

Si le Dashboard affiche une autre ref dans l’URL (ex. `xovtwpowewsekesgrygq`), vous êtes sur **un autre projet**. Les utilisateurs créés là ne pourront **pas** se connecter dans l’app.

- Bon projet : [Users njucvyxucacgiztaczkn](https://supabase.com/dashboard/project/njucvyxucacgiztaczkn/auth/users)
- Vérifiez en haut du Dashboard que la ref correspond à `njucvyxucacgiztaczkn`

Les migrations INVORA (`npm run supabase:db:push`) ont été poussées sur **njucvyxucacgiztaczkn**, pas sur un second projet « Invora ».

## 1. Désactiver les emails de confirmation (Dashboard)

1. [Supabase Dashboard — bon projet](https://supabase.com/dashboard/project/njucvyxucacgiztaczkn/auth/providers)
2. **Authentication** → **Providers** → **Email**
3. Désactiver **「Confirm email」** / **Enable email confirmations** → **Save**

Les inscriptions via `/auth` ne consommeront plus le quota d’emails.

## 2. Créer un compte via le Dashboard (sans script)

1. **Authentication** → **Users** → **Add user** → **Create new user**
2. Email : `organisateur@invora.test`
3. Password : `InvoraTest2026!`
4. Cocher **Auto Confirm User** (équivalent « pas de mail de confirmation »)
5. **Create user**

Le profil `public.profiles` est créé automatiquement (trigger `on_auth_user_created`).

Pour le rôle organisateur, SQL Editor :

```sql
UPDATE public.profiles
SET primary_role = 'organisateur', full_name = 'Test Organisateur'
WHERE email = 'organisateur@invora.test';
```

## 3. Créer un compte via script (optionnel)

Dans `.env` (ne pas commiter) :

```
VITE_SUPABASE_URL=https://njucvyxucacgiztaczkn.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...   # ou clé anon JWT — API Keys
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...     # création user script (secret, jamais dans le front)
```

Puis :

```bash
npm run auth:create-test-user
```

Compte par défaut :

| Champ | Valeur |
|-------|--------|
| Email | `organisateur@invora.test` |
| Mot de passe | `InvoraTest2026!` |
| Rôle | `organisateur` |

Personnaliser :

```bash
node scripts/create-test-user.mjs mon@email.com MonMotDePasse123 organisateur
```

L’utilisateur est créé avec **email déjà confirmé** (`email_confirm: true`) — connexion immédiate sur `/auth`.

## 4. Connexion

1. `npm run dev`
2. Ouvrir `/auth`
3. **Connexion** (pas inscription) avec les identifiants ci-dessus

### Erreur « Email ou mot de passe incorrect »

| Cause | Solution |
|-------|----------|
| Utilisateur **jamais créé** dans Supabase | Dashboard → Users → Add user + **Auto Confirm** |
| Mauvais mot de passe | Réinitialiser dans Users → ⋮ → Reset password |
| **Mauvais projet Supabase** (URL `xovtwpowewsekesgrygq` ≠ `njucvyxucacgiztaczkn`) | Ouvrir le projet lié au `.env` ou mettre à jour `.env` + clés API |
| Compte sur un autre projet | Créer l’user sur **njucvyxucacgiztaczkn** |
| Confirm email encore actif | Auto Confirm ou désactiver Confirm email |

Vérifier dans **Authentication → Users** que `organisateur@invora.test` apparaît bien dans la liste.
