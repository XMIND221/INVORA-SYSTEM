# FLOW 3 — BILLETTERIE (VENDRE)

**Audit Phase 6.5** — Créer VENDRE → Billets → Partager → Acheter → Scanner.

---

## Parcours organisateur

```
Catégorie (concert/festival/sport/expo → auto VENDRE)
→ Photo → Infos → Lieu → Billetterie (prix + qty)
→ Style → Aperçu → Publier → Reveal → Hub Billets
→ SmartDistributionPanel (6 canaux)
→ scanner-share (codes staff)
```

| Étape | Temps | Friction |
|-------|-------|----------|
| Create 8 steps | **10–18 min** | Lieu bloquant (lat/lng) |
| Publish + reveal | 30 s | ✅ |
| Partager billetterie | 30 s | Lien `invora.app/e/{slug}` — web |
| Config scanner staff | 1–2 min | ✅ |

---

## Parcours acheteur (mobile)

```
Recevoir lien WhatsApp/IG
→ invora.app/e/{slug} (WEB — hors app mobile)
→ Paiement web (implicite)
→ /public/ticket + référence/QR
→ GuestPassExperience
→ Présentation QR à l'entrée
```

| Étape | Dans l'app ? | Friction |
|-------|--------------|----------|
| Découvrir événement | ❌ Web | Sortie app |
| Acheter | ❌ Web | **P0 — pas d'achat mobile** |
| Recevoir billet | ✅ `/public/ticket` | OK si paiement OK |
| Billet pending | ⚠️ | Message erreur, pas de retry paiement |
| Scanner entrée | ✅ Staff | OK |

---

## Points de friction (tous)

| ID | Sévérité | Point de friction |
|----|----------|-------------------|
| T1 | **P0** | Aucun achat in-app — boucle mobile cassée |
| T2 | P1 | 8 étapes create — trop long pour « vendre vite » |
| T3 | P1 | `billets.tsx` read-only — pas de CRUD types |
| T4 | P1 | Canal QR = URL événement, pas deep link billet |
| T5 | P1 | Pending payment — dead-end sans CTA retry |
| T6 | P2 | Deux stacks pass (public vs wallet) — dérive visuelle |
| T7 | P2 | Seulement 4 catégories auto-VENDRE — gala/networking restent INVITER |
| T8 | P2 | Libellés « Envoyer les accès » vs réalité = partage lien public |
| T9 | P2 | Commission affichée étape 5 — jargon avant compréhension produit |
| T10 | P3 | 13 onglets preview avant publish — exhaustif pour billetterie |

---

## Temps boucle complète

| Acteur | Flow | Temps |
|--------|------|-------|
| Organisateur (1er event) | Create + publish + share | **10–18 min** |
| Acheteur (mobile only) | Impossible sans web | **3–8 min** (web) |
| Scan porte | Staff scanner | **< 1 min** ✅ |

---

## Verdict

**PARTIEL**

- **Créer + distribuer + scanner** : opérationnel côté organisateur.
- **Acheter** : hors app — friction majeure pour univers VENDRE mobile-native.

**Critère « comprendre où gagner de l'argent »** : partiellement atteint via Hub Revenus + Wallet, mais chemin fragmenté (3 surfaces).
