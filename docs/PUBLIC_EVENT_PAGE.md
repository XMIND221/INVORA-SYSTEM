# PUBLIC EVENT PAGE — Phase 8.98

**Date** : 11 juin 2026  
**Principe** : Aucune installation INVORA requise pour acheter ou consulter un événement VENDRE.

---

## URL canonique

```
https://invora.app/e/{slug}
```

Générée dans :
- `lib/smart-distribution-engine.ts`
- `components/event-os/SmartDistributionPanel.tsx`

---

## Implémentation web (existante)

| Composant | Rôle |
|-----------|------|
| `src/pages/lovable/PublicTicketingPage.tsx` | Page billetterie publique |
| `src/pages/lovable/TicketPurchasePage.tsx` | Checkout billet |
| `src/hooks/usePublicEventMeta.ts` | Métadonnées event par slug/id |
| RPC `get_event_by_slug_or_id` | Résolution slug |

**Flux visiteur** :
1. Clic lien partagé → page web
2. Voir événement + types de billets
3. Acheter → payer → QR / ticket digital
4. **Sans** télécharger l'app mobile

---

## Mobile public routes

Routes Expo `app/public/` — landing INVORA, accès pass, ticket, partner.  
**Note** : la billetterie acheteur final est **web-first** ; mobile public = accès invité / pass existant.

---

## INVITER vs VENDRE

| Univers | Page publique |
|---------|---------------|
| VENDRE | `invora.app/e/{slug}` — billetterie ouverte |
| INVITER | Lien **privé** (invitation / pass) — pas de page vente publique |

`PublicTicketingPage` refuse les events `universe !== 'vendre'` → NotFound.

---

## Critères Phase 8.98

| Critère | Statut |
|---------|--------|
| Lien public sécurisé | ✅ Web existant |
| Voir billets + acheter sans app | ✅ Web checkout |
| QR / ticket après achat | ✅ Pipeline vendre engine |
| Page INVITER privée (non marketplace) | ✅ Pas de billetterie publique inviter |

---

## P1 recommandé

- Deep link mobile → redirect web pour achat VENDRE
- Page web responsive alignée design Event OS
- Métadonnées Open Graph pour partage WhatsApp / réseaux
