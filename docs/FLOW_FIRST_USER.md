# FLOW 1 — PREMIER UTILISATEUR

**Audit Phase 6.5** — Parcours réel, sans tutoriel, sans documentation.

---

## Parcours testé

### Organisateur (première visite)

```
Landing public → Auth OTP → Accueil (vide) → Créer ma première Mother Card
→ 8 étapes wizard → Publier → Reveal WOW → Hub
```

### Invité (première visite)

```
Landing public → scroll → Accès immédiat → Code/QR → Pass digital
(sans compte)
```

---

## Mesures

| Métrique | Valeur | Cible sortie |
|----------|--------|--------------|
| Temps avant première action | **20–90 s** (landing scroll) | < 10 s |
| Temps avant première Mother Card | **10–15 min** | < 5 min |
| Temps avant compréhension produit | **30–60 s** (si hero lu) | < 10 s |
| Temps invité → QR visible | **45 s** (deep link) / **1.5–2.5 min** (manuel) | < 3 min ✅ |

---

## Ce que l'utilisateur comprend

| Évident (< 10 s) | Partiel (10–60 s) | Confus (> 60 s ou jamais) |
|------------------|-------------------|---------------------------|
| Plateforme événementielle premium | Créer → distribuer → scanner | Qu'est-ce qu'une Mother Card ? |
| Connexion rapide (OTP) | Un événement = une carte | Différence Hub / Accueil / Expériences |
| Invités peuvent entrer sans compte (si scroll) | Supports auto-générés | INVITER vs VENDRE — quand choisir ? |
| | | Pourquoi « J'ai déjà un accès » = login ? |
| | | Wallet = quoi pour un invité ? |

---

## Ruptures critiques du flow

1. **« Commencer » ne crée rien** — scroll vers galerie marketing, pas vers auth ni wizard.
2. **« J'ai déjà un accès » → login** — un invité avec invitation rebondit ou crée un compte par erreur.
3. **Auth obligatoire avant toute création** — pas de preview ni essai sans compte.
4. **8 étapes avant « en ligne »** — étape Lieu = plus gros risque d'abandon.
5. **Terminologie instable** — expérience / événement / univers / Mother Card / Hub interchangeables.
6. **Date `AAAA-MM-JJ` manuelle** — hostile mobile, pas de picker.

---

## Temps par persona

| Persona | Premier résultat utile | Temps |
|---------|------------------------|-------|
| Invité avec code deep link | Pass + QR | **~45 s** ✅ |
| Staff scanner | Session active | **~30 s** ✅ |
| Nouvel organisateur | Mother Card publiée + Hub | **10–15 min** ❌ |
| Organisateur retour | Hub événement existant | **~5 s** ✅ |

---

## Verdict global

### **PARTIEL**

| Dimension | Note |
|-----------|------|
| Invité (QR à la porte) | COMPRIS |
| Staff scanner | COMPRIS |
| Organisateur première Mother Card | PARTIEL |
| Compréhension produit < 10 s | **CONFUS** |

**Raison :** Le parcours invité fonctionne. Le parcours organisateur est long, les CTAs landing sont inversés, et « Mother Card » n'est pas compris avant l'étape 8 sans contexte préalable.

---

## Actions prioritaires (Phase 7 — pas Phase 6.5)

1. Corriger CTAs landing : Commencer → auth/create ; J'ai un accès → lookup code.
2. Réduire wizard à 4–5 étapes express pour premier événement.
3. Une phrase Mother Card sur landing + accueil vide.
4. Date picker natif étape Infos.
