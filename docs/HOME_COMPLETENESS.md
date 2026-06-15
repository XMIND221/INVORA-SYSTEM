# HOME COMPLETENESS — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : L'accueil ne doit jamais être vide — toujours utile quel que soit le nombre de Mother Cards.

---

## Cas audités

| Cas | Comportement | Statut |
|-----|--------------|--------|
| **0 Mother Card** | `HomeMotherCardOnboarding` — greeting · hero · CTA « Créer ma première expérience » | ✅ PASS |
| **1 Mother Card** | Hero card directe · CTA « Nouvelle Mother Card » secondaire | ✅ PASS |
| **5 Mother Cards** | Liste hero cards · pas de filtres (seuil > 3) | ✅ PASS |
| **20+ Mother Cards** | Recherche + filtres statut · chips `EXPERIENCE_FILTERS` | ✅ PASS |

---

## Réponses aux 4 questions (Accueil)

| Question | 0 carte | 1+ carte |
|----------|---------|----------|
| Où suis-je ? | Eyebrow « Mother Card » | « Mes Mother Cards » |
| Que viens-je de faire ? | N/A (onboarding) | Carte la plus récente en tête |
| Que faire maintenant ? | CTA création | Tap carte → hub · ou nouvelle carte |
| Prochaine étape ? | Express creation | Hub action suivante |

---

## Composants

| Composant | Rôle |
|-----------|------|
| `HomeMotherCardOnboarding` | État 0 — jamais vide |
| `ExperienceHeroCard` | Carte premium cliquable |
| `CtaButton` Nouvelle Mother Card | Toujours visible si ≥ 1 |
| Filtres + recherche | Si `events.length > 3` |
| `useFocusEffect` refetch | Post-publish sync |

---

## États erreur

| État | UI |
|------|-----|
| Loading | Skeleton 2 cartes |
| Offline | `OfflineState` + retry |
| Erreur API | `ErrorState` + retry |
| Filtre vide | « Aucune Mother Card pour ce filtre » (pas accueil global vide) |

---

## Gaps résiduels

| Gap | Impact |
|-----|--------|
| Pas de tri explicite (date / statut) au-delà filtres | Faible |
| Pas de raccourci scanner depuis accueil | Par design (tab scanner) |

---

## Verdict Phase 8.7

**PASS** — Accueil utile dans tous les cas. Correction refetch 8.7 élimine l'accueil vide post-publication.
