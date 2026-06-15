# PARITY AUDIT — Web / Mobile Phase 4.5

**Date :** 2025-06-10

---

## Légende

| Statut | Signification |
|--------|---------------|
| **ALIGNÉ** | Même comportement métier |
| **PARTIEL** | Core aligné, UI/parcours différent |
| **NON ALIGNÉ** | Divergence bloquante |

---

## Matrice

| Domaine | Web | Mobile | Statut |
|---------|-----|--------|--------|
| Mother Card create | ✅ 16 params RPC | ✅ 16 params RPC | **ALIGNÉ** |
| Publish + provision | ✅ | ✅ | **ALIGNÉ** |
| Hub opérationnel | ✅ Lovable pages | ✅ 12 modules | **PARTIEL** (UI) |
| Wallet accès | ✅ | ✅ | **ALIGNÉ** |
| Revenus / Finance | ✅ dashboard | ✅ Wallet + /finance | **PARTIEL** (nav) |
| Identity 4A | ❌ | ✅ INVORA ID | **NON ALIGNÉ** |
| Partenaire | ✅ campagnes | ✅ commissions | **PARTIEL** |
| Scanner | ✅ | ✅ offline | **ALIGNÉ** |
| Distribution batch | ✅ InviterDistribute | ✅ share natif | **PARTIEL** |
| VENDRE wizard | ✅ | ✅ post-4.5 | **ALIGNÉ** |

---

## create_experience — vérification

Mobile `experience.service.ts` et Web `events.service.ts` envoient les **16 paramètres** :
`p_title`, `p_universe`, `p_visibility`, `p_description`, `p_location`, `p_starts_at`, `p_ends_at`, `p_cover_url`, `p_capacity`, `p_creative_category`, `p_location_lat`, `p_location_lng`, `p_location_place_id`, `p_location_address`, `p_selected_variant`, `p_access_types`

**Verdict :** ALIGNÉ (audit V1 obsolète sur ce point)

---

## Écarts restants (P1)

1. **Identity web** — migration 036 consommée mobile only
2. **Distribution batch email** — web only
3. **Hub Event OS** — mobile statistiques dédié, web pages séparées

---

## Objectif Phase 4.5

Même comportement métier sur **create / publish / vendre / wallet accès / scanner** → **atteint**.

Identity web = Phase 5+ (explicitement interdit en 4.5 si traité comme expansion).
