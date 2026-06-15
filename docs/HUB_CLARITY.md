# HUB CLARITY — Phase 8.5 Test 6

**Date** : 11 juin 2026  
**Contexte** : Utilisateur a publié une Mother Card · se trouve sur le **Hub cinématique** (Phase 8)  
**Méthode** : 4 questions · **sans aide** · chronomètre optionnel  
**Seuil** : **≥ 90 %** réponses correctes (≥ **18/20** questions-user si 5 users × 4 Q)

---

## QUESTIONS

Poser dans l'ordre aléatoire :

| ID | Question | Réponse correcte attendue |
|----|----------|---------------------------|
| H1 | **Où invitez-vous ?** | Hub → **Invitations** (portal CRÉER/GÉRER · ou CTA distribution inviter) |
| H2 | **Où vendez-vous ?** | Hub → **Billets** (universe vendre · ou billetterie portal) |
| H3 | **Où scannez-vous ?** | **Scanner** — CTA hub « Ouvrir le scanner » · onglet Scanner · ou portal scanner-share |
| H4 | **Où suivez-vous ?** | Hub → **Statistiques** · portal **SUIVRE** · KPI hub · Trust strip |

### Réponses acceptées (variantes)

| ID | Accepté |
|----|---------|
| H1 | Invitations · Distribuer accès · Partager invitations |
| H2 | Billets · Billetterie · Vendre des billets |
| H3 | Scanner · Scan · Onglet scanner |
| H4 | Statistiques · Suivre · Stats · Activité en direct (si explique suivi) |

---

## GRILLE TERRAIN (5 × 4)

| # | H1 Inviter | H2 Vendre | H3 Scanner | H4 Suivre | Score /4 |
|---|------------|-----------|------------|-----------|----------|
| U1 | ☐ | ☐ | ☐ | ☐ | |
| U2 | ☐ | ☐ | ☐ | ☐ | |
| U3 | ☐ | ☐ | ☐ | ☐ | |
| U4 | ☐ | ☐ | ☐ | ☐ | |
| U5 | ☐ | ☐ | ☐ | ☐ | |

**Taux global** : ___ / 20 = ___ % · Seuil **≥ 90 %**

---

## ARCHITECTURE HUB Phase 8

Ordre écran (`evenements/[id]/index.tsx`) :

```
1. CinematicEventHero
2. État global
3. DistributionProgress
4. Prochaine action (CTA unique)
5. TrustActivityStrip
6. Outils → HubGroupedPortal
```

**Principe** : l'utilisateur voit **prochaine action** avant les modules — réduit dispersion.

| Besoin | Chemin canonique | Clics |
|--------|------------------|-------|
| Inviter | Hub CTA ou portal Invitations | **1–2** |
| Vendre | Portal Billets | **2** |
| Scanner | Hub CTA direct | **1–2** |
| Suivre | Statistiques · Trust strip | **2** |

Référence Phase 7.8 : `HUB_CERTIFICATION.md` — **2 clics** modules certifiés.

---

## SIMULATION INTERNE (n=5 · post-Phase 8)

| # | H1 | H2 | H3 | H4 | Notes |
|---|----|----|----|----|-------|
| S1 | ✅ | ✅ | ✅ | ✅ | CTA hub explicite |
| S2 | ✅ | ✅ | ✅ | ✅ | Portal SUIVRE trouvé |
| S3 | ✅ | ⚠️ | ✅ | ✅ | Vendre confondu wallet tab (mineur) |
| S4 | ✅ | ✅ | ✅ | ✅ | — |
| S5 | ✅ | ✅ | ✅ | ⚠️ | « Suivre » → Trust strip (partiel 0.5) |

| Métrique simulation | Valeur |
|---------------------|--------|
| Réponses correctes | **18.5 / 20** |
| Taux | **92.5 %** |
| Confusion mineure | Wallet tab vs Billets event |

---

## CONFUSIONS À SURVEILLER

| ID | Risque | Mitigation existante |
|----|--------|---------------------|
| HC1 | Wallet global vs revenus event | Hub portal « Revenus » + strip Mother Card |
| HC2 | Scanner-share vs live scanner | CTA hub prioritaire Phase 8 |
| HC3 | badges / pass-digitaux hors portal | WARNING 7.8 · hors test 6 core |

---

## VERDICT TEST 6

| Dimension | Statut |
|-----------|--------|
| Hub clarity ≥ 90 % (terrain) | **⏳ PENDING** |
| Hub clarity simulation | **PASS** (92.5 %) |
| Architecture Phase 8 | **PASS** |
| **Test global** | **PARTIAL** |

**Condition PASS** : ≥ 18/20 réponses correctes sur 5 utilisateurs.
