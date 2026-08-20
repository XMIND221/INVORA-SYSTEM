# PERMISSIONS SYSTEM — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Rôles opérationnels équipe · couche client mobile  
**Hors scope :** RLS Supabase, APIs, univers INVITER/VENDRE

---

## Objectif

Chaque membre d'équipe ne voit que les modules hub utiles à son rôle. L'organisateur conserve l'accès complet.

---

## Rôles opérationnels

| Rôle | ID | Modules hub visibles |
|------|-----|----------------------|
| Organisation | `organisation` | Tous (overview, mes-acces, communication, équipe, scanner, stats, wallet, paramètres, partenaires) |
| Scanner | `scanner` | Scanner, statistiques (historique scans) |
| Sécurité | `security` | Scanner, mes-acces (validation), statistiques |
| Photographe | `photographer` | Overview, communication, équipe |
| Vidéaste | `videographer` | Overview, communication, équipe |
| Presse | `press` | Overview, mes-acces (accès presse) |
| Partenaire | `partner` | Partenaires, statistiques (commission) |
| Sponsor | `sponsor` | Overview, communication, partenaires (visibilité) |
| Bénévole | `volunteer` | Équipe (missions), scanner |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/event-operational-roles.ts` | Catalogue rôles, mapping mission → rôle, `canAccessHubModule()` |
| `docs/PHASE23_ROLES_PERMISSIONS_ENGINE.md` | Moteur permissions backend (RPC `assert_permission`) |

### API client

```typescript
operationalRoleFromMission(mission: string): OperationalRole
modulesForOperationalRole(role: OperationalRole): HubModuleId[]
canAccessHubModule(role: OperationalRole, module: HubModuleId): boolean
operationalRoleDef(role: OperationalRole): OperationalRoleDef
```

---

## Comportement attendu

1. **Organisateur** — accès complet sans filtrage.
2. **Membre équipe** — navigation hub filtrée selon `modulesForOperationalRole`.
3. **Scanner staff** — route publique `app/public/scanner` + partage scanner existants.

---

## Limites actuelles (PARTIAL)

| Manque | Impact | Prochaine étape |
|--------|--------|-----------------|
| Filtrage runtime hub non appliqué partout | Un staff peut encore voir tous les onglets hub | Brancher `canAccessHubModule` dans `HubScreenLayout` / navigation tabs |
| Pas de persistance rôle côté session staff | Rôle déduit de la mission équipe uniquement | Lire rôle depuis RPC équipe existante |
| RLS incomplet sur certaines RPC finance | Risque IDOR partiel | Voir `docs/PHASE24_PRODUCTION_READINESS_AUDIT.md` R9 |

---

## Critères PASS

- [x] Catalogue 9 rôles documenté et codé
- [x] Mapping mission équipe → rôle
- [x] Fonction `canAccessHubModule` disponible
- [ ] Navigation hub filtrée à l'exécution pour chaque rôle
- [ ] Tests E2E par rôle (scanner ne voit pas wallet, etc.)

**Statut domaine : PARTIAL**
