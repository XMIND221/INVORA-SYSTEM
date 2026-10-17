# Sauvegardes et restauration INVORA

Les données métier sont dans le projet Supabase `njucvyxucacgiztaczkn`. Une sauvegarde n’est valide que si une restauration a été testée.

## Sauvegarde quotidienne

1. Tableau de bord Supabase → **Database → Backups**.
2. Vérifier que le PITR (Point-in-Time Recovery) est actif sur le plan.
3. Noter la dernière heure de snapshot réussie.

Les secrets (PayTech, WhatsApp, service role) ne sont pas dans la base : ils restent dans **Project Settings → Edge Functions / Secrets**. Les conserver hors Git.

## Test de restauration (contrôlé)

À faire hors production, ou sur un projet clone, au moins une fois par trimestre :

1. Créer un projet Supabase de test.
2. Restaurer le snapshot (ou `supabase db dump` + restore) vers ce projet.
3. Vérifier :
   - un organisateur peut se connecter ;
   - un événement publié est lisible ;
   - un crédit / un billet test n’est pas dupliqué ;
   - les politiques RLS refusent l’accès à un autre compte.
4. Documenter la date du test et le résultat.

## Si la base disparaît

1. Restaurer le dernier PITR vers un nouveau projet, ou le snapshot le plus récent.
2. Recréer les secrets Edge (PayTech, WhatsApp, Resend) — jamais depuis le code.
3. Pointer `EXPO_PUBLIC_SUPABASE_URL` / `VITE_SUPABASE_URL` vers le projet restauré **après** validation.
4. Relancer `invite-distribute` et `notification-dispatch` sur le nouveau ref.
5. Vérifier un paiement test et un scan avant de rouvrir le public.

Ne jamais restaurer un dump sur la production sans gel des webhooks PayTech (sinon un IPN rejoué peut recréditer si l’idempotence n’est pas encore réappliquée).
