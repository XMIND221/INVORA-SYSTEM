# Intégrer le module « Plan de salle » dans le hub événement INVORA

Ce guide s'adresse à Cursor, ou à tout développeur, qui ajoute le plan de salle comme nouveau module du hub de l'événement.

## 1. Ce que contient le module

| Dossier / fichier | Rôle | Dépendances |
| --- | --- | --- |
| `src/seating/` | Moteur pur (TypeScript) : configuration, géométrie, répartition, capacité, validation | aucune |
| `src/state/plannerState.ts` | État de l'interface (`useReducer`) | React |
| `src/components/` | Interface React + rendu SVG | React, Tailwind CSS 4 |
| `src/seating-planner.css` | Jetons et styles du module, tous préfixés (`ink-*`, `copper-*`, `inv-*`) | Tailwind CSS 4 |
| `src/index.ts` | Exports publics | — |

`src/main.tsx`, `src/index.css`, `index.html` et `vite.config.ts` ne servent qu'à la démo autonome. Ils ne sont pas à copier.

Seules dépendances d'exécution : `react` et `react-dom` 18 ou plus récent. Aucune bibliothèque d'animation, d'icônes ou d'état.

## 2. Étapes d'intégration

1. **Copier le module** dans le hub, par exemple :
   ```
   src/modules/seating-plan/
   ├── seating/            ← src/seating/ (sans engine.test.ts si les tests vivent ailleurs)
   ├── state/              ← src/state/
   ├── components/         ← src/components/
   ├── seating-planner.css ← src/seating-planner.css
   └── index.ts            ← src/index.ts
   ```
   Les imports internes sont relatifs : aucun chemin n'est à modifier.

2. **Styles.** Dans la feuille d'entrée Tailwind 4 du hub :
   ```css
   @import "tailwindcss";
   @import "./modules/seating-plan/seating-planner.css";
   ```
   - Tailwind 4 détecte automatiquement les classes des fichiers du module. Si le hub restreint les sources, ajoutez `@source "./modules/seating-plan";`.
   - Les jetons sont préfixés : le thème du hub (couleurs, police, arrondis) n'est pas modifié.
   - **Si le hub est en Tailwind 3,** il faut convertir le bloc `@theme` de `seating-planner.css` en `theme.extend.colors` dans `tailwind.config.js`, avec les mêmes noms (`inv-bg`, `inv-surface`, `inv-text`, `inv-divider`, `ink-100…900`, `copper`, `copper-100…900`). Gardez le reste du fichier tel quel en CSS. Ajoutez aussi le chemin du module dans `content`.
   - **Police :** le module utilise Inter. Si le hub ne la charge pas déjà, ajoutez `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap`.

3. **Monter la page du module** dans le routeur du hub, par exemple sur `/events/:eventId/seating` :
   ```tsx
   import { SeatingPlanner, type PlannerConfig } from '@/modules/seating-plan';

   export function EventSeatingPage({ eventId }: { eventId: string }) {
     const saved = useEventSeatingConfig(eventId);            // à brancher sur l'API du hub
     const save = useSaveEventSeatingConfig(eventId);         // idéalement avec un debounce
     return (
       <div className="h-[calc(100dvh-var(--hub-header-height,0px))]">
         <SeatingPlanner
           key={eventId}
           initialConfig={saved ?? undefined}
           onConfigChange={(config: PlannerConfig) => save(config)}
         />
       </div>
     );
   }
   ```
   - **Hauteur :** `SeatingPlanner` prend 100 % de la hauteur de son parent, avec un minimum de 560 px. Donnez-lui un parent qui occupe l'espace restant sous l'en-tête du hub, pour que le plan s'affiche sans défilement vertical sur desktop.
   - **Accès :** ajoutez une entrée « Plan de salle » dans la navigation du hub de l'événement.

4. **Persistance.** `PlannerConfig` est un objet JSON sérialisable. Stockez-le tel quel, par exemple dans une colonne JSON `seating_config` de l'événement. Au rechargement, `normalizeConfig` corrige toute valeur hors limites.
   Les sièges bloqués sont gardés dans l'état interne (`state.blocked`) et ne sont pas encore exposés par une prop. Pour les persister, ajoutez une prop `onBlockedChange`, comme `onConfigChange`, dans `SeatingPlanner.tsx`.

5. **Tests.** Copiez `src/seating/engine.test.ts` et `src/components/SeatingPlanner.test.tsx` dans la suite du hub. Ils demandent Vitest (ou Jest avec ts-jest), jsdom et `@testing-library/react`. Le test d'interface simule `ResizeObserver` lui-même.

## 3. API utile hors de l'interface

```ts
import { computePlan, validatePlan, planStats, defaultConfig } from '@/modules/seating-plan';

const plan = computePlan(config, { w: 1200, h: 700 }, blocked);
planStats(plan).capacity;   // capacité réelle, calculée depuis les sièges
plan.seats;                 // { id, x, y, zone, state, name… } : billetterie, export, attribution
validatePlan(plan).ok;      // aucun chevauchement, tout dans la salle, capacité exacte
```

Les identifiants de siège (`plan.seats[i].id`, par exemple `round:vip:0:3`) sont stables pour une configuration donnée. Ils peuvent servir à relier un siège à un billet.

## 4. Invite prête pour Cursor

> Intègre le module `invora-plan-de-salle` comme nouveau module « Plan de salle » du hub événement.
> 1. Copie `src/seating`, `src/state`, `src/components`, `src/seating-planner.css` et `src/index.ts` dans `src/modules/seating-plan/`. Ne copie pas `main.tsx`, `index.css`, `index.html` ni `vite.config.ts`.
> 2. Importe `seating-planner.css` dans la feuille Tailwind principale. Si le projet est en Tailwind 3, convertis le bloc `@theme` comme indiqué dans `CURSOR_INTEGRATION.md`.
> 3. Crée la page `EventSeatingPage` sur la route du hub de l'événement et ajoute « Plan de salle » dans la navigation de l'événement.
> 4. Branche `initialConfig` et `onConfigChange` sur la persistance de l'événement (champ JSON `seating_config`, sauvegarde avec debounce de 500 ms).
> 5. Donne au conteneur la hauteur restante sous l'en-tête du hub.
> 6. Ajoute les deux fichiers de tests à la suite existante et vérifie qu'ils passent.
> Ne modifie pas le moteur (`seating/`) sauf si un test l'exige.
