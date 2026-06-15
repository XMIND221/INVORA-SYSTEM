# AUDIT COMPTE — ACCOUNT SIMPLIFICATION

**Phase 6.5** — Mon identité · Passeport · Profil · QR · Paramètres · Sécurité.

---

## Architecture actuelle (6 écrans)

| Écran | Contenu | Longueur scroll |
|-------|---------|-----------------|
| Hub `compte/index` | Nom, INVORA ID, 5 menus, version | 1 viewport ✅ |
| Identité | QR card, share, toggle profil public | 1 viewport ✅ |
| Activité | Passport 4 stats + 3 espaces | 1–1.5 viewport |
| Profil public | Nom, ville, bio, **même toggle public** | 1 viewport |
| Sécurité | Email, session, mot de passe web, logout | Scroll inutile |
| Préférences | Scanner shortcut, version (encore) | Scroll inutile |

---

## Problèmes identifiés

### Scroll inutile
- Sécurité et Préférences : `Screen scroll` sur ~3 lignes — sensation vide.
- Activité : 3 cartes espaces + passport — acceptable.

### Texte excessif
- Faible globalement post-Phase 5.
- Share identité : payload technique `invora://profile/...` — pas un lien humain.
- Sécurité : « Géré sur INVORA Web » sans lien ni instruction.

### Erreurs bloquantes
- `profil-public.tsx` : **`return null`** pendant chargement — flash blanc.
- Identité : double source nom (Auth vs Universal profile) — déconnexion perçue.
- INVORA ID local `INV-{slice}` vs serveur — pas expliqué.
- Alertes espace indisponible — OK mais sans alternative.

### Pages trop longues
- Aucune page compte n'est trop longue.
- **Fragmentation** est le vrai problème : 5 destinations pour 2 concepts (identité + profil public).

### Duplications

| Élément | Où | Impact |
|---------|-----|--------|
| Toggle profil public | Identité + Profil public | Confusion état |
| Version app | Hub + Préférences | Redondant |
| QR + INVORA ID | Hub menu + Identité | Double entrée OK si fusion |

---

## Évaluation par section

| Section | Compris < 5 s ? | Verdict |
|---------|-----------------|---------|
| Mon identité INVORA | Oui (identité screen) | ✅ |
| Passeport | Partiel — caché dans Activité | ⚠️ |
| Profil | Non — 2 écrans | ❌ |
| QR | Oui sur identité | ✅ |
| Paramètres | Partiel — prefs = scanner + version | ⚠️ |
| Sécurité | Partiel — dead-end mobile | ⚠️ |

---

## Recommandations

1. **Fusionner Identité + Profil public** → un écran « Profil ».
2. **Un seul toggle** profil public.
3. **Hub 3 items** : Profil · Activité · Paramètres.
4. **Passeport visible** sur hub (ligne compacte).
5. **Skeleton** sur profil-public au lieu de null.
6. **Share** : lien lisible, pas `invora://`.

---

## Score Compte

| Métrique | Score |
|----------|-------|
| Clarté | 7/10 |
| Simplicité | 6.5/10 |
| Scroll / longueur | 8/10 |
| Erreurs bloquantes | 7/10 (flash blanc = -1) |
| **Global** | **7.1/10** |
