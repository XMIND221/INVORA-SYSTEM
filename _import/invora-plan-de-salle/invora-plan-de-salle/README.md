# INVORA · Plan de salle

Configurateur intelligent de plan de salle, sur une seule page : en-tête discret, barre de configuration compacte, plan SVG calculé automatiquement. Aucune modale, aucun panneau latéral, aucun placement manuel.

Stack : **React 18 · TypeScript · Tailwind CSS 4 · SVG · Vite 6 · Vitest**. Aucune bibliothèque d'animation : les transitions sont en CSS et respectent `prefers-reduced-motion`.

## Lancer le projet

Prérequis : Node.js 18 ou plus récent.

```bash
cd invora-plan-de-salle
npm install
npm run dev        # http://localhost:5173
```

Autres commandes :

```bash
npm test           # 32 tests Vitest (moteur + interface)
npm run typecheck  # vérification TypeScript stricte
npm run build      # build de production dans dist/
npm run preview    # sert le build sur http://localhost:4173
```

## Fonctionnalités

**Dispositions.** Il y a douze dispositions. Les six du brief viennent en premier : table ronde, rectangulaire, carrée, en U, rangées, sans table. Six dispositions événementielles suivent : cabaret, banquet impérial, salle de classe, cocktail, amphithéâtre et théâtre à l'italienne (parterre, loges, balcons).

**Deux modes de calcul.**
- **Par tables** (par défaut) : vous fixez le nombre de tables (ou de rangées) et les places par table. La capacité vaut exactement tables × places.
- **Par invités** : vous fixez le nombre d'invités, et le nombre de tables est calculé.

L'amphithéâtre et le théâtre à l'italienne sont toujours calculés par invités.

**Zones d'invités.** Les zones VIP, Presse et PMR (plus Loges en théâtre à l'italienne) ont chacune une couleur, leurs propres tables et une bande sur le plan. La zone VIP est placée au plus près de la scène, et Standard reçoit le reste. En mode Par tables, chaque zone occupe des tables entières et le total ne change pas.

**Modèles de lieux.** Grand Théâtre National de Dakar (salle, hall banquet, salle de conférence) et Théâtre Daniel-Sorano, avec leur capacité. Un dépassement de capacité est signalé.

**Espacement.**
- *Auto* étire les allées pour occuper toute la salle.
- *Serré*, *Standard* et *Aéré* utilisent un écart fixe.

**Sièges indisponibles.** Toucher un siège le rend indisponible.
- En mode Par invités, la zone concernée s'agrandit pour placer tous ses invités.
- En mode Par tables, la capacité ne change pas, et les invités d'une zone qui n'ont plus de siège sont signalés.

**Interface.** Seul l'essentiel est visible par défaut : les six dispositions du brief et leurs deux réglages. « Autres » déplie les dispositions événementielles, et « Options avancées » le mode de calcul, l'espacement, le lieu et les zones, dans la barre elle-même, sans menu par-dessus le plan.

**Plans denses.** Un plan dense n'est jamais réduit au point de devenir illisible : il s'agrandit et défile. Le zoom et le bouton « Vue d'ensemble » sont dans la barre d'état, jamais par-dessus le plan.

**Contrôle continu.** La barre d'état revérifie le plan à chaque changement :
- capacité ;
- sièges dans la salle ;
- aucun siège sur une table ;
- aucun siège ni aucune table superposés ;
- zones séparées.

## Architecture

```
src/
├── seating/                  Moteur pur : aucune dépendance au DOM ni à React
│   ├── types.ts              Types partagés
│   ├── catalog.ts            Dimensions réelles (m), dispositions, zones, lieux, espacements
│   ├── config.ts             État de configuration : défauts, normalisation, lieux, répartition par zone
│   ├── geometry.ts           Calcul des sièges : ronde (360°/N), rectangle, carré, U, cabaret, mange-debout
│   ├── scene.ts              Répartition des tables : meilleure grille, rangées avec allées, gradins en arc
│   ├── plan.ts               Mise à l'échelle de la salle, attribution des places, sortie en pixels
│   ├── capacity.ts           Chiffres affichés, tous dérivés des sièges réellement calculés
│   ├── validate.ts           Validation géométrique (SAT, grille spatiale)
│   └── engine.test.ts        Tests du moteur, dont une batterie de 1 008 plans
├── state/plannerState.ts     Source unique d'état (useReducer)
├── components/
│   ├── SeatingPlanner.tsx    Composant principal
│   ├── PlannerHeader.tsx     En-tête et chiffres clés
│   ├── ConfigBar.tsx         Barre de configuration
│   ├── LayoutPicker.tsx      Boutons de disposition (radiogroup, flèches clavier)
│   ├── Stepper.tsx, Segmented.tsx, ZoomControls.tsx
│   ├── PlanStage.tsx         Surface de la salle : mesure (ResizeObserver), défilement
│   ├── PlanView.tsx          Rendu SVG : sièges mémoïsés, transitions, survol
│   ├── StatusBar.tsx         Résumé, échelle, légende, contrôle géométrique
│   └── icons.tsx
├── seating-planner.css       Styles du module : jetons Nocturne recolorés (#0B0E13 / cuivre), préfixés
├── index.css                 Démo autonome uniquement
└── index.ts                  Exports pour l'intégration
```

Unités : le moteur calcule en mètres, avec des dimensions réelles (chaise 46 × 44 cm, 62 cm par convive). `computePlan(config, viewport, blocked, zoom)` convertit ensuite le plan en pixels.

## Intégration dans INVORA

Le guide complet, avec une invite prête pour Cursor, est dans [`CURSOR_INTEGRATION.md`](CURSOR_INTEGRATION.md).

```tsx
import { SeatingPlanner } from './modules/seating-plan';
// dans la feuille Tailwind 4 du hub : @import "./modules/seating-plan/seating-planner.css";

<div className="h-[calc(100dvh-64px)]">              {/* le module prend 100 % de son parent */}
  <SeatingPlanner initialConfig={saved} onConfigChange={(cfg) => save(cfg)} />
</div>
```

Les jetons du module sont préfixés (`ink-*`, `copper-*`, `inv-*`) et ses styles globaux sont limités à `.inv-planner`. Le thème du hub n'est pas modifié.

## Tests

`npm test` lance 32 tests.

- **Le brief :**
  - table ronde de 8 → 8 sièges à 45° ;
  - rectangulaire et carrée → sièges sur les quatre côtés ;
  - U ouvert en haut ;
  - 5 × 12 = 60 ;
  - 3 × 8 = 24 ;
  - exemples 6 × 10, 4 × 4 et 30 sans table ;
  - changement de type ;
  - mise à jour de la capacité ;
  - redimensionnement.
- **Les fonctions v2 :** zones, mode Par invités, cabaret, sièges indisponibles, Grand Théâtre National (1 800 invités), gradins.
- **Une batterie géométrique :** 1 008 plans couvrant les 12 dispositions, les 2 modes, avec et sans zones, 3 espacements et des écrans de 360 à 1920 px. Aucun chevauchement, aucun siège hors de la salle, capacité exacte.
- **L'interface (Testing Library) :** clics sur les dispositions, boutons + et −, saisie, zones, modèle de lieu, siège indisponible, redimensionnement, réinitialisation, absence de modale.
