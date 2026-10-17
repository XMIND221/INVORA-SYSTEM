# INVORA — Couvertures des catégories « Le rideau »

Remplace les 8 photos de l'étape 1/6 « Type d'événement ». Images déjà recadrées (sans logo ni texte) et étalonnées dans le même ton chaud : **aucun filtre à ajouter dans le code**.

## Contenu
- `images/cover-XX-<slug>-wide-3x.png` — 1038×642 (tuile large 346×214 pt) — renommer en `@3x` si le projet l'exige
- `images/cover-XX-<slug>-tile-3x.png` — 504×570 (tuile paire 168×190 pt)
- `covers.json` — titres, nombre de types, sous-titres, mise en page, hauteurs, chemins d'images
- `preview.png` — rendu de référence

Les 8 catégories existent dans les deux formats : la mise en page peut changer sans nouvelles images. Convertir en WebP au build pour alléger.

## Grille (rythme éditorial)
2 colonnes, gap 10, padding horizontal 12.
- **01 Famille & Célébrations** : pleine largeur (span 2), hauteur **214**, image `wide`
- **02 → 07** : paires, hauteur **190**, image `tile`
- **08 Institutionnel & Officiel** : pleine largeur, hauteur **176**, image `wide` (cover, centrée)

## Tuile — calques de bas en haut
1. Fond `#0B0E13`, radius **22**, bordure 1 px `rgba(232,201,138,0.30)`, ombre `0 14px 30px rgba(40,25,10,0.22)`, overflow hidden.
2. Image (cover).
3. Dégradé vertical : `rgba(11,9,7,0.20)` à 0 % → `rgba(11,9,7,0)` à 28 % → `rgba(11,9,7,0.90)` à 100 %.
4. Haut gauche (14, 13) : `01 · 5 TYPES` — Geist Mono 10, interlettrage 0.18em, `#E8C98A`.
5. Haut droit (11, 10) : cercle 26, bordure 1 px `rgba(232,201,138,0.5)`, chevron 12 px `#E8C98A`.
6. Bas (gauche 14, droite 14, bas 13), colonne gap 7 :
   - Titre : Playfair Display **italique 500**, 24 (large) / 16 (paire), interligne 1.08, `#F6EFE3`
   - Filet : 22×1 `#E8C98A`
   - Sous-titre : Geist 10.5 `#D6D0C6`, une ligne, ellipsis — `subtitleLong` sur les larges, `subtitleShort` sur les paires

## Animation (discrète, en boucle)
- **Zoom lent** : scale 1.04 → 1.09, sinusoïde, période ≈ 18 s, décalage 0.8 rad par tuile.
- **Reflet doré** : bande `linear-gradient(110deg, transparent, rgba(255,236,200,0.30), transparent)` (≈ 28 % de la largeur) qui traverse de gauche à droite en **1.5 s**, toutes les **7 s**, décalée de 0.55 s par tuile.
- Respecter « Réduire les animations » : tout désactiver.
- React Native : `Animated.loop` + `useNativeDriver: true` pour le scale ; reflet via `expo-linear-gradient` animé en translateX.

## Polices
Playfair Display (italique 500), Geist, Geist Mono — Google Fonts.

## Note qualité
Sources 463×920 : les exports @3x sont agrandis. Pour une netteté parfaite, remplacer plus tard par des photos HD aux mêmes cadrages (README et JSON restent valables).
