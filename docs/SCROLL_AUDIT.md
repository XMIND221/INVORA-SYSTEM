# SCROLL AUDIT — Phase 8.8

**Date** : 11 juin 2026  
**Objectif** : Réduire le scroll inutile sur Accueil · Hub · Compte · Wallet.

---

## Méthode

Estimation hauteur contenu vs viewport (~740px iPhone) · `scroll` prop `Screen`.

---

## Résultats

| Écran | Cas | Scroll avant | Scroll après 8.8 | Gain |
|-------|-----|--------------|------------------|------|
| **Accueil** | 0 carte | Oui | **Non** (contenu centré) | ✅ |
| **Accueil** | 1 carte | Oui | **Non** | ✅ |
| **Accueil** | 2 cartes | Oui | **Non** | ✅ |
| **Accueil** | 5+ cartes | Oui | Oui (nécessaire) | — |
| **Hub** | Standard | Oui | Oui · **~25% moins de blocs** | ✅ |
| **Compte** | Standard | Oui | **Non** (`scroll={false}`) | ✅ |
| **Wallet** | Peu d'accès | Oui | **Conditionnel** (`scroll={hasAccesses}`) | ✅ |
| **Wallet** | Organisateur | Oui | Oui (finance) | — |

---

## Techniques appliquées

1. **`scroll={false}`** quand contenu < viewport (compte · accueil 0–2)
2. **Suppression blocs** hub (état · outils)
3. **Limitation trust** strip (2 items)
4. **Filtres repoussés** à 8+ cartes (accueil · mes expériences)
5. **CTA secondaire** en lien texte (pas de bloc bouton)

---

## Scroll restant justifié

- Hub avec portail complet (12 modules)
- Wallet avec longue liste passes
- Accueil 20+ Mother Cards

---

## Verdict Phase 8.8

**PASS** — Scroll réduit sur 4 écrans cibles pour les cas les plus fréquents (0–2 MC · compte).
