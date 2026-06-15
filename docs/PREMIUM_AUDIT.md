# PREMIUM AUDIT — INVORA V1

**Date :** 2025-06-01  
**Scope :** DNA · Variantes · Sous-styles · Supports · Affiches · Billets · Badges · Pass

---

## Verdict

La couche **créative premium** est le **différenciateur** d’INVORA. Elle est **convaincante en create**, **affaiblie en hub**, **générique en public lookup**.

| Asset | Premium perçu | Cheap / générique | Répétitif |
|-------|---------------|-------------------|-----------|
| DNA / Category | 7/10 | — | Non |
| Variantes | 7/10 | — | Pattern picker |
| Sous-styles | 6/10 | Quelques variants | Oui |
| Supports live | 8/10 | — | Non |
| Affiches (preview) | 7/10 | Hub studio | — |
| Billets | 5/10 | Table hub | Oui |
| Badges | 5/10 | Preview statique | Oui |
| Pass digitaux | 6/10 | `DigitalPassCard` OK | Template unique |

**Score premium global : 6/10** (create 8, ops 4, public 5)

---

## 1. DNA & Category Universe

**Fichiers :** `lib/category-universe.ts`, `PremiumCategoryCard`

### Forces
- Univers narratifs (Inviter, Vendre, Célébrer…)
- Visuels catégorie distincts
- Motion `FadeInView`

### Faiblesses
- Textes parfois marketing > action
- Pas de preview DNA avant choix final

**Sévérité : P2**

---

## 2. Variantes & Sous-styles

**Fichiers :** `lib/creative-variants.ts`, `StyleVariantPicker`, `SubStylePicker`

### Forces
- Pipeline design graphique (`design-graphic-systems.ts`)
- Identité engine (`design-identity-engine.ts`)

### Cheap / répétitif
- **Même UI picker** pour variant et sub-style
- Variantes peu différenciées visuellement sur **hub** (pas de re-render Mother Card)

### Manque
- Aperçu full-bleed avant publish
- Comparaison côte à côte variants

**Sévérité : P1**

---

## 3. Supports & Live Render

**Fichier :** `LiveSupportRender`, `lib/support-types.ts`

### Verdict : **MEILLEUR COMPOSANT PREMIUM** ✅
- Rendu temps réel invitation/affiche
- Aligné Canva / Figma feel

### Cassure
- Hub `studio.tsx` : téléchargement → `Alert.alert('Prochainement')` → **cheap instantané**

**Sévérité : P0 (studio download)**

---

## 4. Affiches

| Contexte | Qualité |
|----------|---------|
| Create preview | Premium |
| Hub studio | Fonctionnel, pas export |
| Public | N/A |

**Manque :** export PNG/PDF réel, partage social natif.

**Sévérité : P1**

---

## 5. Billets

| Contexte | Qualité |
|----------|---------|
| Create (inviter quote) | OK |
| Hub billets | **Table admin** — Eventbrite 2015 |
| Public ticket lookup | Minimal |

### Cheap signals
- Pas de billet visuel premium dans hub
- Types de billets = lignes texte

**Sévérité : P1**

---

## 6. Badges

| Contexte | Qualité |
|----------|---------|
| Hub badges | Liste + compteurs |
| Preview | Limitée |

### Répétitif
- Même pattern que billets/participants (HubDataTable)

**Sévérité : P2**

---

## 7. Pass digitaux

**Fichiers :** `DigitalPassCard`, `GuestPassExperience`, hub `pass-digitaux.tsx`

### Forces
- Carte pass visuelle correcte
- Wallet offline banner

### Cheap
- Apple/Google Wallet stubs
- Un seul template visuel dominant

### Confus
- Hub « Pass digitaux » redirige vers wallet tab — **cassure premium narrative**

**Sévérité : P1**

---

## 8. Benchmark concurrence

| Dimension | Ticketmaster | Canva | INVORA |
|-----------|--------------|-------|--------|
| Ticket art | Standard | — | **Potentiel fort** |
| Brand kit | Faible | **Fort** | Fort (create) |
| Pass mobile | **Fort** (Wallet) | — | Stubs |
| Badge design | Standard | — | Non abouti |

---

## 9. Éléments « cheap » inventaire

| # | Élément | Où |
|---|---------|-----|
| 1 | Alert « Prochainement » | wallet, studio |
| 2 | HubDataTable partout | hub modules |
| 3 | Ionicons grid portal | hub index |
| 4 | Stats landing hardcodées | public landing |
| 5 | `#888` résiduels | team, scanner |
| 6 | Empty states sans illustration | hub |
| 7 | Published status brut | liste events |
| 8 | Preview badge statique | hub badges |

---

## 10. Éléments différenciants à protéger

1. `LiveSupportRender` — ne pas diluer
2. `MotherCardVisual` — étendre hors create
3. Category universe storytelling
4. `CinematicHero` landing
5. `ScannerFullScreenResult` — micro-moment premium

---

## Recommandations premium (audit)

1. **P0** — Implémenter ou **retirer** Apple/Google/PDF (pas d’Alert)
2. **P0** — Hub billets/badges : preview visuel Mother Card, pas table seule
3. **P1** — Studio dans nav + export réel
4. **P1** — 3+ templates pass distincts par variant
5. **P2** — Unifier pickers variant/sub-style en flow unique
