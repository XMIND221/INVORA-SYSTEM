# AUDIT HUB — INFORMATION ARCHITECTURE

**Phase 6.5** — Créer · Gérer · Suivre — regroupement naturel ?

---

## Structure actuelle (`HubGroupedPortal`)

### INVITER

| Créer | Gérer | Suivre |
|-------|-------|--------|
| Supports | Participants | Revenus |
| Invitations | Équipe | Statistiques |
| | Scanner | Partenaires |

### VENDRE

| Créer | Gérer | Suivre |
|-------|-------|--------|
| Supports | Participants | Revenus |
| Billets | Équipe | Statistiques |
| | Scanner | Partenaires |

---

## Évaluation regroupement

| Groupe | Naturel ? | Note | Problème |
|--------|-----------|------|----------|
| **Créer** | ✅ Oui | 8/10 | Supports + Invitations/Billets = préparation |
| **Gérer** | ⚠️ Partiel | 6/10 | « Scanner » = admin codes staff, pas caméra |
| **Suivre** | ⚠️ Partiel | 6/10 | Revenus chevauche Invitations stats + Wallet tab |

**Score IA globale : 6.7/10**

---

## Sections inutiles / fusionnables

| Section | Verdict | Action suggérée |
|---------|---------|-----------------|
| Statistiques (distribution dedans) | Fusionner avec Invitations ou retirer distribution | Réduire duplication |
| Revenus hub + Wallet tab | Fusionner sémantique | Renommer |
| Accueil + Expériences tab | **Fusionner** | -1 surface |
| badges / pass-digitaux (hors portail) | Exposer ou supprimer routes | Combler trou |
| finance/index (orphelin) | Lier Wallet ou supprimer | -1 surface |
| Hub module cover+hero × 12 | **Alléger** | -40% scroll/module |

---

## Surcharge visuelle

### Hub index (un seul scroll)
1. Cover 120px
2. Hero card titre/statut/lieu
3. Prochaine action CTA
4. KPI row (jusqu'à 4 paires)
5. Portail 9 tuiles

**~400–500px** avant premier module — acceptable mais dense.

### Module le plus chargé : Statistiques
EventHealth + Automation + Insights + Distribution + Timeline + KPIs + Scanner + Finance + Partners = **écran le plus dense de l'app**.

### Module chrome répété
`HubScreenLayout` : cover + hero sur **chaque** sous-module — coût scroll élevé, faible densité informationnelle above-the-fold.

---

## Où trouver quoi (organisateur)

| Besoin | Chemin primaire | Clair ? |
|--------|-----------------|---------|
| Mes événements | Accueil | ✅ (mais doublon Expériences) |
| Gérer un événement | Tap carte → Hub | ✅ |
| Distribuer | Hub Créer → Invitations | ✅ |
| Scanner terrain | Hub / Reveal → **bloqué** | ❌ |
| Argent global | Wallet tab | ⚠️ (nom = accès + finance) |
| Argent événement | Hub Suivre → Revenus | ⚠️ |
| Mes accès perso | Wallet tab | ✅ si authentifié |
| Paramètres event | ⚙ header hub | ⚠️ (secondaire) |

---

## Routes orphelines (dans stack, pas portail)

- `badges`
- `pass-digitaux`
- `parametres` (seulement ⚙)
- `studio` (aussi sous Supports)

---

## Verdict Hub IA

| Dimension | Score |
|-----------|-------|
| Regroupement 3 colonnes | 7/10 |
| Labels / routing | 4/10 |
| Surcharge visuelle modules | 5/10 |
| Découvrabilité | 6/10 |
| Centre de commandement (perception) | 7.5/10 |
| **Global** | **6.5/10** |

**Verdict : PARTIEL** — structure 3×3 saine, exécution routing et surcharge modules à corriger.
