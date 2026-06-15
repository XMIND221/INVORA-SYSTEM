# UX AUDIT — INVORA V1

**Date :** 2025-06-01  
**Méthode :** Simulation 5 personas · parcours bout-en-bout · aucune modification code

---

## Personas simulés

| Persona | Objectif | Succès ? |
|---------|----------|----------|
| Nouvel utilisateur | Comprendre INVORA en 60s | ⚠️ Partiel |
| Participant | Trouver son pass | ✅ Via access/ticket |
| Organisateur | Créer + publier + inviter | ⚠️ Long, VENDRE cassé |
| Partenaire | Voir commissions | ⚠️ Finance cachée |
| Staff Scanner | Scanner à l’entrée | ✅ Si lien reçu |

---

## 1. Nouvel utilisateur

### Parcours
`/` → `/public` → auth ou `/public/access`

### Points de perte
| # | Moment | Problème | Clics |
|---|--------|----------|-------|
| 1 | Landing | Stats fictives → perte confiance | 0 |
| 2 | CTA multiples | « Créer » vs « Accès immédiat » — pas de hiérarchie | 1 |
| 3 | Auth email | 3 écrans (enter → verify → password) | 3+ |
| 4 | Post-auth | Accueil dense sans tutoriel | 4+ |

### Surcharge cognitive
- 4 quick actions + hero + KPI + continuer + partenaire
- **Score : 7/10** (élevé)

**Sévérité : P1**

---

## 2. Participant (invité)

### Parcours idéal
SMS lien → `/public/access?code=…` → pass

### Parcours alternatif (compte)
Auth → Wallet tab → carte pass

### Points de perte
| # | Moment | Problème |
|---|--------|----------|
| 1 | `/public/pass` | Route existe, **jamais liée** |
| 2 | Wallet tab | Mélange passes + finance si organisateur |
| 3 | QR personnel (compte) | Confondu avec pass événement |

### Rapidité
- Lookup code : **2 clics** ✅
- Avec compte : **4–6 clics** ⚠️

**Sévérité : P2**

---

## 3. Organisateur — création Mother Card

### Parcours
Accueil → Créer → 8 étapes → Publish → Hub

### Clics minimum (sans retours)
| Étape | Écran | Clics cumulés |
|-------|-------|---------------|
| 1 | Category | 2 |
| 2 | Variant | 3 |
| 3 | Info | 4 |
| 4 | Location | 5 |
| 5 | Participants | 6 |
| 6 | Photo | 7 |
| 7 | Preview | 8 |
| 8 | Publish | 9 |
| Hub | Aperçu | 10 |

### Points de perte critiques
| # | Problème | Sévérité |
|---|----------|----------|
| 1 | **VENDRE** : hub modules visibles mais wizard force inviter | **P0** |
| 2 | Étape 5 sans contexte « pourquoi ces rôles » | P1 |
| 3 | Publish : distribution preview avec faux eventId | P1 |
| 4 | Pas de « sauvegarder et quitter » explicite | P2 |

### Temps estimé premier événement
- **15–25 min** (vs Eventbrite ~5 min pour draft basique)

**Sévérité : P0 (VENDRE) · P1 (longueur)**

---

## 4. Organisateur — exploitation Hub

### Parcours
Hub Aperçu → module (ex. Invitations)

### Points de perte
| # | Moment | Problème | Retours arrière |
|---|--------|----------|-----------------|
| 1 | Aperçu | Scroll 2000px+ avant modules | 0 |
| 2 | Nav chips | 12 items horizontaux — scroll mental | 0 |
| 3 | Invitations | Voir liste, **pas envoyer** | 1 |
| 4 | Pass digitaux | CTA vers wallet tab — changement de contexte | 2 |
| 5 | Studio | Hors nav principale — découverte accidentelle | 2+ |

### Clics typiques « envoyer 10 invitations »
- Aperçu → Invitations → (dead end) → retour → Partenaires ?  
- **Parcours non abouti** — pas d’action envoi UX

**Sévérité : P0 (actions manquantes) · P1 (densité index)**

---

## 5. Partenaire

### Parcours
Accueil quick action → `/finance/partenaire` (stack cachée)

### Points de perte
| # | Problème |
|---|----------|
| 1 | Tab Finance invisible — découverte par hasard |
| 2 | Hub partenaires ≠ finance partenaire |
| 3 | Web a plus de features — frustration mobile |

**Sévérité : P1**

---

## 6. Staff Scanner

### Parcours A (lien)
`/public/scanner?token=…` → scan ✅

### Parcours B (compte staff)
Auth → Scanner tab (caché) → sélection événement → scan

### Points de perte
| # | Problème |
|---|----------|
| 1 | Tab scanner absent de la barre |
| 2 | Mission staff vs scanner public — deux UX |
| 3 | Offline : pas de feedback clair avant sync |

**Sévérité : P1**

---

## Cartographie « utilisateur perdu »

```
Landing ──stats fake──► méfiance
    │
    ├─► Auth (3 écrans) ──► Accueil dense
    │         │
    │         ├─► Créer (8 steps) ──► VENDRE broken ──► abandon
    │         │
    │         ├─► Hub index (scroll infini) ──► où cliquer ?
    │         │         │
    │         │         ├─► Invitations (read-only) ──► dead end
    │         │         ├─► Pass digitaux ──► wallet tab ??? 
    │         │         └─► Studio (hidden) ──► introuvable
    │         │
    │         ├─► Wallet tab ──► passes + finance mélangés
    │         │
    │         └─► Scanner (hidden tab) ──► non découvert
    │
    └─► Public access ──► OK (meilleur parcours invité)
```

---

## Métriques UX synthétiques

| Métrique | Valeur | Cible premium |
|----------|--------|---------------|
| Écrans mobile (routes) | ~54 | — |
| Clics création → hub | 9–12 | ≤6 |
| Clics lookup pass | 2 | ✅ |
| Retours arrière hub moyen | 2–3/module | ≤1 |
| Surcharge accueil | Haute | Basse |
| Cohérence terminologie | Faible | Haute |

---

## Cohérence inter-rôles

| Concept | Organisateur voit | Participant voit | Problème |
|---------|-------------------|------------------|----------|
| Wallet | Passes + revenus | Passes seuls | Même tab |
| Scanner | Ops + public | Public seul | Routes multiples |
| Partenaire | Hub + finance | N/A | Deux entrées |

**Sévérité globale UX : P1** — parcours invité/public solides ; organisateur surchargé et incomplet.
