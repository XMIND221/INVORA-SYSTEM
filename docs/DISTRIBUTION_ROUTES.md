# Routes Distribution INVITER

Espace produit **Distribution** : envoi des invitations, accès invités et badges équipe.

L’artefact partagé reste la **Mother Card** (visuel + lien + code secret) ; l’écran hub s’appelle **Distribution**.

## URLs par plateforme

| Plateforme | Route | Constante / helper |
|------------|-------|-------------------|
| Mobile (Expo) | `/(tabs)/evenements/:eventId/mes-acces/distribute` | `INVITER_DISTRIBUTION_ROUTE`, `inviterDistributionHref()`, `distributionHref(id, 'inviter')` |
| Web (Lovable) | `/evenements/:eventId/inviter/distribuer` | `lovableEventInviterDistribute()` dans `src/lib/constants.ts` |

## Redirects automatiques (mobile)

Pour les événements **INVITER**, les routes legacy redirigent vers Distribution :

| Route legacy | Destination |
|--------------|-------------|
| `/studio` | `mes-acces/distribute` |
| `/invitations` | `mes-acces/distribute` |
| `/pass-digitaux` | `mes-acces/distribute` |
| `/supports` | `mes-acces/distribute` |

Implémentation : `canonicalHubRedirect()` + `HubRouteGuard` dans le layout événement.

## Permissions hub

- Module principal : `invitations` (responsable invitations)
- Accès élargi INVITER : `invitations` **ou** `studio` (responsable communication)
- Garde écran : `useHubModuleGuard` avec `distribution: true`

## VENDRE

La porte équivalente est **Communication** → route `/studio` (pas de `mes-acces/distribute`).
