# AUDIT CRÉATION — CREATE FLOW

**Phase 6.5** — 8 étapes wizard analysées utilisateur réel.

---

## Vue d'ensemble

| # | Étape | Temps est. | Charge cognitive |
|---|-------|------------|------------------|
| 1 | Univers (16 catégories) | 1–3 min | **Élevée** |
| 2 | Photo | 1–3 min | Moyenne |
| 3 | Infos | 2–4 min | Moyenne |
| 4 | Lieu | 2–5 min | **Très élevée** |
| 5 | Participants / Billetterie | 2–4 min | Élevée |
| 6 | Style (variantes) | 1–2 min | Élevée (jargon) |
| 7 | Aperçu (13 onglets) | 1–2 min | Moyenne |
| 8 | Publier | 30 s | Faible ✅ |

**Total typique : 7–10 min** | **Best case : 4–6 min** | **Cible sortie : < 5 min** ❌

---

## Analyse par étape

### 1 — Catégorie
- **Disproportionné :** 16 cartes + blueprint horizontal après sélection.
- **Espace inutile :** double scroll (Screen + ScrollView interne).
- **Contenu faible :** catégories dupliquées (Afterwork/Networking même slug, Fashion→gala).
- **Incompréhensible :** « capacités, rôles, DNA et accès » — jargon interne.

### 2 — Photo
- **Incompréhensible :** « Importer affiche » = même action que Galerie.
- **Disproportionné :** hero 200px + mini preview pour étape optionnelle.
- **Contenu faible :** promesse 5 supports avant titre saisi.

### 3 — Infos
- **Friction :** date `AAAA-MM-JJ` manuelle, pas de picker.
- **Espace inutile :** champs optionnels = poids visuel égal aux requis.
- **Contenu faible :** pas de placeholders.

### 4 — Lieu ⚠️ PIQUE D'ABANDON
- **Disproportionné :** 6 paradigmes d'input (GPS, chips, search, paste, venues, preview).
- **Bloquant :** coller adresse sans lat/lng → impossible de continuer.
- **Incompréhensible :** « carte interactive » sans sélection sur carte.
- **Temps :** ~40% du wizard total.

### 5 — Participants
- **Disproportionné :** 13 rôles en cartes 31% largeur.
- **Incompréhensible :** Standard active 100 par défaut au premier tap.
- **Contenu faible :** pas d'aide VIP vs VVIP.
- **Univers INVITER/VENDRE** invisible jusqu'ici.

### 6 — Variantes
- **Incompréhensible :** « 88% distinct », DNA, badges 3 lettres — langage design interne.
- **Redondant :** avec étape 7 preview et smart-defaults catégorie.
- **Espace inutile :** preview pleine + scroll imbriqué 320px.

### 7 — Aperçu
- **Disproportionné :** 13 onglets supports — exhaustif.
- **Bloquant :** erreur sans lien vers étape fautive.
- **CTA :** « Créer la Mother Card » puis étape 8 « Publier » — deux finales.

### 8 — Publier
- **Redondant :** 3e preview affiche (photo + variant + preview + publish).
- **Positif :** reveal post-publish ✅

---

## Header CreateStepHeader

- Mini Mother Card étapes 1–6 : **80–120px overhead** avant que l'utilisateur ait titre/photo.
- « Étape X sur 8 » : honnête mais décourageant.

---

## Verdict CREATE

| Dimension | Score |
|-----------|-------|
| Clarté par étape | 6/10 |
| Proportion contenu/espace | 5.5/10 |
| Temps < 5 min | **Non** (7–10 min typique) |
| Mother Card compréhension en fin | 9/10 (reveal) |
| **Global création** | **6.8/10** |

**Étapes à fusionner/supprimer (Phase 7) :** 6+7 → Style & Supports ; Lieu → express GPS ; Catégorie → 8 univers max.
