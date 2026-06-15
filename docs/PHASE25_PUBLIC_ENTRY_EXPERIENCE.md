# PHASE 25 — Public Entry Experience

> **Phase 25A** — refonte premium immersive de `/public` : voir section [25A](#phase-25a--premium-immersive-landing) en bas de ce document.

## Objectif

Remplacer l'écran Connexion/Inscription comme première ouverture par une **INVORA Public Home** compréhensible en moins de 5 secondes, sans tutoriel ni compte obligatoire.

**Périmètre :** UX mobile uniquement — aucune modification backend, Wallet, Scanner, Finance, Partenaires, Permissions ou Rôles.

---

## Routes publiques

| Route | Rôle |
|-------|------|
| `/public` | Accueil public — Hero, actions, accès rapide, comment ça marche, social proof |
| `/public/access` | Invitation — code/QR → affichage → partage → compte optionnel |
| `/public/ticket` | Billet — référence/QR → affichage → partage → compte optionnel |
| `/public/scanner` | Activation scanner terrain — code/QR → validation locale |
| `/public/partner` | Programme partenaire → inscription |

Toutes accessibles **sans session** (`AuthGate` autorise `segments[0] === 'public'`).

---

## Parcours utilisateur

### Premier lancement

```
index → /public (si non connecté)
index → /(tabs)/accueil (si connecté)
```

### Écran 1 — Hero

- Marque **INVORA**
- Tagline : Organisez / Invitez / Vendez / Scannez
- CTA **Commencer** → scroll vers les actions
- CTA **J'ai déjà un accès** → `/auth/login`

### Écran 2 — Choix d'action

Question : **Que souhaitez-vous faire ?**

| Carte | Destination |
|-------|-------------|
| Créer une expérience | `/auth/register?intent=create` |
| J'ai reçu une invitation | `/public/access` |
| J'ai un billet | `/public/ticket` |
| Accès Scanner | `/public/scanner` |
| Programme Partenaire | `/public/partner` |

### Écran 3 — Comment ça marche

5 étapes : Créer → Distribuer → Scanner → Encaisser → Retirer

### Social proof

Tags : Événements privés, Mariages, Conférences, Concerts, Événements d'entreprise, Expériences VIP

### Accès rapide (sans compte)

Depuis `/public` : code, référence ou QR → tente invitation puis billet via RPC existants.

---

## Parcours post-auth

Paramètres URL persistés en AsyncStorage (`invora_post_auth_route`) :

| Paramètre | Après connexion |
|-----------|-----------------|
| `intent=create` | `/(tabs)/evenements/create` |
| `intent=scanner` | `/(tabs)/scanner` |
| `intent=partner` / `role=partenaire` | `/(tabs)/accueil` |
| `redirect=...` | Route encodée |

Fichier : `apps/mobile/lib/post-auth-route.ts`

---

## RPC utilisés (existants, anon)

- `get_invitation_by_token` — invitations
- `get_public_ticket_by_token` — billets
- `mark_invitation_opened` — best-effort

Service : `apps/mobile/services/public-access.service.ts`

---

## Analytics (local)

Compteurs AsyncStorage (`invora_public_analytics`) :

- `create`, `invitation`, `ticket`, `scanner`, `partner`
- `quick_lookup`, `existing_access`

API : `trackPublicAction()` / `getPublicAnalytics()` dans `public-analytics.service.ts`

---

## Fichiers clés

```
apps/mobile/
├── app/
│   ├── index.tsx              # Redirect → /public
│   ├── _layout.tsx            # AuthGate + Stack public
│   └── public/
│       ├── _layout.tsx
│       ├── index.tsx
│       ├── access.tsx
│       ├── ticket.tsx
│       ├── scanner.tsx
│       └── partner.tsx
├── components/public/
│   ├── PublicHero.tsx
│   ├── PublicActionGrid.tsx
│   ├── PublicHowItWorks.tsx
│   ├── PublicSocialProof.tsx
│   ├── PublicQuickLookup.tsx
│   ├── PublicCodeLookup.tsx
│   ├── PublicPassView.tsx
│   ├── OptionalAccountPrompt.tsx
│   └── PublicBackLink.tsx
├── lib/
│   ├── public-entry.ts
│   └── post-auth-route.ts
└── services/
    ├── public-access.service.ts
    └── public-analytics.service.ts
```

---

## Test manuel

1. Déconnecté → ouvrir l'app → **/public** s'affiche (pas login).
2. **Commencer** → scroll vers les 5 cartes d'action.
3. **J'ai reçu une invitation** → saisir code valide → carte + QR + partage.
4. **Continuer sans compte** → retour accueil public.
5. **Créer une expérience** → register → login → redirection create.
6. **Programme Partenaire** → register avec `primary_role: partenaire`.
7. Connecté → `/public` reste accessible ; index redirige vers accueil tabs.

---

## Interdictions respectées

- Pas de modification Wallet / Scanner / Finance / Partenaires engines
- Pas de migration SQL
- Pas de changement permissions / rôles backend
- Pas de carrousels, tutoriels ou popups

---

## Phase 25A — Premium Immersive Landing

Refonte UX/UI de `/public` uniquement. L'accueil ne ressemble plus à un dashboard SaaS.

### Sections

| # | Composant | Contenu |
|---|-----------|---------|
| 1 | `CinematicHero` | Hero 94% écran, images rotatives (fade + Ken Burns), overlay, CTAs glass |
| 2 | `UniverseGallery` | 6 cartes visuelles pleine photo (mariages, conférences, etc.) |
| 3 | `PremiumHowItWorks` | Flux vertical Créer → Inviter → Scanner → Encaisser → Retirer |
| 4 | `ImmediateAccess` | 4 accès style Apple Wallet (invitation, billet, scanner, partenaire) |
| 5 | `VisualProof` | Mockups premium invitation, billet, wallet, scanner |
| 6 | `LandingStats` | Compteurs animés (expériences, accès, billets, scans) |

### Animations

- `Animated` API (fade in, scale léger, compteurs)
- `expo-blur` glass effect (iOS)
- `expo-linear-gradient` overlays
- Pas de carousel agressif — rotation hero lente (7s)

### Fichiers

```
apps/mobile/
├── lib/public-landing.ts
├── components/public/landing/
│   ├── CinematicHero.tsx
│   ├── UniverseGallery.tsx
│   ├── PremiumHowItWorks.tsx
│   ├── ImmediateAccess.tsx
│   ├── VisualProof.tsx
│   ├── LandingStats.tsx
│   └── FadeInView.tsx
└── app/public/index.tsx
```

### Test 25A

1. Hero plein écran avec transition d'images douce.
2. **Commencer** → scroll vers Univers.
3. Cartes univers horizontales immersives.
4. Flux vertical animé + CTA créer expérience.
5. Accès immédiat glass — navigation vers `/public/access`, etc.
6. Mockups + stats animés en bas de page.

### Identité visuelle africaine premium

Tous les visuels de `/public` représentent l'Afrique **moderne, élégante et internationale** — pas de clichés humanitaires ni d'imagerie Silicon Valley.

| Marché | Référence visuelle hero |
|--------|-------------------------|
| Sénégal | Dakar Plateau — skyline depuis la mer |
| Côte d'Ivoire | Abidjan — Noom Hotels, architecture premium |
| Maroc | Marrakech — rooftop médina |
| Nigeria | Lagos — Victoria Island de nuit |
| Kenya | Nairobi — conférence tech / audience |
| Afrique du Sud | Le Cap — V&A Waterfront luxe |

Sources : photographies Unsplash (licence libre), crédits géolocalisés dans `lib/public-landing.ts`.

**Évité :** bureaux US génériques, carrousels agressifs, imagerie stéréotypée.
