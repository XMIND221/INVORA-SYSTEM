# PUBLIC PAGES — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Pages publiques sans compte · identité INVORA

---

## Pages requises

| Page | Route mobile | Route web | Statut |
|------|--------------|-----------|--------|
| Page événement | — | `invora.app/e/{slug}` | ✅ Web (`PublicTicketingPage`) |
| Page achat billet | — | `/e/{slug}/buy` | ✅ Web checkout |
| Page récupération accès | `app/public/claim.tsx` | — | ✅ Mobile GuestClaimFlow |
| Page organisateur | `app/public/index.tsx` | Landing | ✅ Partiel |

---

## Routes mobile publiques

| Route | Composant | Rôle |
|-------|-----------|------|
| `/public` | `index.tsx` | Landing INVORA |
| `/public/claim` | `claim.tsx` + `GuestClaimFlow` | Récupération Mother Card INVITER |
| `/public/access` | `access.tsx` + `PublicCodeLookup` | Lookup code invitation |
| `/public/ticket` | `ticket.tsx` | Billet digital VENDRE |
| `/public/pass` | `pass.tsx, pass.tsx` | Wallet pass invité |
| `/public/scanner` | `scanner.tsx` | Scanner staff public |
| `/public/partner` | `partner.tsx` | Espace partenaire |
| `/public/team` | `team.tsx` | Badge équipe |

Layout : `app/public/_layout.tsx` — identité sombre, typographie serif INVORA.

---

## Par univers

| Univers | Page publique | Accès |
|---------|---------------|-------|
| **INVITER** | Claim + access | Lien privé Mother Card · OTP téléphone |
| **VENDRE** | Web billetterie | QR Achat Mother Card → web checkout |

La billetterie acheteur est **web-first** par design (`docs/PUBLIC_EVENT_PAGE.md`).

---

## Identité INVORA

- Typographie : serif titres, sans corps (`constants/theme.ts`)
- Accent INVITER : or `#D4AF37`
- Accent VENDRE : bleu `#3B82F6`
- Composants : `PublicBackLink`, `GuestPassExperience`, `DigitalPassCard`
- Erreurs produit : `ProductErrorScreen` (claim branché)

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| Pas de page événement native mobile (webview/deep link web) | VENDRE redirect web |
| Code secret Mother Card : pas d'étape UI claim | Sécurité partielle |
| `access.tsx` / `ticket.tsx` : ErrorState générique | UX erreur moins guidée |
| Page organisateur publique minimaliste | Portfolio organisateur limité |

---

## Critères PASS

- [x] Claim flow INVITER fonctionnel (phone + OTP)
- [x] Lookup access par code
- [x] Ticket digital public
- [x] Web billetterie VENDRE existante
- [x] Identité visuelle cohérente
- [ ] ProductErrorScreen sur toutes routes publiques
- [ ] Étape code secret Mother Card
- [ ] Deep link web → app pass

**Statut domaine : PARTIAL**
