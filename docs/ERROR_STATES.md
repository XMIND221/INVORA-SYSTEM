# ERROR STATES — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Écrans d'erreur dédiés avec action corrective

---

## Codes produit

| Code | Titre | Contexte |
|------|-------|----------|
| `qr_already_used` | QR déjà utilisé | Scanner |
| `qr_invalid` | QR invalide | Scanner |
| `ticket_cancelled` | Billet annulé | Scanner / ticket |
| `ticket_refunded` | Billet remboursé | Scanner / ticket |
| `phone_not_found` | Numéro introuvable | Récupération accès |
| `secret_code_invalid` | Code secret invalide | Mother Card |
| `access_expired` | Accès expiré | Scanner / pass |
| `link_expired` | Lien expiré | Lien sécurisé |
| `invitation_expired` | Invitation expirée | Claim INVITER |
| `ticket_expired` | Billet expiré | VENDRE |
| `access_blocked` | Accès bloqué | Anti-fraude |
| `duplicate_claim` | Récupération déjà effectuée | Claim |

Chaque code définit : icône, titre, message, `actionLabel`, `actionHint`.

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/error-states.ts` | `PRODUCT_ERRORS`, mappers scanner/claim |
| `apps/mobile/components/errors/ProductErrorScreen.tsx` | Écran dédié réutilisable |
| `apps/mobile/components/scanner/ScannerFullScreenResult.tsx` | Feedback scanner (haptique + statut) |
| `apps/mobile/components/public/GuestClaimFlow.tsx` | `ProductErrorScreen` sur erreurs claim connues |
| `apps/mobile/services/guest-claim.service.ts` | Raisons RPC : expired, already_claimed, invalid_secret, link_expired |

### Mappers

```typescript
productErrorFromScannerStatus(status, denialReason?): ProductErrorCode
productErrorFromClaimReason(reason?: string): ProductErrorCode
getProductError(code): ProductErrorDef
```

---

## Actions correctives par écran

| Erreur | Action primaire | Action secondaire |
|--------|-----------------|-------------------|
| QR déjà utilisé | Scanner un autre code | — |
| QR invalide | Réessayer le scan | — |
| Billet annulé/remboursé | Contacter organisateur / billetterie | — |
| Numéro introuvable | Vérifier le numéro | Changer de numéro (claim) |
| Code secret invalide | Réessayer | — |
| Accès/lien/invitation expiré | Demander nouvelle Mother Card / billet | — |
| Récupération duplicate | Utiliser carte existante | Changer de numéro |

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| `public/access.tsx`, `public/ticket.tsx` utilisent encore `ErrorState` générique | Pas d'action corrective uniforme |
| Pas d'étape code secret dans GuestClaimFlow | `invalid_secret` mappé mais UI secret absente |
| Scanner n'utilise pas encore `ProductErrorScreen` | Affichage custom existant fonctionnel |

---

## Critères PASS

- [x] 12 codes produit définis
- [x] Composant `ProductErrorScreen` réutilisable
- [x] Mapper scanner + claim
- [x] GuestClaimFlow branché sur erreurs claim
- [ ] Toutes les routes publiques branchées
- [ ] Étape code secret Mother Card (si RPC disponible)

**Statut domaine : PARTIAL**
