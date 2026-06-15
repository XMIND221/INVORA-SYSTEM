# Phase 12C — Wallet transversal & INVITER réel

## Objectif

Aligner les données produit sur la vision Phase 12A/12B :

- **Wallet** = seule source de vérité (`list_user_wallet_accesses`, `claim_access`, `reconcile_user_wallet`)
- **INVITER** = Supabase (`invitations`, `access_types`, RPC existants)
- **Parité** INVITER → Wallet → Scanner avec VENDRE → Wallet → Scanner

Aucun nouveau moteur backend (RPC/tables inchangés).

## Changements

### Wallet

| Avant | Après |
|-------|--------|
| `access.service` fusionnait `inviter.store` mock | Liste/analytics **uniquement** via RPC wallet |
| `access.store` merge inviter + vendre mock | Fichier supprimé (non utilisé en UI) |
| `claimAccess` fallback mock sur erreur | `claim_access` uniquement |

### INVITER

| Avant | Après |
|-------|--------|
| `inviter.service` → `inviter.store` + `inviter-mock` | CRUD `invitations` / `access_types` Supabase |
| `InvitePublicPage` QR décoratif + `demo-user` | `get_invitation_by_token`, `mark_invitation_opened`, `claim_access` + auth réelle |
| Distribution mock + RPC | `enqueue_inviter_distributions` seul |
| Pages INVITER sync store | React Query (`useInviterGuests`, etc.) |

### Fichiers clés

- `src/services/inviter.service.ts` — moteur client Supabase
- `src/lib/invitation-mapper.ts` — mapping rows ↔ types UI
- `src/hooks/useInviter.ts` — queries/mutations INVITER
- `src/pages/lovable/InvitePublicPage.tsx` — parité `TicketPublicPage`
- Supprimés : `src/store/inviter.store.ts`, `src/store/access.store.ts`

## Flux produit validé (cible)

```
Organisateur → crée invité (insert invitations)
            → distribue (enqueue_inviter_distributions)
Invité      → /invite/:token (get_invitation_by_token)
            → claim (claim_access / claim_invitation)
            → Wallet (list_user_wallet_accesses)
            → Scanner (validate existant)
```

## RPC réutilisés

- `get_invitation_by_token`, `mark_invitation_opened`
- `claim_invitation`, `claim_access`
- `reconcile_user_invitations`, `reconcile_user_wallet`
- `enqueue_inviter_distributions`
- `list_user_wallet_accesses`, `get_wallet_access_analytics`

## Hors scope 12C

- `vendre.store` / `scanner-mock` (fixtures dev)
- `VITE_PAYMENTS_MOCK`
- Paiement INVITER (Phase 10 inchangée)

## Vérification locale

```bash
npm run typecheck
npm run build
```

Parcours manuel : créer invité → distribuer → ouvrir lien public → claim connecté → wallet → scan événement.
