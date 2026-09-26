# INVORA V1 — Audit parcours utilisateurs (LIVE uniquement)

**Version produit :** `1.0.0` (`apps/mobile/lib/invora-v1.ts`)  
**Date :** 2026-09-02  
**Usage :** vérification terrain, QA, onboarding équipe  
**Companion QA :** [`MANDAT-QA-CLAUDE-V1.md`](./MANDAT-QA-CLAUDE-V1.md)

---

## 0. Périmètre officiel

### LIVE aujourd’hui

| Métier | Description | Flag |
|--------|-------------|------|
| **INVITER** | Événements privés, Mother Cards, invitations, scan | `inviterOnly: true` |
| **Établissements** | Vitrine Explorer, offres, PayTech, code LIEU | `venueVitrineLive: true` |

### Hors périmètre (ne pas tester comme produit actuel)

- Univers **VENDRE** / concerts / festivals one-shot (`isVendreUiEnabled() === false`)
- Programme **partenaire** (navigation fallback existe, pas produit V1)
- Onglet **Finance** masqué côté mobile
- **Google / Apple Wallet** (`INVORA_V1_INTEGRATIONS` → disabled)
- **CinetPay** (désactivé ; rail = **PayTech**)
- Projet web `_import/` (Lovable) — **pas** l’app officielle
- Mocks web : `VITE_INVITER_MOCK`, `VITE_VENDRE_MOCK`, `VITE_PAYMENTS_MOCK` doivent être `false`

### Intégrations requises en production

| Service | Statut V1 |
|---------|-----------|
| Supabase (auth, DB, RLS, RPC) | Requis |
| PayTech (billets lieux) | Requis |
| Resend (email) | Requis |
| Termii (SMS) | Requis |
| WhatsApp Business | Optionnel |

---

## 1. Architecture UX — 3 couches

```
┌─────────────────────────────────────────────────────────────┐
│  COUCHE 1 — Espace Visiteur (3 onglets)                     │
│  Accès · Explorer · Profil                                    │
├─────────────────────────────────────────────────────────────┤
│  COUCHE 2 — Espace Organisateur (4 onglets)                 │
│  Accueil · Événements · Accès · Profil                      │
│  (pastille centrale = bascule Visiteur ↔ Organisateur)      │
├─────────────────────────────────────────────────────────────┤
│  COUCHE 3 — Chrome Établissement (5 onglets, sous Compte)   │
│  Accueil · Accès(offres) · Vitrine · Scanner · Profil lieu  │
└─────────────────────────────────────────────────────────────┘
```

### Les 3 sens du mot « Accès »

| Contexte | Signification | Route / écran |
|----------|---------------|---------------|
| Onglet visiteur | Billets lieu achetés (rail accueil) | `/(tabs)/accueil` label « Accès » |
| Onglet organisateur | Récupérer une invitation reçue | `/(tabs)/invitations` label « Accès » |
| Profil → Mes accès | Wallet universel (tous passes) | `/(tabs)/compte/wallet` (hors barre) |

### Routes publiques sans session

Source : `apps/mobile/lib/auth-gate.ts`

- `auth/*`, `public/*`, `i/*`, `legal/*`
- `billets/*`, `explorer/*`, `party-seat/*`
- Tabs : `accueil`, `explorer`, `billets` uniquement

Tout le reste (wallet, compte, pro, admin, create) → **connexion obligatoire**.

---

## 2. Les 6 types d’utilisateurs

| # | Type | Rôle backend typique | Espace UX principal |
|---|------|----------------------|---------------------|
| 1 | **Visiteur** | `participant` ou aucun | Visiteur |
| 2 | **Invité** | `participant` après claim | Visiteur (+ wallet) |
| 3 | **Organisateur privé** | `organisateur` | Organisateur |
| 4 | **Gérant établissement** | pro validé + owner lieu | Chrome établissement |
| 5 | **Agent scanner** | `scanner` (seul ou + autre) | Scanner hub ou chrome lieu |
| 6 | **Administrateur** | `admin` | Organisateur + admin |

Un même compte peut cumuler plusieurs types (ex. gérant + orga mariage).

---

## 3. Parcours 1 — Visiteur (sans compte → avec compte)

### 3.1 Persona

Personne qui découvre INVORA, cherche un lieu, achète un billet, ou consulte ses achats.

### 3.2 Premier lancement (téléchargement App Store / Play Store)

| Étape | Action utilisateur | Écran attendu | Vérifier |
|-------|-------------------|---------------|----------|
| V-L01 | Ouvre l’app | Splash → onglet **Accès** | Pas de crash, pas d’écran blanc |
| V-L02 | Refuse / ignore connexion | Accès + Explorer accessibles | Pas de redirect forcé login |
| V-L03 | Scroll Accès sans achat | État vide explicite | CTA vers Explorer, pas de données fictives |
| V-L04 | Onglet Explorer | Liste lieux publiés | Images, noms réels (pas placeholder « Lorem ») |
| V-L05 | Recherche texte | Résultats filtrés | Debounce, pas de freeze UI |
| V-L06 | Saisit `LIEU-XXXXXX` + Entrée | Fiche lieu directe | Code invalide → message clair |
| V-L07 | Colle lien vitrine | Résolution slug/UUID/LIEU | Priorité LIEU > slug > UUID |
| V-L08 | « Près de moi » | Lieux géolocalisés | Permission GPS demandée une fois |
| V-L09 | Tap carte lieu | Vitrine publique | Logo, offres, code LIEU visible |
| V-L10 | Tap offre billet | Checkout | Prix, quantité, fenêtre vente |
| V-L11 | Paiement PayTech | WebView / redirect PayTech | Env `EXPO_PUBLIC_PAYTECH_ENV` = test ou prod |
| V-L12 | Succès paiement | Confirmation + lien pass | Pas de mock « paiement simulé » en prod |
| V-L13 | Annulation paiement | Écran annulé | Retour vitrine possible |
| V-L14 | Crée compte / se connecte | Auth Supabase | Email ou téléphone selon config |
| V-L15 | Profil → Mes accès | Pass QR billet | QR scannable, infos lieu correctes |
| V-L16 | Rail onglet Accès | Billet listé | Cohérence avec wallet |
| V-L17 | Partage « Viens avec moi » | Message avec LIEU + lien | Lien HTTPS cliquable WhatsApp |
| V-L18 | Favoris / Agenda | Lieu sauvegardé | Persiste après relance app |
| V-L19 | Bascule Organisateur | 4 onglets orga | Pas de perte session |
| V-L20 | Retour Visiteur | 3 onglets visiteur | État conservé |

### 3.3 Données à ne jamais voir (visiteur)

- Écran choix univers VENDRE
- Mother Card create flow
- Chrome établissement 5 onglets (sans rôle pro)
- Données d’un autre utilisateur (fuite RLS)
- Montants ou offres non publiées

### 3.4 Points de friction connus à documenter si reproduits

- 3 sens « Accès » peuvent confondre un testeur neuf
- Wallet hors barre = découverte via Profil seulement
- `invora://` non cliquable WhatsApp si `EXPO_PUBLIC_PUBLIC_CLAIM_URL` absent

---

## 4. Parcours 2 — Invité (invitation privée)

### 4.1 Persona

Invité à mariage, gala, réunion — reçoit lien ou code de l’organisateur.

### 4.2 Parcours complet

| Étape | Action | Écran / route | Vérifier |
|-------|--------|---------------|----------|
| I-L01 | Reçoit lien WhatsApp `/i/{ref}` | — | URL HTTPS en prod, pas `invora://` seul |
| I-L02 | Ouvre lien dans app | `app/i/[ref].tsx` | `InviteClaimScreen` |
| I-L03 | Code secret requis | Champ saisie | Erreur si code faux (`guest-claim-errors`) |
| I-L04 | Pas de compte | Prompt inscription/connexion | Pas de claim anonyme si politique l’exige |
| I-L05 | Claim réussi | Confirmation + type accès | VIP, invité, famille, staff… |
| I-L06 | Profil → Mes accès | Digital pass | QR + nom événement + date |
| I-L07 | Jour J — présente QR | — | Scan côté orga (parcours 3/5) |
| I-L08 | Reclaim même lien | Refus ou message | Pas de double allocation abusive |
| I-L09 | Lien expiré / invalide | `ProductErrorScreen` | Code `link_expired` ou équivalent |
| I-L10 | Organisateur onglet Accès | Saisie code événement | Même moteur que visiteur LIEU |

### 4.3 Sécurité claim (à vérifier sans modifier)

- Secret code non devinable (longueur, rate limit RPC)
- Pas d’énumération d’événements via brute force slug
- RLS : invité ne voit que son pass
- Pas de fuite `events.secret` côté anon

---

## 5. Parcours 3 — Organisateur privé (INVITER)

### 5.1 Persona

Organise un événement fermé — mariage, cérémonie, réunion institutionnelle.

### 5.2 Onboarding organisateur

| Étape | Action | Vérifier |
|-------|--------|----------|
| O-L01 | Connexion + bascule Organisateur | 4 onglets visibles |
| O-L02 | Accueil orga | Dashboard, pas de données mock |
| O-L03 | Événements → Créer | Entrée directe catégorie (pas écran Univers) |
| O-L04 | Étape 1 Catégorie | Familles MC INVITER seulement |
| O-L05 | Étape 2 Gestion | Solo / collaboratif |
| O-L06 | Étape 3 Événement | Titre, date, lieu |
| O-L07 | Étape 4 Photo | Upload réel, pas asset placeholder forcé |
| O-L08 | Étape 5 Accès | Types invités, capacités |
| O-L09 | Étape 6 Aperçu | Récap avant publish |
| O-L10 | Publication | Hub événement actif |
| O-L11 | Hub — Communication | Lien claim généré |
| O-L12 | Partage WhatsApp | Warning si URL non HTTPS |
| O-L13 | Création invités batch | Multi-select si activé |
| O-L14 | Stats | Envoyés / réclamés / scannés |
| O-L15 | Scanner hub | Caméra, résultats valide/invalide |
| O-L16 | Collaborateur ajouté | Droits limités selon rôle |
| O-L17 | Événement non sur Explorer | Privé = hors vitrine publique |
| O-L18 | Onglet Accès (orga) | Récupérer invitation reçue ailleurs |

### 5.3 Create flow — 6 étapes exactes (V1)

Source : `apps/mobile/lib/create-flow-steps.ts` → `V1_CREATE_STEPS`

1. Catégorie  
2. Gestion  
3. Événement  
4. Photo  
5. Accès  
6. Aperçu  

**Absent en V1 :** étape « Univers » (VENDRE masqué).

---

## 6. Parcours 4 — Gérant d’établissement

### 6.1 Persona

Responsable musée, hôtel, centre culturel — vend des billets via PayTech.

### 6.2 Phase A — Devenir professionnel

| Étape | Route | Vérifier |
|-------|-------|----------|
| E-L01 | Profil → Espace établissement | `ProfessionalStatusWorkspace` |
| E-L02 | Soumettre dossier | Statut « en attente » |
| E-L03 | Admin valide (parcours 6) | Notification / statut mis à jour |
| E-L04 | Créer lieu | Formulaire création |
| E-L05 | Accès chrome 5 onglets | Barre du bas remplacée |

### 6.3 Phase B — Chrome établissement (quotidien)

| Onglet | Route racine | Actions clés |
|--------|--------------|--------------|
| Accueil | `.../etablissement` | Dashboard ventes, raccourcis |
| Accès | `.../etablissement/offres` | CRUD offres, lots, tarifs |
| Vitrine | `.../etablissement/partager` | Partage, cartes sociales, messages |
| Scanner | `.../etablissement/scanner` | Scan billets achetés |
| Profil | `.../etablissement/profil` | Identité, slug, LIEU, QR |

### 6.4 Parcours publication lieu

| Étape | Action | Vérifier |
|-------|--------|----------|
| E-L06 | Compléter profil (logo requis) | Readiness gate |
| E-L07 | Slug / lien vitrine | Copiable, unique |
| E-L08 | Code `LIEU-XXXXXX` | Affiché, recherche Explorer |
| E-L09 | Créer offre payante | Prix, stock, fenêtre |
| E-L10 | Publier vitrine | Visible Explorer |
| E-L11 | Carte sociale — refresh variantes | Pas d’éditeur texte manuel |
| E-L12 | CTA carte = lien vitrine | Pas « PARTICIPER » vers app store |
| E-L13 | Plaque marque sur export | `EstablishmentMedallion` |
| E-L14 | Revenus | Écran revenus cohérent PayTech |
| E-L15 | Équipe → scanner | Redirige vers scanner (pas équipe séparée) |

### 6.5 Distinction compte perso vs profil lieu

| Élément | Compte perso (`/(tabs)/compte`) | Profil lieu (`.../profil`) |
|---------|--------------------------------|----------------------------|
| Nom affiché | Utilisateur | Établissement |
| Photo | Avatar user | Logo lieu |
| LIEU code | Non | Oui |
| Slug vitrine | Non | Oui |

**Test obligatoire :** onglet Profil du chrome établissement ne doit **pas** afficher le profil perso.

---

## 7. Parcours 5 — Agent scanner

### 7.1 Deux contextes

| Contexte | Accès | Navigation |
|----------|-------|------------|
| Événement INVITER | Code équipe / staff | Hub événement → scanner |
| Établissement | Membre lieu | Chrome → Scanner |

### 7.2 Protocole dual-device (réf. `docs/REAL_SCANNER_TEST.md`)

| Scénario | Résultat attendu |
|----------|------------------|
| Scan QR valide | Succès < 2 s |
| Re-scan même QR | `already_used` |
| QR aléatoire | `invalid_qr` |
| QR expiré | `expired` |
| Mode avion → scan → sync | Queue offline, 0 perte |
| Retour réseau | Auto-sync `AppState` |

### 7.3 Rôle scanner seul

Navigation réduite : **Scanner + Profil** (pas Événements ni Explorer pro).

---

## 8. Parcours 6 — Administrateur

| Étape | Action | Vérifier |
|-------|--------|----------|
| A-L01 | Connexion compte admin | Rôle `admin` actif |
| A-L02 | Liste dossiers pro | Demandes en attente |
| A-L03 | Valider établissement | Gérant accède chrome |
| A-L04 | Refuser dossier | Message côté gérant |
| A-L05 | Bridge admin mobile | `EXPO_PUBLIC_APP_URL` → Vite admin |
| A-L06 | Pas d’escalade privilège | Tests `security_fix_admin_privilege_escalation` |

---

## 9. Parcours transverses (tous utilisateurs)

### 9.1 Authentification

| Cas | Attendu |
|-----|---------|
| Inscription email | Confirmation si activée |
| Connexion mot de passe | Erreurs explicites (`test-auth-password-errors`) |
| Passwordless / OTP | Rate limit Supabase respecté |
| Déconnexion | Routes protégées inaccessibles |
| Session expirée | Redirect auth, pas de données stale |

### 9.2 Deep links

| Lien | Destination |
|------|-------------|
| `invora://i/{ref}` | Claim invité |
| `invora://explorer/etablissement/{key}` | Vitrine |
| Lien HTTPS claim | Page web `/i/` puis app |

### 9.3 Notifications

| Type | Action tap |
|------|------------|
| Billet acheté | Route wallet ou accueil |
| Invitation | Route claim |
| Pro validé | Route établissement |

### 9.4 Erreurs produit

Tout écran d’erreur doit avoir : code, message humain, action primaire, pas de stack trace visible.

---

## 10. Matrice capacités

| Capacité | Visiteur | Invité | Orga | Gérant | Scanner | Admin |
|----------|:--------:|:------:|:----:|:------:|:-------:|:-----:|
| Explorer sans compte | ✅ | ✅ | ❌* | ✅ | ❌ | ✅ |
| Acheter billet lieu | ✅ | ✅ | ✅** | — | ❌ | ✅ |
| Claim `/i/` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Créer MC INVITER | ❌ | ❌ | ✅ | ✅** | ❌ | ✅ |
| Gérer offres PayTech | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Scanner | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Valider dossiers pro | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Voir revenus lieu | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |

\* Bascule Visiteur possible.  
\** Même compte, espaces différents.

---

## 11. Scénario bout-en-bout QA (ordre recommandé)

```
Jour 0 — Admin valide dossier pro test
Jour 1 — Gérant complète profil + offre + publie + partage LIEU
Jour 1 — Visiteur A achète billet (PayTech test)
Jour 1 — Scanner valide entrée Visiteur A
Jour 2 — Organisateur crée mariage INVITER + partage lien
Jour 2 — Invité B claim + présente QR
Jour 2 — Scanner événement valide Invité B
Jour 3 — Visiteur C trouve lieu via Explorer search
Jour 3 — Gérant exporte carte sociale avec LIEU
```

Chaque étape = capture écran + horodatage + compte utilisé + résultat PASS/FAIL.

---

## 12. Références code

| Domaine | Fichier |
|---------|---------|
| Périmètre V1 | `apps/mobile/lib/invora-v1.ts` |
| Navigation | `apps/mobile/lib/navigation-engine.ts` |
| Auth gate | `apps/mobile/lib/auth-gate.ts` |
| Chrome lieu | `apps/mobile/hooks/useVenueChromeRoute.ts` |
| LIEU | `apps/mobile/lib/venue-discovery-key.ts` |
| Create flow | `apps/mobile/lib/create-flow-steps.ts` |
| Claim | `apps/mobile/app/i/[ref].tsx` |
| Explorer | `apps/mobile/components/visitor/VisitorExplorerWorkspace.tsx` |

---

*Document vivant — mettre à jour à chaque changement de `INVORA_V1` ou migration majeure.*
