# POST PUBLISH FLOW — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : 0 perte de contexte après publication d'une Mother Card.

---

## Flow cible

```
Créer (express 4 étapes)
  → Publier (MotherCardPublishReveal)
  → Mother Card visible immédiatement (Accueil · Mes expériences · Wallet si accès)
  → Prochaine action explicite (distribution ou billetterie)
```

---

## Problème identifié (avant 8.7)

| Étape | Symptôme | Cause |
|-------|----------|-------|
| Publication | « Votre univers est en ligne » sans suite claire | CTA unique « Ouvrir le Hub » |
| Accueil | Liste vide après publish | Cache `organizer-events` non rafraîchi |
| Mes expériences | Idem | Pas de `useFocusEffect` refetch |
| Wallet | Accès organisateur absents | Pas d'invalidation `wallet-accesses` |

**Verdict avant correctifs** : **FAIL** — perte de contexte (« Et maintenant ? »).

---

## Correctifs appliqués (Phase 8.7)

### 1. Invalidation cache à la publication

**Fichiers** : `hooks/useCreateMotherCard.ts`, `components/create/MotherCardPublishReveal.tsx`

- `refetchQueries(['organizer-events'])` — liste organisateur à jour
- `invalidateQueries(['organizer-event', userId, eventId])` — hub prêt
- `invalidateQueries(['wallet-accesses'])` — wallet organisateur synchronisé

### 2. Écran reveal enrichi

**Fichier** : `MotherCardPublishReveal.tsx`

| Question flow | Réponse UI |
|---------------|------------|
| Où suis-je ? | « Votre univers est en ligne » + titre événement |
| Que viens-je de faire ? | Mother Card animée + supports générés (aperçu horizontal) |
| Que faire maintenant ? | Prochaine étape : « créer vos accès » (inviter) ou « activer la billetterie » (vendre) |
| Suite logique ? | CTA primaire « Piloter mon événement » → Hub |

**Actions secondaires** :
- Distribution → `invitations` ou `billets` selon univers
- Scanner → onglet scanner
- « Voir mes Mother Cards » → Accueil (avec refetch au focus)

### 3. Rafraîchissement au retour

**Fichiers** : `app/(tabs)/accueil.tsx`, `app/(tabs)/evenements/index.tsx`

- `useFocusEffect` → `refetch()` à chaque focus d'onglet

---

## Matrice post-publication

| Surface | Visible après publish ? | Chemin |
|---------|-------------------------|--------|
| Accueil | ✅ Oui | Tab Accueil · `ExperienceHeroCard` |
| Mes expériences | ✅ Oui | Tab Événements · liste organisateur |
| Hub | ✅ Oui | CTA « Piloter mon événement » |
| Wallet | ✅ Si accès provisionnés | Invalidation query wallet |
| Reveal | ✅ Oui | Écran publish (remplace create stack) |

---

## Tests de validation

| # | Scénario | Attendu | Statut |
|---|----------|---------|--------|
| 1 | Publier en mode Inviter | Accueil affiche la Mother Card < 2 s | ✅ Code |
| 2 | Tap « Voir mes Mother Cards » | Accueil non vide | ✅ Code |
| 3 | Tab Événements | Même Mother Card listée | ✅ Code |
| 4 | Tap « Piloter » | Hub cinématique ouvert | ✅ Code |
| 5 | Tap « Distribution » | Écran invitations (inviter) | ✅ Code |
| 6 | Mode Vendre | Prochaine étape billetterie + route billets | ✅ Code |

---

## Verdict Phase 8.7

**PASS** — Le flow post-publication répond aux 4 questions sans impasse. Validation terrain recommandée sur device réel (cache réseau lent).
