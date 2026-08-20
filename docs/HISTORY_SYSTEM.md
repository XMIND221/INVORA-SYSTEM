# HISTORY SYSTEM — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Historique centralisé organisateur · mobile

---

## Objectif

Consulter rapidement l'activité sur tous les événements : créations, invitations, ventes, scans, revenus.

---

## Catégories

| Catégorie | ID | Source |
|-----------|-----|--------|
| Événement créé | `event_created` | Liste événements organisateur |
| Invitation distribuée | `invitation_sent` | `event.analytics.invitationsSent` (INVITER) |
| Billet vendu | `ticket_sold` | `event.analytics.ticketsSold` (VENDRE) |
| Scan effectué | `scan` | `event.analytics.scansDone` |
| Revenu généré | `revenue` | `event.analytics.revenueFcfa` (VENDRE) |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/history-system.ts` | `buildCentralHistory()`, labels, types |
| `apps/mobile/app/(tabs)/compte/historique.tsx` | Écran avec filtres par catégorie |
| `apps/mobile/app/(tabs)/compte/index.tsx` | Lien menu Compte → Historique |

### API

```typescript
buildCentralHistory(events: OrganizerEventListItem[]): HistoryEntry[]
historyCategoryLabel(category: HistoryCategory): string
```

Chaque entrée inclut : titre, détail, date, `eventId`, route de navigation (`/(tabs)/evenements/{id}/…`).

---

## UX

- Filtres horizontaux : Tout · Événements · Invitations · Billets · Scans · Revenus
- Tap sur une ligne → navigation vers le hub module concerné
- Tri chronologique décroissant

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| Pas d'audit trail serveur (timestamp par action) | Agrégats analytics, pas ligne par ligne réelle |
| Pas d'historique wallet participant centralisé | Wallet a son propre `wallet/history` |
| Pas de pagination | Limite implicite au nombre d'événements chargés |

---

## Critères PASS

- [x] 5 catégories affichées
- [x] Écran dédié accessible depuis Compte
- [x] Filtres et navigation rapide
- [ ] Journal serveur immuable (audit log)
- [ ] Export historique CSV

**Statut domaine : PARTIAL**
