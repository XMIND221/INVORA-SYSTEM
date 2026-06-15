# EVENT LIFECYCLE — Phase 8.96

**Date** : 11 juin 2026  
**Engine** : `lib/event-status-engine.ts`

---

## Phases produit

| Phase | Label | Déclencheur |
|-------|-------|-------------|
| `draft` | Brouillon | status draft |
| `preparation` | Préparation | publié, pas encore distribué |
| `distribution` | Distribution | invitations/billets envoyés |
| `event_day` | Jour J | live ou date = aujourd'hui |
| `closure` | Clôture | ended / cancelled |
| `archived` | Archivé | archived |

---

## Affichage

- Badge sur `MotherCardPremiumCard`
- Statut Hub (`EventCommandCenter`)
- Couleur par phase (`lifecycleStatusColor`)

---

## Étapes readiness (6)

1. Configurer accès  
2. Ajouter équipe  
3. Distribuer  
4. Activer scanner  
5. Tester accès  
6. Jour J prêt  

Affiché : **Étape X/6 · [label]**

---

## Fichiers

- `lib/event-status-engine.ts`
- `lib/mother-card-list-summary.ts`
- `lib/event-readiness.ts`

---

## Verdict Phase 8.96

**PASS**
