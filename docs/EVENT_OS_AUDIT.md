# EVENT OS AUDIT — INVORA V1

**Date :** 2025-06-01  
**Scope :** Health · Timeline · Insights · Wallet · Scanner · Automation · Blueprints

---

## Verdict global

Event OS = **couche intelligence** superposée au Hub. **Utile en concept**, **gadget en exécution** sur mobile : beaucoup de **lecture**, peu d’**action**.

| Module Event OS | Utile | Gadget | Manque |
|-----------------|-------|--------|--------|
| Health Score | ⚠️ | Partiel | Actions liées au score |
| Timeline | ⚠️ | Partiel | Filtres, drill-down |
| Insights | ❌ | Oui | Recommandations actionnables |
| Automation | ⚠️ | Partiel | Exécution auto réelle |
| Smart Distribution | ❌ | Oui | Envoi réel |
| Smart Wallet Forecast | ⚠️ | Partiel | Projections financières réelles |
| Smart Scanner Insights | ✅ | Non | — |
| Smart Partner Insights | ⚠️ | Partiel | Web parity |
| Blueprints | ❌ | Oui | Templates applicables |

---

## 1. Health Score

**Fichier :** `EventHealthCard`, `lib/event-health-engine.ts`

### Ce qu’il fait
- Score composite (invitations, billets, équipe, etc.)
- Affichage gauge + label

### Utile ?
- **Oui** si lié à une action (« améliorer score → envoyer invitations »)
- **Gadget** actuellement : score sans CTA direct

### Manque
- Historique score
- Seuils configurables organisateur

**Sévérité : P2 (gadget) · P1 si gardé sur index**

---

## 2. Timeline

**Fichier :** `EventTimeline`, `lib/event-timeline-engine.ts`

### Ce qu’il fait
- Entrées chronologiques synthétiques (publish, invitations, scans…)

### Utile ?
- **Moyennement** — bon pour audit trail mental
- **Gadget** sur index hub (scroll, pas prioritaire)

### Manque
- Liens vers modules source
- Filtre par type d’événement

**Sévérité : P2**

---

## 3. Insights Panel

**Fichier :** `EventInsightsPanel`, `lib/event-insights-engine.ts`

### Ce qu’il fait
- Messages texte type « X invitations en attente »

### Utile ?
- **Non en l’état** — duplique KPI + next action
- **Gadget** — pas de priorisation ni dismiss

### Recommandation audit
Fusionner avec **une seule** « next best action » ou retirer de l’index.

**Sévérité : P1 (redondant)**

---

## 4. Automation Banner

**Fichier :** `EventAutomationBanner`, `lib/event-automation-engine.ts`

### Ce qu’il fait
- Suggestions automation (rappels, relances…)

### Utile ?
- **Potentiel fort** — core Event OS
- **Gadget** — suggestions sans bouton « activer »

### Manque
- Toggle automation réel
- Logs d’exécution

**Sévérité : P1**

---

## 5. Smart Distribution Panel

**Fichier :** `SmartDistributionPanel`, `lib/event-distribution-engine.ts`

### Ce qu’il fait
- Canaux (WhatsApp, lien, QR…) avec copy/share

### Utile ?
- **Partiellement** — copy link OK
- **Gadget** — pas de tracking canal, pas d’envoi batch

**Sévérité : P1 (promesse > livraison)**

---

## 6. Smart Wallet Forecast

**Fichier :** `SmartWalletForecast`, hub wallet

### Utile ?
- Projection visuelle — **moyen**
- Données réelles limitées si peu de transactions

**Sévérité : P2**

---

## 7. Scanner (Event OS angle)

**Fichiers :** `SmartScannerInsights`, `useScannerStats`

### Verdict : **UTILE** ✅
- Stats terrain, devices, offline sync
- Seul module Event OS avec **boucle action** (scan → résultat)

**Sévérité : N/A (garder)**

---

## 8. Blueprints

**Fichier :** `BlueprintPicker`, `lib/event-blueprint-engine.ts`

### Ce qu’il fait
- Templates configuration événement

### Utile ?
- **Non exposé** dans parcours principal
- **Gadget** — picker sans application one-tap

**Sévérité : P2 (cacher ou implémenter)**

---

## 9. Hook central

**`useEventIntelligence`** agrège health, automation, insights, distribution, timeline.

### Problème architecture produit
- **1 hook → 5 widgets** sur hub index
- Coût mental + scroll >> valeur actionnable

---

## Matrice gadget vs utile

```
                    ACTIONNABLE
                         ▲
                         │
         Scanner ●       │
                         │
    Automation ○         │    Health ○
    Distribution ○       │
                         │
    Insights ●           │    Timeline ○
    Blueprints ●         │
                         │
    ─────────────────────┼────────────────────► LISIBLE
                         │
                    (gadget quadrant = bas-droite)
```

**4 modules sur 8** tombent en gadget sur mobile.

---

## Ce qui manque à Event OS (vrai OS)

| Capability | Eventbrite | INVORA |
|------------|------------|--------|
| Email campaigns | ✅ | RPC ? non UI |
| Reminders auto | ✅ | Banner only |
| Capacity alerts | ✅ | Health partial |
| Revenue forecast | ✅ | Forecast partial |
| Check-in analytics | ✅ | Scanner ✅ |
| A/B ticket types | ❌ | ❌ |

---

## Recommandation Event OS (audit)

1. **P0** — Retirer stack Event OS de hub **index** → page `statistiques` ou `insights` dédiée
2. **P0** — Chaque insight = 1 CTA vers module
3. **P1** — Automation avec toggle réel
4. **P2** — Blueprints : appliquer ou supprimer
