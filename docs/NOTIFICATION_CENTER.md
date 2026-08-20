# NOTIFICATION CENTER — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Centre notifications organisateur · mobile

---

## Types de notifications produit

| Événement | Tone | Source feed |
|-----------|------|-------------|
| Invitation récupérée | success | `analytics.scansDone` (INVITER) |
| Billet acheté | success | `analytics.ticketsSold` (VENDRE) |
| Paiement reçu | success | `analytics.revenueFcfa > 0` |
| Événement publié | success | `status === published \| live` |
| Scan validé | success | `analytics.scansDone` |
| Scan refusé | error | *Synthétique partiel — pas de compteur denied dédié* |
| Événement demain | info | `startsAt` J+1 |
| Événement aujourd'hui | warning | `startsAt` J0 |
| Mother Card brouillon | warning | `status === draft` |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/notifications-feed.ts` | `buildNotificationFeed()` |
| `apps/mobile/app/(tabs)/compte/notifications.tsx` | Écran centre notifications |
| `apps/mobile/app/(tabs)/compte/index.tsx` | Lien menu Compte |

### API

```typescript
buildNotificationFeed(events: OrganizerEventListItem[]): NotificationItem[]
```

Chaque item : `id`, `tone`, `title`, `detail`, `at`, `eventId`, `route?`.

---

## UX

- Liste triée par date décroissante (max 50 items)
- Tap → navigation hub module (`scanner-share`, `wallet`, `mes-acces`, etc.)
- Événements archivés exclus

---

## Limites actuelles (PARTIAL → proche FAIL backend)

| Manque | Impact |
|--------|--------|
| Feed **synthétique** depuis analytics — pas inbox serveur | Pas de « lu / non lu » fiable |
| Pas de push notifications (Expo Notifications) | Pas d'alerte temps réel |
| Scan refusé non comptabilisé individuellement | Notification agrégée impossible |
| Pas de préférences utilisateur (opt-in par type) | Tout ou rien |

---

## Critères PASS

- [x] Écran centre notifications
- [x] 8+ types événements couverts (synthétique)
- [x] Navigation vers contexte événement
- [x] Rappels J0 / J-1
- [ ] Inbox persistante serveur
- [ ] Push notifications production
- [ ] Marquage lu / badge count

**Statut domaine : PARTIAL**
