# MOTHER CARD DISCOVERY — Phase 8.7

**Date** : 11 juin 2026  
**Question** : Un utilisateur peut-il retrouver sa Mother Card en moins de 3 secondes ?  
**Objectif** : 100 % retrouvable.

---

## Surfaces de découverte

| Surface | Temps estimé | Mécanisme | Statut |
|---------|--------------|-----------|--------|
| **Accueil** | ~1 tap | Tab par défaut · hero cards · titre « Mes Mother Cards » | ✅ PASS |
| **Mes expériences** | ~1 tap | Tab Événements · `ExperienceRowCard` / liste | ✅ PASS |
| **Hub** | ~2 taps | Accueil → carte → hub cinématique | ✅ PASS |
| **Wallet** | ~1 tap | `MotherCardStrip` + passes liés à l'événement | ✅ PASS |
| **Compte** | ~1 tap | `MotherCardStrip` identité → lien vers identité / activité | ✅ PASS |

---

## Détail par surface

### Accueil (`accueil.tsx`)

- Eyebrow « Mother Card »
- 0 carte → `HomeMotherCardOnboarding` (CTA création, pas d'écran vide)
- 1+ carte → `ExperienceHeroCard` cliquable → hub `[id]`
- Refetch au focus garantit la présence post-publish

### Mes expériences (`evenements/index.tsx`)

- Liste complète des événements organisateur
- Filtres statut (publié, brouillon, etc.)
- Refetch au focus

### Hub (`evenements/[id]/index.tsx`)

- Hero cinématique avec titre événement
- Portail groupé Créer / Gérer / Suivre
- Action suivante contextuelle (`resolveEventAction`)

### Wallet (`wallet/index.tsx`)

- Passes invité / staff de l'utilisateur
- Lien vers détail pass `[id]`
- Strip Mother Card sur compte et profil public (Phase 8)

### Compte (`compte/index.tsx`)

- Strip « MOTHER CARD · IDENTITÉ »
- Section « Identité & passeport » → activité événementielle
- Séparation claire identité vs paramètres

---

## Parcours utilisateur (< 3 s)

```
Scénario A — utilisateur revient le lendemain
  Ouvre app → Accueil (tab 0) → voit sa Mother Card → 1 tap hub

Scénario B — cherche dans la liste
  Tab Événements → scroll → tap → hub

Scénario C — cherche un pass reçu
  Tab Wallet → tap pass → détail avec contexte événement
```

---

## Gaps résiduels

| Gap | Impact | Verdict |
|-----|--------|---------|
| Recherche globale cross-tabs | Faible — filtres accueil si > 3 cartes | Acceptable |
| Raccourci direct hub depuis wallet organisateur | Moyen — passe par liste événements | **PARTIAL** UX |

---

## Verdict Phase 8.7

**PASS** — Retrouvable en ≤ 2 taps depuis Accueil ou Événements. Aucune Mother Card publiée ne disparaît après invalidation cache (8.7).
