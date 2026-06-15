# Supabase Auth — « email rate limit exceeded »

## Source exacte

L’erreur vient **du quota d’emails transactionnels Auth** de Supabase, pas du code métier INVORA.

| Élément | Détail |
|---------|--------|
| **Déclencheur** | `supabase.auth.signUp()` avec **Confirm email** activé |
| **Chaque inscription** | 1 email de confirmation envoyé par Supabase |
| **Code API typique** | `over_email_send_rate_limit` |
| **HTTP** | `status: 429` |
| **Message** | `email rate limit exceeded` |

## Limites Supabase (indicatif)

- **Plan gratuit** : quota très bas sur les emails Auth (ordre de grandeur : quelques emails / heure — vérifier [Auth rate limits](https://supabase.com/docs/guides/platform/going-into-prod#auth-rate-limits)).
- **Tests répétés** : plusieurs clics sur « Créer le compte » = plusieurs emails = rate limit rapide.

## Vérifications INVORA (implémentées)

1. **Un seul `signUp()`** par soumission — garde `submitLockRef` + `tryAcquireAuthSubmitLock()`.
2. **Bouton désactivé** pendant `busy` (`disabled` + `pointer-events-none`).
3. **Cooldown client 90s** par email après un signUp réussi (évite double-clic).
4. **Logs console** :
   ```
   [INVORA Auth] signUp
   error.code: over_email_send_rate_limit
   error.message: email rate limit exceeded
   error.status: 429
   ```

## Dev : éviter le rate limit

1. **Dashboard** → Authentication → Providers → Email  
   - Désactiver **Confirm email** en développement (inscription sans email).
2. Ou utiliser des emails alias (`test+1@…`, `test+2@…`) avec parcimonie.
3. **SMTP custom** (Resend, etc.) dans Auth → augmente les quotas selon le plan.

## Ce qui ne cause pas le rate limit

- `signInWithPassword` (pas d’email envoyé par défaut).
- Re-renders React seuls (sans nouveau clic).
- `AuthProvider` / `getSession` (pas d’email).

## Diagnostic

Ouvrir la console (F12) → onglet **Console** → filtrer `INVORA Auth` après une inscription échouée.
