# PRODUCT LOOP — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Valider la boucle produit complète sans saut · écran mort · impasse.

---

## Boucle cible

```
Créer
  ↓
Publier
  ↓
Hub
  ↓
Créer accès
  ↓
Distribuer
  ↓
Scanner
  ↓
Suivre
  ↓
Revenus
```

---

## Validation étape par étape

| # | Étape | Entrée | Sortie | Écran mort ? |
|---|-------|--------|--------|--------------|
| 1 | **Créer** | Accueil CTA · tab Événements | Draft express 4 étapes | ❌ Non |
| 2 | **Publier** | create/publish | MotherCardPublishReveal | ❌ Non |
| 3 | **Hub** | Reveal CTA · accueil tap | Hub cinématique | ❌ Non |
| 4 | **Créer accès** | Hub → invitations/billets | Accès émis | ❌ Non (empty → CTA) |
| 5 | **Distribuer** | SmartDistributionPanel | Lien / pass invité | ❌ Non |
| 6 | **Scanner** | Tab scanner · scanner-share | Scan validé | ❌ Non |
| 7 | **Suivre** | stats · participants · invitations | Métriques live | ❌ Non |
| 8 | **Revenus** | hub wallet · tab Finance | Encaissements | ❌ Non |

---

## Boucles secondaires (fermées)

| Boucle | Chemin retour |
|--------|---------------|
| Supports | Hub → studio → retour hub |
| Équipe | Hub → equipe → badges → scanner |
| Partenaires | Hub → partenaires → finance partenaire |
| Wallet invité | Pass reçu → wallet → détail pass |

---

## Points de friction résolus (8.7)

| Friction | Résolution |
|----------|------------|
| Publish → accueil vide | Refetch queries + focus refetch |
| Publish → « et maintenant ? » | nextStep + 4 CTAs reveal |
| Hub modules manquants | Badges · pass · paramètres dans portail |
| Participants sans suite | CTA distribution + stats restants |

---

## Impasses restantes

| Impasse | Sévérité |
|---------|----------|
| Régénérer support (studio) | Moyen — boucle supports incomplète |
| Scannés par rôle (participants) | Faible — visible ailleurs |

---

## Verdict Phase 8.7

**PASS** — Boucle principale Créer → Revenus navigable sans aide. Supports régénération = seul maillon faible (voir SUPPORT_LIFECYCLE).
