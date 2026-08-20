# EXPIRATION SYSTEM — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Expirations invitation, lien, code secret, billet, accès

---

## Types d'expiration

| Kind | Label utilisateur | Message | Action suggérée |
|------|-------------------|---------|-----------------|
| `invitation` | Invitation expirée | Période de réclamation terminée | Demander nouvelle invitation |
| `link` | Lien expiré | Lien sécurisé inactif | Demander nouveau lien |
| `secret_code` | Code secret expiré | Code événement expiré | Obtenir nouveau code |
| `ticket` | Billet expiré | Billet plus valable | Acheter nouveau billet |
| `access` | Accès expiré | Validité terminée | Contacter organisateur |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/expiration-system.ts` | Labels, messages, actions, helpers date |
| `apps/mobile/lib/error-states.ts` | Codes erreur liés : `invitation_expired`, `link_expired`, `ticket_expired`, `access_expired`, `secret_code_invalid` |
| `apps/mobile/services/guest-claim.service.ts` | RPC retourne `expired`, `link_expired` |
| Services scanner (existant) | Statut EXPIRED côté serveur |

### Helpers

```typescript
isExpiredAt(expiresAt: string | null, now?: number): boolean
formatExpiresIn(expiresAt: string | null, now?: number): string | null  // "Expire dans 2j"
```

---

## Parcours utilisateur

1. **Avant expiration** — afficher `formatExpiresIn` sur pass / invitation si date connue.
2. **À expiration** — `ProductErrorScreen` avec code approprié + action corrective.
3. **Organisateur** — configuration TTL via paramètres événement (existant partiellement côté backend).

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| Pas d'UI organisateur pour configurer TTL invitation/lien | Expiration gérée backend uniquement |
| `formatExpiresIn` pas affiché partout sur passes | Utilisateur découvre à l'expiration |
| Code secret : pas de champ saisie dans claim flow | Expiration code secret non testable côté mobile |

---

## Critères PASS

- [x] 5 types expiration documentés
- [x] Messages et actions utilisateur définis
- [x] Helpers date client
- [x] Mapping claim → erreurs expiration
- [ ] Affichage compte à rebours sur Mother Card / pass
- [ ] UI config expiration organisateur

**Statut domaine : PARTIAL**
