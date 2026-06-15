# PRE-PHASE 1 VALIDATION — Rapport final

**Date :** 2025-06-01  
**Mission :** Validation Cloud & alignement global avant consolidation Phase 1.  
**Règle :** Aucun écran modifié, aucun composant supprimé, Phase 1 non démarrée.

---

## Matrice de verdicts

| Domaine | Verdict | Justification courte |
|---------|---------|----------------------|
| **Cloud** | ⚠️ **PARTIEL** | Migrations 033/034 poussées et alignées ; test RPC `verify:create-experience` non exécuté (credentials) |
| **RPC** | ⚠️ **PARTIEL** | Inventaire complet ; `create_experience` web en 9 params ; mocks finance web |
| **create_experience** | ❌ **NON ALIGNÉ** | Mobile + Cloud = 16 params ; Web = 9 params |
| **Mother Card** | ⚠️ **PARTIEL** | Wizard mobile canon ; hub draft parallèle ; web studio legacy |
| **Wallet** | ✅ **ALIGNÉ** | Mêmes RPC, calculs backend uniquement |
| **Scanner** | ✅ **ALIGNÉ** | `validate_access_scan`, session, stats, offline — mobile/web/core identiques |
| **Finance** | ⚠️ **PARTIEL** | RPC alignées ; web a fallbacks mock/offline |
| **Partenaires** | ⚠️ **PARTIEL** | Un moteur backend ; web plus complet que mobile côté tracking |
| **Web** | ❌ **NON ALIGNÉ** | `events.service.createExperience` legacy 9 params + finance mocks |
| **Mobile** | ✅ **ALIGNÉ** | Services Phase 34, pas de calcul financier local |

---

## Critères de sortie PRE-1

| Critère | Requis | État |
|---------|--------|------|
| Cloud validé | Migrations + test RPC | ⚠️ Migrations OK ; test RPC en attente |
| RPC validées | Inventaire + pas de legacy critique | ❌ `create_experience` web |
| `create_experience` validé | 16 params partout | ❌ Web non conforme |
| Mother Card validée | Source de vérité unique | ⚠️ Dual path mobile + web legacy |

### Voyants

```
Cloud schema     [████████░░] PARTIEL
Cloud RPC test   [████░░░░░░] BLOQUÉ (SERVICE_ROLE_KEY)
RPC inventory    [████████░░] PARTIEL
create_experience[████░░░░░░] NON ALIGNÉ (Web)
Mother Card      [██████░░░░] PARTIEL
Wallet           [██████████] ALIGNÉ
Scanner          [██████████] ALIGNÉ
Finance          [███████░░░] PARTIEL
Partenaires      [███████░░░] PARTIEL
Web              [████░░░░░░] NON ALIGNÉ
Mobile           [█████████░] ALIGNÉ
```

---

## Actions réalisées (PRE-1)

1. ✅ `npm run supabase:db:push` — migrations `033` et `034` appliquées sur `njucvyxucacgiztaczkn`
2. ✅ `supabase migration list --linked` — 35/35 alignées, 0 pending
3. ❌ `npm run supabase:verify:create-experience` — bloqué (`SUPABASE_SERVICE_ROLE_KEY` manquante)
4. ✅ Inventaire RPC mobile / web / cloud (analyse statique)
5. ✅ Audit Mother Card (canon vs legacy)
6. ✅ Comparaison modules Wallet, Scanner, Finance, Partenaires
7. ✅ Documentation produite :
   - `docs/CLOUD_ALIGNMENT.md`
   - `docs/MOTHER_CARD_ALIGNMENT.md`
   - `docs/WEB_MOBILE_ALIGNMENT.md`
   - `docs/PRE_PHASE1_VALIDATION.md` (ce fichier)

---

## Bloqueurs Phase 1 (obligatoires avant consolidation)

### Bloqueurs critiques (rouge)

1. **`src/services/events.service.ts`** — aligner `create_experience` sur 16 params (Phase 34)
2. **`src/features/event-engine/index.ts`** — propager champs draft (creative, GPS, access_types)
3. **Test RPC cloud** — ajouter `SUPABASE_SERVICE_ROLE_KEY` + utilisateur test, relancer verify

### Bloqueurs secondaires (orange)

4. **Mother Card hub** — unifier activation draft (hub `publish` vs wizard `createMotherCard`)
5. **Web finance** — supprimer fallbacks `fixtureInviterQuote` / `MOCK_ORGANIZER_BALANCE` en production
6. **Partenaires mobile** — aligner couverture RPC avec web (conversions, campagnes) si requis produit
7. **Supprimer legacy Phase 1** — `usePublishExperience`, routes redirect, 21 composants orphelins (inventaire Phase 0)

---

## Décision Phase 1

```
╔══════════════════════════════════════════════════════════╗
║  PHASE 1 — CONSOLIDATION ARCHITECTURE                    ║
║  STATUT : ⛔ INTERDITE                                    ║
║                                                          ║
║  Motif : voyants NON ALIGNÉ sur create_experience (Web)  ║
║          + test RPC cloud non confirmé                   ║
╚══════════════════════════════════════════════════════════╝
```

**Phase 1 ne peut être proposée que lorsque :**

- [ ] `npm run supabase:verify:create-experience` → `OK`
- [ ] Web `create_experience` → 16 params
- [ ] Mother Card → chemin unique documenté et validé
- [ ] Tous les domaines au minimum **PARTIEL** sans rouge sur create_experience

---

## Proposition conditionnelle — PHASE 1 (après voyants verts)

Lorsque les critères ci-dessus seront remplis, enchaîner :

### PHASE 1 — CONSOLIDATION ARCHITECTURE

1. **Suppression code mort** — 21 composants orphelins, 5 hooks morts, `usePublishExperience`, `public-access.service` (inventaire `docs/DEPRECATED.md`)
2. **Unification Mother Card** — hub draft → même pipeline que wizard ou suppression activation parallèle
3. **Alignement Web** — `events.service.ts` Phase 34, suppression mocks finance Lovable
4. **Fusion helpers** — `event-hub-action.ts` / `event-next-action.ts` (`docs/DUPLICATIONS.md`)
5. **Allègement hub index** — KPI délégués aux sous-écrans wallet/statistiques
6. **Regénération types** — `npm run supabase:types` post-alignement

**Prérequis techniques avant lancement Phase 1 :**

```bash
# 1. Compléter .env
SUPABASE_SERVICE_ROLE_KEY=<depuis dashboard Supabase>

# 2. Utilisateur test
npm run auth:create-test-user

# 3. Valider RPC
npm run supabase:verify:create-experience

# 4. Confirmer migrations
npx supabase migration list --linked
```

---

## Références

| Document | Contenu |
|----------|---------|
| `docs/CLOUD_ALIGNMENT.md` | État migrations, push 033/034, credentials |
| `docs/MOTHER_CARD_ALIGNMENT.md` | Flux canon vs legacy, références deprecated |
| `docs/WEB_MOBILE_ALIGNMENT.md` | Tableau RPC complet, divergence par module |
| `docs/PHASE0_REPORT.md` | Inventaire composants/hooks/routes Phase 0 |
| `docs/PHASE34_EXPERIENCE_CREATOR_V2.md` | Spécification signature 16 params |
