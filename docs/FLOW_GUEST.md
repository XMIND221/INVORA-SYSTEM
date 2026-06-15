# FLOW 4 — PARTICIPANT / INVITÉ

**Audit Phase 6.5** — Recevoir invitation → Wallet → QR → Scanner → Historique.

**Cible : < 3 minutes.**

---

## Parcours testé

```
/public (landing) → scroll → Accès immédiat → /public/access
→ PublicCodeLookup (code ou scan QR)
→ GuestPassExperience (DigitalPassCard + QR)
→ [optionnel] Compte → /(tabs)/wallet
→ Staff scanne le QR (côté organisateur)
→ Historique (?)
```

---

## Temps par scénario

| Scénario | Étapes | Temps | Cible 3 min |
|----------|--------|-------|-------------|
| **Best** — SMS deep link `?code=` | open → QR | **~45 s** | ✅ |
| **Typique** — landing scroll + saisie code | 4–5 | **1.5–2.5 min** | ✅ |
| **Retour** — revoir son pass | re-saisir code | **2–3 min** | ⚠️ |
| **Complet** — compte + wallet + historique | OTP + wallet vide | **4–6 min** | ❌ |

---

## Ce qui fonctionne

- Lookup code/QR sur une seule surface.
- `DigitalPassCard` premium avec QR lisible.
- Cache guest AsyncStorage (`saveGuestPass`) — mais **non exposé en UI**.
- Staff `/public/scanner` sans compte — < 30 s.

---

## Ruptures du flow

| # | Problème | Impact |
|---|----------|--------|
| G1 | **Pas de wallet invité** — `listGuestPasses()` jamais affiché | Re-saisie code à chaque visite |
| G2 | **Wallet tab = auth only** — invité bloqué | « Wallet » marketing ≠ produit |
| G3 | « Continuer sans compte » → landing, pas le pass | Perte contexte QR |
| G4 | 3 routes : `/access`, `/ticket`, `/pass` — `/pass` non lié landing | Code mauvais écran = erreur |
| G5 | Landing longue avant accès | +45–90 s |
| G6 | `wallet/history` orphelin — aucun lien entrant | Étape Historique impossible |
| G7 | Statuts pass en anglais (`active`, `used`) | Micro-confusion FR |

---

## Compréhension participant

| Question | Réponse utilisateur probable |
|----------|------------------------------|
| Où est mon QR ? | Oui — après code (si trouve l'entrée) |
| Où retrouver mon pass demain ? | **Non** — pas de wallet persistant |
| C'est quoi Wallet ? | Confus — tab inaccessible sans compte |
| Qui scanne ? | Partiel — l'invité présente, le staff scanne |

---

## Verdict

| Sous-flow | Verdict | < 3 min |
|-----------|---------|---------|
| Voir QR à la porte (deep link) | **COMPRIS** | ✅ |
| Parcours complet wallet + historique | **CONFUS** | ❌ |
| **Global FLOW_GUEST** | **PARTIEL** | ✅ scénario best/typique |
