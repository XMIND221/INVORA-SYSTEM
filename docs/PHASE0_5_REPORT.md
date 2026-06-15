# PHASE 0.5 REPORT — Alignement final & source de vérité unique

**Date :** 2025-06-01  
**Mission :** Valider alignement Repo · Cloud · Mobile · Web · Mother Card — sans nouvelle feature, sans suppression massive.

---

## Matrice finale

| Domaine | Statut | Justification |
|---------|--------|---------------|
| **Cloud** | 🔴 **ROUGE** | `verify:create-experience` **FAIL** — `SUPABASE_SERVICE_ROLE_KEY` absente |
| **RPC** | 🟠 **ORANGE** | Inventaire complet ; test live non exécuté |
| **create_experience** | 🟢 **VERT** | Web aligné 16 params (Phase 0.5) |
| **Mother Card** | 🟢 **VERT** | Flux unique Wizard → Mother Card → Hub |
| **Hub** | 🟠 **ORANGE** | Core réel ; invitations/billets/paramètres partiels |
| **Wallet** | 🟢 **VERT** | RPC only, pas de calcul React |
| **Scanner** | 🟢 **VERT** | Flux core aligné mobile/web/backend |
| **Partenaires** | 🟠 **ORANGE** | Backend unique ; tracking Web > Mobile |
| **Finance** | 🟢 **VERT** | Mocks Web supprimés ; RPC strict |
| **Web** | 🟢 **VERT** | `events.service` + `finance.service` alignés mobile |
| **Mobile** | 🟢 **VERT** | Canon Mother Card + services Phase 34 |

---

## Voyants critères de sortie

| Critère requis | État |
|----------------|------|
| ✅ Cloud validé | 🔴 FAIL (credentials) |
| ✅ RPC validées | 🟠 Inventaire OK, test live manquant |
| ✅ create_experience unifié | 🟢 16 params partout |
| ✅ Mother Card unifiée | 🟢 1 flux |
| ✅ Web aligné Mobile | 🟢 Finance + events |
| ✅ Sources documentées | 🟢 `CANONICAL_SOURCES.md` |

```
Cloud           [████░░░░░░] ROUGE
RPC live test   [██████░░░░] ORANGE
create_experience[██████████] VERT
Mother Card     [██████████] VERT
Hub             [███████░░░] ORANGE
Wallet          [██████████] VERT
Scanner         [██████████] VERT
Partenaires     [███████░░░] ORANGE
Finance         [██████████] VERT
Web             [██████████] VERT
Mobile          [██████████] VERT
```

---

## Modifications code Phase 0.5 (alignement, pas de feature)

| Fichier | Changement |
|---------|------------|
| `src/services/events.service.ts` | `create_experience` → 16 params |
| `src/types/event.ts` | Champs Phase 34 dans `ExperienceDraft` |
| `src/services/finance.service.ts` | Suppression mocks ; RPC strict + ledger/payouts |
| `src/pages/lovable/OrganizerFinancePage.tsx` | Chargement async RPC |
| `apps/mobile/hooks/useExperienceHub.ts` | Suppression `publish` mutation parallèle |
| `apps/mobile/lib/event-hub-action.ts` | `complete_mother_card` |
| `apps/mobile/app/.../[id]/index.tsx` | Redirect wizard au lieu activation RPC |
| `apps/mobile/types/experience-hub.ts` | `HubActionKind` mis à jour |

---

## Documents produits

| Document | Contenu |
|----------|---------|
| `CLOUD_VERIFICATION.md` | PASS/FAIL test RPC |
| `CREATE_EXPERIENCE_ALIGNMENT.md` | Signature unique 16 params |
| `CANONICAL_SOURCES.md` | Source de vérité par domaine |
| `MOTHER_CARD_CANON.md` | Flux Wizard → Hub |
| `WEB_MOBILE_PARITY.md` | Parité par module |
| `RPC_REGISTRY.md` | Registre RPC complet |
| `HUB_STATUS.md` | Sections réelles/partielles/stubs |
| `WALLET_TRUTH.md` | Calculs backend only |
| `SCANNER_ALIGNMENT.md` | Flux scanner alignés |
| `PHASE0_5_REPORT.md` | Ce rapport |

---

## Autorisation Phase 1

```
╔══════════════════════════════════════════════════════════════╗
║  PHASE 1 — CONSOLIDATION ARCHITECTURE                        ║
║  STATUT : ⛔ INTERDITE                                        ║
║                                                              ║
║  Bloqueur : Cloud ROUGE (SUPABASE_SERVICE_ROLE_KEY manquante)║
╚══════════════════════════════════════════════════════════════╝
```

**Débloquer Phase 1 :**

```bash
# .env
SUPABASE_SERVICE_ROLE_KEY=<service_role key>
npm run auth:create-test-user
npm run supabase:verify:create-experience
# → OK create_experience + publish_experience
```

---

## PHASE 1 — Liste exacte (à exécuter après voyant Cloud VERT)

### Suppressions

| Cible | Fichier / élément | Raison |
|-------|-------------------|--------|
| Hook mort | `hooks/usePublishExperience.ts` | 0 imports, `@deprecated` |
| Service mort | `services/public-access.service.ts` | `@deprecated` |
| 21 composants orphelins | Voir `docs/DEPRECATED.md` | Phase 0 inventaire |
| 5 hooks morts | `usePartnerDashboard`, `useInviterQuote`, etc. | 0 imports |
| Routes redirect legacy | ~10 routes | `docs/ROUTES.md` |
| RPC morte | `validate_access_scan_temp` (si confirmé cloud) | 0 client |
| Mocks finance | `integration/lovable/finance-mock.ts` usage résiduel | Remplacé RPC |
| Store finance mock | `finance.store.ts` ledger/payout mock paths | Si plus référencé |

### Unifications

| Cible | Action |
|-------|--------|
| `event-hub-action.ts` / `event-next-action.ts` | Fusionner en un seul resolver |
| Hub `index.tsx` KPI | Déléguer à statistiques/wallet (éviter duplication) |
| Web `upsert_event_design_identity` | Migrer vers creative engine 033 |
| Partenaires mobile | Ajouter RPC tracking si parité requise |

### Nettoyages

| Cible | Action |
|-------|--------|
| `npm run supabase:types` | Regénérer après validation cloud |
| Typecheck web/mobile | Corriger erreurs pré-existantes listées Phase 0.5 |
| Hub stubs | `invitations`, `billets`, `parametres` → brancher RPC |
| Docs PRE-1 | Archiver ou fusionner dans canon 0.5 |

### Alignements restants (post-cloud)

| Cible | Action |
|-------|--------|
| Permissions Web | Brancher `permissions.service` pattern mobile |
| `partenaires.tsx` | Ajouter à `MOTHER_CARD_HUB_SECTIONS` |
| Studio web draft | Propager champs creative/GPS depuis studio UI |

---

## Conclusion

Phase 0.5 a **unifié le code** (create_experience, Mother Card, finance Web) et **documenté toutes les sources de vérité**.

**Un seul bloqueur** empêche Phase 1 : la validation cloud live. Ajoutez `SUPABASE_SERVICE_ROLE_KEY`, exécutez `npm run supabase:verify:create-experience`, puis Phase 1 pourra démarrer avec la liste ci-dessus.
