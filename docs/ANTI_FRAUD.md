# ANTI-FRAUD — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Affichage statuts sécurité · règles produit · validation serveur existante

---

## Statuts affichés

| Statut UI | Label | Signification |
|-----------|-------|---------------|
| `valid` | Valide | Première utilisation autorisée |
| `used` | Utilisé | QR déjà scanné — anti double entrée |
| `blocked` | Bloqué | Suspendu ou expiré |
| `cancelled` | Annulé | Annulé ou remboursé |

---

## Menaces couvertes

| Règle | ID | Protection |
|-------|-----|------------|
| Double scan | `double_scan` | Un QR = une entrée ; statut USED au second scan |
| Partage QR | `qr_sharing` | QR lié au titulaire enregistré |
| Récupération multiple | `multiple_claim` | Challenge OTP + session Auth ; `complete_guest_invitation_claim` réservé à `authenticated` |
| Duplication offline | `duplication` | Resync scans + déduplication serveur |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/anti-fraud-display.ts` | Labels, hints, `fraudStatusFromScanner`, `ANTI_FRAUD_RULES` |
| `apps/mobile/lib/error-states.ts` | Codes `qr_already_used`, `duplicate_claim`, `access_blocked` |
| RPC scanner (existant) | Validation serveur — non modifié dans cette phase |
| `apps/mobile/services/guest-claim.service.ts` | Lookup challenge + complete post-OTP (sans token client) |
| `supabase/migrations/20250621000001_secure_guest_claim.sql` | Challenges, rate limit, grants `complete` → authenticated |

### Mapping scanner → fraude

```typescript
fraudStatusFromScanner(displayStatus: ScannerDisplayStatus): FraudDisplayStatus
```

---

## UX scanner

- Feedback haptique success/error (`lib/haptics.ts`)
- Animation plein écran résultat (`ScannerFullScreenResult`)
- Couleur et icône selon statut VALID / USED / DENIED

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| Pas de tableau de bord fraude organisateur | Détection visible au scan uniquement |
| Pas d'alerte push « scan refusé suspect » | Feed synthétique partiel |
| `validate-scan` legacy (audit Phase 24) | Bypass possible si appelé directement |

---

## Critères PASS

- [x] 4 statuts clairs documentés et codés
- [x] 4 rèques anti-fraude produit
- [x] Mapper scanner → statut fraude
- [x] Device binding claim (challenge + device_id)
- [x] OTP enforce côté serveur (JWT phone = challenge)
- [ ] Dashboard tentatives suspectes
- [x] Gardes 410 `validate-scan` / `payment-simulate-confirm` (migration prod)
- [x] Deploy prod sans legacy functions (`supabase:functions:deploy:prod`)

**Statut domaine : PARTIAL**
