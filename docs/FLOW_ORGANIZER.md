# FLOW 2 — ORGANISATEUR

**Audit Phase 6.5** — Créer → Publier → Distribuer → Inviter → Scanner → Suivre.

---

## Parcours idéal vs réel

| Étape | Attendu utilisateur | Réel dans l'app | Clics |
|-------|---------------------|-----------------|-------|
| Créer | Wizard rapide | 8 étapes, ~7–10 min | 8+ |
| Publier | Moment de succès | Reveal WOW ✅ | 1 |
| Distribuer | Partager lien/QR | SmartDistributionPanel ✅ | 1–2 |
| Inviter | Gérer accès par rôle | Stats + partage public — **pas d'envoi individuel** | 2–3 |
| Scanner | Scanner à l'entrée | **CTA → « Accès refusé »** (tab caché) | 2–3 ❌ |
| Suivre | Voir qui est entré | Revenus / Statistiques — données OK, chemin confus | 2+ |

---

## Clics inutiles identifiés

| # | Friction | Clics perdus |
|---|----------|--------------|
| 1 | Hub « Prochaine action » accès → **Revenus** au lieu d'Invitations | +1 |
| 2 | Hub → Gérer → Scanner → Ouvrir scanner (encore bloqué) | +2 |
| 3 | Accueil ≈ Expériences (même liste) | Navigation redondante |
| 4 | Chaque module hub : cover + hero répétés | Scroll excessif |
| 5 | Statistiques re-héberge distribution déjà sur Invitations | Duplication |
| 6 | ExperienceHeroCard : « Prochaine action » affiché mais tap = hub seulement | 1 tap sans effet direct |

---

## Retours arrière

- Create : linéaire, pas de hub avant publish — OK.
- Hub modules : `HubCompactHeader` push hub (pas back) — historique empilé.
- Draft : « Créer la Mother Card » depuis hub → `publish` sans wizard — confusion si brouillon incomplet.

---

## Écrans redondants

1. **Accueil + Expériences** — même `ExperienceHeroCard`, filtres, recherche.
2. **Revenus hub + Wallet tab + finance/index** — trois surfaces argent.
3. **Distribution** sur Invitations, Billets, Statistiques.
4. **badges / pass-digitaux** — routes existantes, absentes du portail groupé.

---

## Rupture P0 : Scanner organisateur

Tous les CTAs scanner (`publish reveal`, hub next action, équipe) pointent vers `/(tabs)/scanner`.

L'écran vérifie `showScannerTab` (tab visible dans nav) — **pas** la permission `scanner.use`.

Résultat : organisateur avec droits voit **« Accès refusé »**.

---

## Rupture P0 : Invitations mal routées

`create_access` / `send_access` / `manage_access` → `evenements/[id]/wallet` (Revenus).

L'utilisateur cherche à inviter, arrive sur les finances.

---

## Verdict

| Dimension | Score |
|-----------|-------|
| Créer → Publier | 8/10 |
| Distribuer | 7/10 |
| Inviter | 5/10 |
| Scanner | **2/10** |
| Suivre | 7/10 |
| **Flow global organisateur** | **6.5/10** |

**Verdict : PARTIEL** — structure hub solide, deux ruptures P0 bloquent le jour J.
