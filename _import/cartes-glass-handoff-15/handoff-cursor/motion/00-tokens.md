# 00 — Tokens motion

## Courbes
| Nom | Valeur | Usage |
|---|---|---|
| `out` | cubic-bezier(0.22, 1, 0.36, 1) | entrées, tracés |
| `inOut` | cubic-bezier(0.65, 0, 0.35, 1) | reflets, masques, progression |
| `exit` | cubic-bezier(0.4, 0, 1, 1) | sorties |

## Springs (`withSpring`)
| Nom | Config | Comportement |
|---|---|---|
| `soft` | damping 20 · stiffness 190 · mass 1 | se pose en ≈ 520 ms, dépassement < 2 % |
| `firm` | damping 26 · stiffness 380 · mass 1 | ≈ 280 ms, sans dépassement visible |

Équivalent Web (utilisé dans l'aperçu) : soft ≈ cubic-bezier(0.34, 1.2, 0.64, 1) sur 520 ms ; firm ≈ cubic-bezier(0.3, 1.05, 0.5, 1) sur 300 ms.

## Durées (ms)
press 90 · micro 180 · step 260 · progress 280 · scanNo 320 · scanOk 420 · publish 640 · claim 760 · pass 820

## Distances
Entrée verticale 10–24 px · étapes 24 px · refus 8 px · inclinaison max 8° (rotateX) · scale min 0.96

## Couleurs motion
- Signature : night #0B0E13 · ivory #F4EFE6 · copper #D98A4A · ember #E4703A · gold #D4AF37
- Sens (scanner) : ok #17834F (fond) / #22C27A (accent) · refusé #C6363C · réseau #F2A33A · neutre #151922

Le cuivre et l'ivoire signent la marque ; le vert, le rouge et l'ambre portent le sens.

## Réduction des animations (règle globale)
Source : `useReducedMotion()` (Reanimated) ou `AccessibilityInfo.isReduceMotionEnabled()` + écoute `reduceMotionChanged`. Web : `prefers-reduced-motion: reduce`.

Si actif :
- pas de translation, rotation, scale, reflet ni secousse ;
- opacité uniquement, 150 ms maximum ;
- tracés (coches, croix, contours) affichés pleins ;
- haptiques conservées (ce n'est pas du mouvement) ;
- contenu du scanner inchangé.

## Performance
- Animer uniquement `transform` et `opacity` sur le thread UI. Exception : hauteur à l'insertion d'une ligne (07).
- Aucune boucle hors état « Vérification… » du scanner.
- Android : `rotateX` exige `{ perspective }` en premier dans le tableau `transform`. En cas d'artefacts, retirer `rotateX` et garder translate + opacity.
- Ombres : animer l'opacité d'une vue d'ombre séparée, jamais `elevation`.
