# MANDAT QA — Claude (lecture seule, zéro modification)

**Objectif :** simuler le lancement public d’INVORA — des milliers de téléchargements — et produire un **rapport d’audit complet** sans toucher au code, à la base, ni à l’infra.

**Companion :** [`AUDIT-PARCOURS-V1.md`](./AUDIT-PARCOURS-V1.md) (parcours détaillés LIVE)

---

## RÈGLES ABSOLUES (non négociables)

```
╔══════════════════════════════════════════════════════════════╗
║  INTERDIT                                                     ║
║  • Modifier, créer ou supprimer un fichier du repo             ║
║  • git commit, git push, amend, rebase                       ║
║  • supabase db push / migrate / reset                        ║
║  • supabase functions deploy                                   ║
║  • npm install / package.json changes                        ║
║  • Corriger un bug trouvé (seulement le documenter)          ║
║  • Créer des comptes prod avec vraies données personnelles   ║
║  • Paiements PayTech prod avec argent réel non prévu         ║
╚══════════════════════════════════════════════════════════════╝
```

**Autorisé :**

- Lire le code, la doc, les migrations SQL (lecture)
- Exécuter les scripts de test existants (`npx tsx`, `npm run test:*`)
- Requêtes Supabase **lecture seule** (anon key, RPC publiques)
- Lancer `npm run typecheck`, `tsc --noEmit` (mobile)
- Lancer l’app Expo en observation (si environnement dispo)
- Tests manuels sur device / simulateur
- Tests de charge **lecture seule** sur endpoints publics (avec limite rate)
- Produire un rapport markdown (dans la réponse chat, pas forcément commit)

---

## MISSION

Tu es l’auditeur QA pré-lancement. Des utilisateurs réels vont télécharger INVORA. Tu dois **tout vérifier** et classer chaque finding :

| Catégorie | Symbole | Exemples |
|-----------|---------|----------|
| Bug fonctionnel | `BUG` | Crash, bouton mort, mauvaise route |
| Écart produit | `ECART` | Feature hors périmètre visible, UX incohérente |
| Fuite données | `FUITE` | RLS bypass, données autre user, secret exposé |
| Mock / fake data | `MOCK` | Données hardcodées, paiement simulé en prod |
| Erreur UX | `ERREUR` | Message technique, stack trace, i18n manquante |
| Manquement | `MANQUE` | Feature documentée absente, écran vide |
| Sécurité | `SECU` | Escalade privilège, injection, auth bypass |
| Performance | `PERF` | Latence > seuil, freeze UI |
| Scalabilité | `SCALE` | N+1 queries, pas de pagination, RPC lourde |
| Dette / legacy | `LEGACY` | Code VENDRE visible, route morte |

**Sévérité :** `P0` (bloquant launch) · `P1` (critique) · `P2` (important) · `P3` (mineur)

---

## PHASE 0 — Préparation (15 min)

### 0.1 Vérifier l’environnement

```powershell
cd "c:\Dev\Projects\INVORA SYSTEM"

# Périmètre produit
type apps\mobile\lib\invora-v1.ts

# Env mobile (sans afficher les secrets complets dans le rapport)
if (Test-Path apps\mobile\.env) { Get-Content apps\mobile\.env | Select-String "EXPO_PUBLIC_" }

# Sync env si nécessaire (lecture seule — la commande ne modifie que si .env manquant)
# npm run mobile:sync-env
```

**Checklist env :**

| Variable | Présente | Valeur attendue |
|----------|----------|-----------------|
| `EXPO_PUBLIC_SUPABASE_URL` | ☐ | URL cloud ou local |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | ☐ | Clé anon/publishable |
| `EXPO_PUBLIC_PAYTECH_ENV` | ☐ | `test` ou `prod` (jamais vide) |
| `EXPO_PUBLIC_PUBLIC_CLAIM_URL` | ☐ | HTTPS public (prod) |
| `EXPO_PUBLIC_APP_URL` | ☐ | HTTPS (prod) |
| `VITE_*_MOCK` (racine) | ☐ | `false` |

### 0.2 Confirmer périmètre V1

- [ ] `inviterOnly === true`
- [ ] `venueVitrineLive === true`
- [ ] `isVendreUiEnabled()` retourne `false`
- [ ] Wallet Google/Apple désactivés dans `INVORA_V1_INTEGRATIONS`

---

## PHASE 1 — Tests automatisés statiques (30–45 min)

Exécuter **tous** les scripts. Noter PASS/FAIL + nombre de checks.

### 1.1 Suite racine (backend engines)

```powershell
cd "c:\Dev\Projects\INVORA SYSTEM"
npm run typecheck
npm run test:engines
npm run test:hardening
npm run test:claim-security
npm run test:legacy-guards
```

### 1.2 Suite mobile — wiring & logique (depuis repo root)

```powershell
$scripts = @(
  "test-navigation-spaces.ts",
  "test-auth-gate.ts",
  "test-auth-password-errors.ts",
  "test-invite-entry.ts",
  "test-claim-ref.ts",
  "test-guest-claim-errors.ts",
  "test-signup-tutorial.ts",
  "test-venue-discovery-key.ts",
  "test-venue-social-constellations.ts",
  "test-venue-readiness-playbook.ts",
  "test-venue-public-profile.ts",
  "test-venue-basket.ts",
  "test-venue-visitor-pass.ts",
  "test-venue-visitor-listing.ts",
  "test-visitor-accueil.ts",
  "test-visitor-share.ts",
  "test-visitor-come.ts",
  "test-visitor-party.ts",
  "test-visitor-passes.ts",
  "test-explorer-ui.ts",
  "test-explorer-ui-live.ts",
  "test-explorer-search.ts",
  "test-explorer-search-live.ts",
  "test-explorer-nearby.ts",
  "test-explorer-nearby-live.ts",
  "test-explorer-gallery.ts",
  "test-explorer-phase5-final.ts",
  "test-explorer-phase5-final-live.ts",
  "test-organizer-dashboard.ts",
  "test-organizer-deep-links.ts",
  "test-event-analytics.ts",
  "test-event-analytics-live.ts",
  "test-scan-qr.ts",
  "test-pass-story.ts",
  "test-ticket-quantity.ts",
  "test-buyer-reservation.ts",
  "test-pricing-coherence.ts",
  "test-web-ticket-checkout-wiring.ts",
  "test-access-batch-gallery.ts",
  "test-profile-smart-fill.ts",
  "test-admin-pages-wiring.ts",
  "test-design-charter.ts",
  "test-theme.ts",
  "test-agenda-final.ts",
  "test-whatsapp-phone.ts",
  "test-hardening-public-event-live.ts"
)

cd apps\mobile
foreach ($s in $scripts) {
  Write-Host "`n========== $s ==========" -ForegroundColor Cyan
  npx tsx "scripts\$s"
  if ($LASTEXITCODE -ne 0) { Write-Host "FAIL: $s" -ForegroundColor Red }
}
```

### 1.3 Typecheck mobile isolé

```powershell
cd apps\mobile
npx tsc --noEmit
```

### 1.4 Détection mocks / legacy / TODOs (grep read-only)

Rechercher et lister chaque occurrence suspecte :

```powershell
cd "c:\Dev\Projects\INVORA SYSTEM"

# Mocks explicites
rg -i "mock|fakeData|dummy|lorem ipsum|TODO.*prod|FIXME|HACK" apps/mobile --glob "*.{ts,tsx}" -g "!**/scripts/**" -g "!**/*.test.*"

# Flags VENDRE visibles UI
rg "isVendreUiEnabled|universe.*vendre|VENDRE" apps/mobile --glob "*.{ts,tsx}"

# Secrets en clair (fuite)
rg "service_role|SUPABASE_SERVICE|api_secret|private_key" apps/mobile --glob "*.{ts,tsx,env*}"

# Mocks web
rg "VITE_.*_MOCK" .env.example
```

---

## PHASE 2 — Tests live Supabase (lecture seule, 20 min)

**Uniquement** RPC et tables publiques. Pas d’INSERT/UPDATE/DELETE.

Scripts `*-live.ts` à exécuter (nécessitent `.env` mobile valide) :

| Script | Vérifie |
|--------|---------|
| `test-explorer-search-live.ts` | Recherche lieux publiés |
| `test-explorer-nearby-live.ts` | Géo lieux |
| `test-explorer-phase5-final-live.ts` | Parcours Explorer complet |
| `test-explorer-ui-live.ts` | UI données réelles |
| `test-event-analytics-live.ts` | Analytics événement |
| `test-hardening-public-event-live.ts` | Durcissement événement public |

**Tests manuels RPC (documenter latence) :**

1. `list_published_venues` — recherche vide, recherche texte, recherche `LIEU-XXXXXX`
2. `get_published_venue` — par slug, UUID, code LIEU
3. `get_event_by_slug_or_id` — résolution triple
4. Claim lookup — événement inexistant → erreur propre (pas 500)

**Seuils latence (noter P50/P95 si possible) :**

| RPC | P95 acceptable launch |
|-----|----------------------|
| `list_published_venues` | < 800 ms |
| `get_published_venue` | < 500 ms |
| Explorer search | < 1 s ressenti UI |

---

## PHASE 3 — Tests manuels E2E (2–4 h, multi-personas)

Suivre **chaque ligne** de [`AUDIT-PARCOURS-V1.md`](./AUDIT-PARCOURS-V1.md).

### 3.1 Comptes de test recommandés (fictifs)

| Compte | Rôle | Usage |
|--------|------|-------|
| `qa-visiteur+1@test.invora` | Aucun | Explorer, achat |
| `qa-orga+1@test.invora` | Organisateur | Create INVITER |
| `qa-invite+1@test.invora` | Participant | Claim |
| `qa-pro+1@test.invora` | Pro en attente | Dossier |
| `qa-pro-ok+1@test.invora` | Pro validé | Chrome établissement |
| `qa-scan+1@test.invora` | Scanner seul | Scan only |
| `qa-admin+1@test.invora` | Admin | Validation pro |

Création si autorisée : `npm run auth:create-test-user` (ne pas utiliser emails réels).

### 3.2 Matrice E2E obligatoire

| ID | Parcours | Steps | Device | PASS/FAIL | Notes |
|----|----------|-------|--------|-----------|-------|
| E2E-01 | Visiteur sans compte → Explorer | V-L01–V-L09 | iOS + Android | | |
| E2E-02 | Achat billet PayTech test | V-L10–V-L13 | | | |
| E2E-03 | Wallet après connexion | V-L14–V-L16 | | | |
| E2E-04 | Claim invité `/i/` | I-L01–I-L08 | 2 devices | | |
| E2E-05 | Create MC 6 étapes | O-L03–O-L10 | | | |
| E2E-06 | Partage WhatsApp orga | O-L11–O-L12 | | | |
| E2E-07 | Dossier pro → validation | E-L01–E-L05 + A-L02 | | | |
| E2E-08 | Publication lieu + LIEU | E-L06–E-L10 | | | |
| E2E-09 | Carte sociale export | E-L11–E-L13 | | | |
| E2E-10 | Scan billet lieu | E-L15 + V-L15 | 2 devices | | |
| E2E-11 | Scan invitation privée | O-L15 + I-L07 | 2 devices | | |
| E2E-12 | Bascule Visiteur ↔ Orga | V-L19–V-L20 | | | |
| E2E-13 | Deep link LIEU coller | V-L07 | | | |
| E2E-14 | Paiement annulé | V-L13 | | | |
| E2E-15 | Scanner offline → sync | Protocole REAL_SCANNER_TEST | 2 devices | | |

### 3.3 Tests de régression UX connus

- [ ] Onglet Profil chrome établissement ≠ compte perso
- [ ] Pas d’écran « Univers VENDRE » dans create
- [ ] Code LIEU copiable sur vitrine publique + profil pro
- [ ] Explorer badge LIEU sur cartes
- [ ] Messages partage contiennent LIEU quand disponible
- [ ] Warning WhatsApp si claim URL non HTTPS

---

## PHASE 4 — Audit sécurité (45 min, lecture seule)

### 4.1 Auth & routes

- [ ] Route protégée sans session → redirect login (pas de flash données)
- [ ] `isUnauthenticatedRouteAllowed` couvre exactement le public documenté
- [ ] Admin mobile ne donne pas privilèges sans rôle `admin`

### 4.2 RLS & RPC (revue migrations, pas de modification)

Lire et noter les risques dans :

- `supabase/migrations/20250807000001_security_fix_admin_privilege_escalation.sql`
- `supabase/migrations/20250807000003_security_fix_universal_pass_authorization.sql`
- `supabase/migrations/20250621000001_secure_guest_claim.sql`
- `supabase/migrations/20260824000002_phase9_revoke_anon_dashboard.sql`
- `supabase/migrations/20260918000001_security_scanner_cockpit.sql`

**Tests comportementaux (anon key) :**

| Test | Attendu |
|------|---------|
| Lire `events` non publié sans auth | Refus |
| Lire wallet autre user | Refus |
| Appeler RPC admin sans rôle | Refus |
| Brute force claim codes | Rate limit / échec silencieux |
| Scanner token d’un autre événement | Refus |

### 4.3 Fuites & secrets

- [ ] Aucune `service_role` dans `apps/mobile`
- [ ] `.env` / `.env.local` dans `.gitignore`
- [ ] Logs Sentry ne contiennent pas tokens
- [ ] QR pass ne contient pas secret serveur brut

### 4.4 Paiements

- [ ] `EXPO_PUBLIC_PAYTECH_ENV` explicite (pas de default silencieux)
- [ ] Webhook HMAC : `PAYTECH_WEBHOOK_SKIP_VERIFY` absent en prod
- [ ] Montant affiché = montant PayTech
- [ ] Double achat même session géré (stock guard)

---

## PHASE 5 — Tests scalabilité (30–60 min, observation)

Référence : [`SCALABILITY_PRODUCT_AUDIT.md`](./SCALABILITY_PRODUCT_AUDIT.md)

### 5.1 Scénarios charge lecture seule

**Ne pas DDoS la prod.** Max 50 requêtes/minute. Utiliser env de staging si disponible.

| ID | Scénario | Méthode | Seuil alerte |
|----|----------|---------|--------------|
| SC-01 | 20× `list_published_venues` consécutifs | script live | P95 > 2 s → SCALE P1 |
| SC-02 | Recherche texte 10 caractères × 20 | idem | Timeout → SCALE P0 |
| SC-03 | 50 résolutions `LIEU-XXXXXX` | `test-venue-discovery-key` + live | Erreur > 1% → P1 |
| SC-04 | Ouverture hub orga (code review) | Compter queries React Query | > 15 queries → PERF P2 |
| SC-05 | Liste événements orga sans pagination | UI scroll 100+ events | Freeze → SCALE P1 |
| SC-06 | Scanner offline queue 50 scans | dual-device | Perte > 0 → P0 |
| SC-07 | Analytics AsyncStorage seul | code review | Pas de pipeline central → SCALE P2 @100K |

### 5.2 Revue architecture (checklist documentaire)

| Horizon | Question | Fichier / zone |
|---------|----------|----------------|
| 10K users | Hub index paginé ? | `AccueilWorkspace`, hub modules |
| 10K | Passport 4 COUNT optimisés ? | RPC compte |
| 100K | RPC surface ~197 fonctions auditées ? | `docs/RPC_CATALOG.md` |
| 100K | Web vs mobile `create_experience` alignés ? | migrations |
| 1M | Modération profils publics ? | venue vitrine |
| 1M | Multi-région data residency ? | non documenté → MANQUE |

### 5.3 Tests montée en charge orga (simulation comportementale)

Sans modifier la DB, simuler mentalement / documenter :

- Organisateur avec **500 invités** : envoi batch, perfs liste
- Établissement avec **20 offres** : vitrine render
- Explorer avec **200 lieux** : scroll + search
- **10 scanners** simultanés même lieu : conflits scan

---

## PHASE 6 — Tests non-fonctionnels

### 6.1 Accessibilité & i18n

- [ ] Textes français cohérents (pas de clés brutes `t('...')` visibles)
- [ ] Contrastes boutons principaux
- [ ] Tailles touch targets ≥ 44pt

### 6.2 Offline / réseau

- [ ] Mode avion sur Explorer → message clair
- [ ] Retry achat après coupure réseau
- [ ] Scanner offline queue (REAL_SCANNER_TEST)

### 6.3 Stores readiness

```powershell
npm run test:store-assets
```

- [ ] Icônes, splash, pas de placeholder `assets:placeholder` en build release

### 6.4 Cross-platform

| Test | iOS | Android |
|------|-----|---------|
| Caméra scanner | ☐ | ☐ |
| PayTech WebView | ☐ | ☐ |
| Deep links | ☐ | ☐ |
| Safe area / encoche | ☐ | ☐ |
| Retour geste Android | ☐ | ☐ |

---

## PHASE 7 — Rapport final (format obligatoire)

Produire ce rapport dans la réponse (ne pas commit sauf demande explicite).

```markdown
# RAPPORT QA INVORA V1 — [DATE]

## Verdict launch
[ GO | NO-GO | GO avec réserves ]

## Résumé exécutif
- Tests auto : X/Y PASS
- Tests live : X/Y PASS
- E2E manuels : X/15 PASS
- Findings : P0=n, P1=n, P2=n, P3=n

## Bloquants P0
| ID | Catégorie | Description | Repro | Fichier/ligne |

## Findings détaillés
### BUG
### ECART
### FUITE
### MOCK
### SECU
### SCALE
### LEGACY

## Tests exécutés (log)
| Script | Résultat | Durée |
|--------|----------|-------|

## Parcours E2E
| ID | PASS/FAIL | Capture | Notes |

## Scalabilité
| ID | Résultat | Métrique |

## Recommandations (sans implémentation)
1. ...
2. ...

## Ce qui est sain (ne pas casser)
- ...
```

---

## PROMPT À COPIER POUR CLAUDE

```
Tu es l’auditeur QA pré-lancement INVORA. Lis et exécute intégralement
docs/MANDAT-QA-CLAUDE-V1.md et docs/AUDIT-PARCOURS-V1.md.

RÈGLE ABSOLUE : tu ne modifies RIEN (pas de fichier, pas de commit, pas de
migration, pas de deploy, pas de fix). Tu exécutes tous les tests, tu observes
l’app comme un vrai téléchargement massif, et tu produis le rapport Phase 7.

Vérifie : bugs, écarts, fuites, mocks, erreurs, manquements, sécurité,
performance, scalabilité, legacy hors périmètre V1.

Commence par Phase 0, enchaîne toutes les phases, documente chaque échec
avec étapes de reproduction exactes.
```

---

## Annexe — Scripts racine utiles

| Commande | Usage |
|----------|-------|
| `npm run test:ci` | Typecheck + engines |
| `npm run test:hardening` | Hardening mobile + engines |
| `npm run test:claim-security` | Sécurité claim |
| `npm run test:legacy-guards` | Garde-fous legacy |
| `npm run test:store-assets` | Assets stores |
| `npx tsx apps/mobile/scripts/test-*.ts` | Test unitaire mobile |

---

*Mandat créé pour audit pré-lancement — aucune modification du repo par l’agent QA.*
