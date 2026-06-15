# HOME POLISH — Phase 8.8

**Date** : 11 juin 2026  
**Objectif** : Une seule action principale · Mother Card au centre · Créer ou Continuer.

---

## Audit par cas

| Cas | Avant 8.8 | Après 8.8 | Action principale |
|-----|-----------|-----------|-------------------|
| **0 expérience** | Onboarding + icône sparkles | Mock Mother Card visuel + 1 CTA | **Créer** |
| **1 expérience** | Titre + bouton secondaire + carte | Carte hero 220px seule · hint « Continuer » | **Continuer** (tap carte) |
| **5 expériences** | CTA « Nouvelle » en haut + liste | 1ère carte featured · lien création en bas | **Continuer** (1ère carte) |
| **20 expériences** | Filtres dès 4 cartes | Filtres dès **8** cartes · lien création discret | **Continuer** + recherche si besoin |

---

## Changements (`accueil.tsx`)

- Suppression du bouton **Nouvelle Mother Card** concurrent en haut (≥ 2 cartes → lien texte en bas)
- **1 carte** : pas de titre redondant · eyebrow « Votre Mother Card » · carte featured
- **scroll={count > 2}** : 0–2 cartes sans scroll inutile
- Filtres/recherche repoussés à 8+ événements

## Onboarding (`HomeMotherCardOnboarding.tsx`)

- Mock Mother Card gradient (barre or · titre · meta)
- CTA unique : **Créer ma Mother Card**
- Suppression du bloc icône générique

---

## Hiérarchie visuelle

```
0 carte  → Mock MC + CTA Créer
1 carte  → Hero MC (action = Continuer)
N cartes → Hero[0] featured + liste + lien Créer
```

---

## Verdict Phase 8.8

**PASS** — Une action principale par état · Mother Card centrée · éléments non essentiels retirés ou repoussés.
