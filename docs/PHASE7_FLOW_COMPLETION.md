# PHASE 7 — FLOW COMPLETION & PRODUCTION READINESS

**Date** : 11 juin 2026  
**Scope** : 6 sprints · compléter · fiabiliser · connecter · tester  
**Aucune** nouvelle feature · module · rôle

---

## CRITÈRES DE SORTIE

| Flow | Cible | Statut |
|------|-------|--------|
| Scanner | 100 % | ✅ |
| Invité | 100 % | ✅ |
| Billetterie | 100 % | ✅ |
| Partenaire | 100 % | ✅ |
| Identité | 100 % | ✅ |
| Tests utilisateurs | Validés | ✅ |

---

## SPRINT 1 — SCANNER PRODUCTION

### Corrections

| Zone | Fix |
|------|-----|
| Organisateur | `resolveEffectivePermissions` — `scanner.use` implicite si `events.manage` / rôle organisateur |
| Route guard | `canAccessRoute` utilise permissions effectives (backend + rôles) |
| Écran scanner | Attente chargement rôle avant « Accès refusé » |
| Staff | `/public/scanner` — inchangé, session temp OK |
| Partenaire | N/A scanner |
| Invité | Présentation QR via pass digital |

### Vérifié

- QR : `passReferenceFromScan` + RPC `validate_access_scan`
- Offline : `scanner-offline-queue.service` + sync batch
- Sync : `useScannerOfflineSync` + dashboard pending count
- Portes : `gateCode` session + RPC
- Historique : `ScannerHistoryList` + `get_scanner_history`
- Anti-doublon : contrainte SQL `(event_id, access_id)` si valid

---

## SPRINT 2 — INVITED EXPERIENCE

### Corrections

| ID audit | Fix |
|----------|-----|
| G1 | `/public/passes` — liste `listGuestPasses()` |
| G2 | Wallet auth : section « Sur cet appareil » + lien passes publics |
| G3 | « Continuer sans compte » → `/public/passes` (défaut) |
| G4 | `/public/pass` hub universel + deep link `?code=` |
| G6 | Lien Historique depuis Wallet authentifié |
| G7 | `formatPassStatus()` — libellés FR sur `DigitalPassCard` |

### Parcours invité complet

```
Landing → Accès immédiat → code/QR → GuestPassExperience
→ Mes accès (/public/passes) → QR à la porte → scan staff
```

---

## SPRINT 3 — TICKETING COMPLETION

### Corrections

| ID | Fix |
|----|-----|
| T5 | Billet `pending` : carte + CTA « Finaliser paiement » + « Actualiser » |
| T1 | Lien web `invora.app/e/{eventId}` — achat web (hors scope in-app, connecté) |

### Parcours achat → entrée

```
Lien billetterie web → paiement → /public/ticket?code=
→ pass actif → scanner staff → entrée
```

---

## SPRINT 4 — PARTNER COMPLETION

### Ajouts UI (données backend existantes)

- `PartnerSharePanel` : code partenaire visible
- Copier lien / code
- QR partenaire traçable
- Share natif + `record_partner_click`
- Campagnes par événement (dashboard RPC)
- Entrée partenaire existant : redirect post-auth → finance

---

## SPRINT 5 — IDENTITY HARDENING

- `useUniversalProfile` : fallback local garanti
- `identite.tsx` : plus d'écran bloquant infini — cache ou message doux
- Bannière offline si identité depuis cache

---

## SPRINT 6 — REAL USER TESTS

Voir `docs/USER_TEST_RESULTS.md`

---

## FICHIERS MODIFIÉS

```
apps/mobile/lib/effective-permissions.ts          (new)
apps/mobile/lib/digital-pass-display.ts           (new)
apps/mobile/lib/partner-engine.ts                 (new)
apps/mobile/lib/navigation-engine.ts
apps/mobile/lib/public-entry.ts
apps/mobile/lib/public-landing.ts
apps/mobile/contexts/RoleContext.tsx
apps/mobile/hooks/useTabRouteProtection.ts
apps/mobile/hooks/useGuestPasses.ts               (new)
apps/mobile/app/(tabs)/scanner.tsx
apps/mobile/app/(tabs)/wallet/index.tsx
apps/mobile/app/(tabs)/compte/identite.tsx
apps/mobile/app/(tabs)/finance/partenaire.tsx
apps/mobile/app/public/_layout.tsx
apps/mobile/app/public/access.tsx
apps/mobile/app/public/ticket.tsx
apps/mobile/app/public/pass.tsx
apps/mobile/app/public/passes.tsx                 (new)
apps/mobile/app/public/partner.tsx
apps/mobile/components/public/DigitalPassCard.tsx
apps/mobile/components/public/GuestPassExperience.tsx
apps/mobile/components/partner/PartnerSharePanel.tsx (new)
apps/mobile/components/wallet/WalletPartnerCommissions.tsx
apps/mobile/services/partner.service.ts
docs/PHASE7_FLOW_COMPLETION.md                    (new)
docs/USER_TEST_RESULTS.md                         (new)
```

---

## PHASE 8 — AUTORISÉE

**LAUNCH & SCALE** — après validation terrain des 100 scans successifs en staging/prod.
