# Audit Hub expérience — univers INVITER / VENDRE

## Questions

### Une expérience peut-elle utiliser simultanément INVITER et VENDRE ?

**Non — dans l’implémentation actuelle.**

| Couche | Règle |
|--------|--------|
| Postgres | `events.universe` : enum `event_universe` (`inviter` \| `vendre`), **NOT NULL**, une seule valeur |
| Studio | Un choix unique à la création → enregistré via `create_experience` |
| Moteurs | `isInvitationUniverse` ⇔ `universe === 'inviter'` · `isTicketingUniverse` ⇔ `universe === 'vendre'` |
| Pages | `InviterGuestsPage` redirige si `universe !== 'inviter'` · idem VENDRE |

Phase 12A mentionne un *hybride* comme décision future ; **non implémenté** (aucune table/RPC hybride).

### Le choix studio est-il un type ou une config initiale ?

**C’est le type d’expérience** (source de vérité persistante).

- Colonne `events.universe` fixée à la création
- Modifiable en théorie via RPC `update_experience` (`p_universe`), mais le produit studio ne propose plus de bascule
- Visibilité (`private` / `public`) est une **configuration** dérivée du type (12D.1), pas un second « type »

## Comportement Hub (après alignement 12D.1)

| Espace | Expérience INVITER | Expérience VENDRE |
|--------|-------------------|-------------------|
| **INVITER** | Actif (CTA principal) | **Non configuré** (inactif, pas de navigation) |
| **VENDRE** | **Non configuré** | Actif (CTA principal) |
| **DIFFUSION** | Actif | Actif |
| **SCANNER** | Actif | Actif |

- **INVITER / VENDRE** : exclusifs selon `event.universe`
- **DIFFUSION / SCANNER** : transversaux (promotion + contrôle entrées)

## Fichiers

| Fichier | Rôle |
|---------|------|
| `src/lib/experience-universe.ts` | Règles `canAccessOperationalSpace`, `hubSpaceUiState` |
| `src/components/lovable/EventHubSpaces.tsx` | UI active / inactive |
| `src/hooks/useAccountExperiences.ts` | Garde routes alignée sur `universe` |
| `src/integration/lovable/product-copy.ts` | `HUB_SPACE_INACTIVE` |

## Incohérence corrigée (avant audit)

Le hub affichait les 4 blocs avec liens cliquables vers INVITER **et** VENDRE, alors que seul l’un est métier. Les pages refusaient l’accès, mais l’UI suggérait le contraire.
