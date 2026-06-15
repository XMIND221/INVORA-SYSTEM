# INVORA — Architecture produit (canonique)

> Phase 0 — document de référence. Aucune feature nouvelle ; hiérarchie cible validée.

## Hiérarchie produit

```
Compte
  └── Expériences (onglet)
        └── Mother Card (identité + source de vérité)
              └── Hub Événement (OS par expérience)
                    ├── Supports (studio créatif)
                    ├── Participants / Accès
                    ├── Scanner
                    ├── Wallet (module expérience)
                    └── Statistiques / Finance événement
```

**Wallet global** (onglet) = accès personnels + revenus/commissions fusionnés (cible Phase 5).

## Monorepo

| Zone | Rôle |
|------|------|
| `apps/mobile` | Expo Router — app organisateur/participant/scanner |
| `src` | Web Vite — back-office, engines, types partagés |
| `supabase/migrations` | Schéma Postgres + RPC (source de vérité backend) |
| `src/types` | Types TypeScript partagés (`access`, `design`, `finance`…) |

## Mobile — navigation canonique (4 onglets)

Défini dans `apps/mobile/lib/navigation-engine.ts` :

| Onglet | Route | Rôle |
|--------|-------|------|
| Accueil | `/(tabs)/accueil` | Intentions, KPI, CTA Mother Card |
| Expériences | `/(tabs)/evenements` | Liste Mother Cards |
| Wallet | `/(tabs)/wallet` | Accès + finance fusionnée (en cours) |
| Compte | `/(tabs)/compte` | Profil, espaces, liens legacy finance |

**Masqués** (`href: null`) : `scanner`, `finance`, `parametres`, `partenaires`.

## Mother Card — flux unique de création

```
create/category → photo → info → location → participants → variant → preview → publish
                                                                              ↓
                                                                    useCreateMotherCard
                                                                              ↓
                                                                    mother-card.service
                                                                              ↓
                                                                    experience-publish.service
                                                                              ↓
                                                                    RPC create_experience + publish_experience
                                                                              ↓
                                                                    Hub evenements/[id]
```

**Canon :** `hooks/useCreateMotherCard.ts`, `services/mother-card.service.ts`, `lib/mother-card.ts`.

## Hub événement — routes actives

`apps/mobile/app/(tabs)/evenements/[id]/` :

| Section | Route | Nav `MotherCardHubNav` |
|---------|-------|------------------------|
| Aperçu | `index` | oui |
| Invitations | `invitations` | oui (stub) |
| Billets | `billets` | oui (stub) |
| Équipe | `equipe` | oui |
| Scanner | `scanner-share` | oui |
| Wallet | `wallet` | oui |
| Statistiques | `statistiques` | oui |
| Supports | `studio` | oui |
| Paramètres | `parametres` | oui (stub) |
| Partenaires | `partenaires` | **non** (hors nav) |

## Design identity (mobile)

```
Catégorie → Variante (système graphique) → Sous-style (×5) → Support (composition)
```

| Fichier | Rôle |
|---------|------|
| `lib/design-graphic-systems.ts` | 6 systèmes (prestige, royal, minimal, luxury, crystal, future) |
| `lib/design-substyles.ts` | 30 sous-styles |
| `lib/support-compositions.ts` | Matrice support × système |
| `lib/design-identity-engine.ts` | `resolveDesignIdentity()` |
| `components/create/LiveSupportRender.tsx` | Rendu live |

## Backend — RPC critiques

| RPC | Migration | Mobile | Web |
|-----|-----------|--------|-----|
| `create_experience` | 011, 018, 033, **034** | `experience.service.ts` | `src/services/events.service.ts` ⚠️ 9-param |
| `publish_experience` | 011 | `experience.service.ts` | idem |
| `get_organizer_finance_dashboard` | 020, 030 | `finance.service.ts` | — |

## Règles d'architecture (Phase 1+)

1. Tout module hub **doit** recevoir `eventId`.
2. Un seul chemin de création : **Mother Card** (`useCreateMotherCard`).
3. Pas de nouvel onglet Finance — fusion dans Wallet.
4. Supports générés depuis `InvoraDesignIdentity`, jamais recolorisation seule.
5. Code `@deprecated` documenté dans `DEPRECATED.md` — suppression Phase 1 uniquement.

## Références

- `docs/DEPRECATED.md` — code mort tagué
- `docs/ROUTES.md` — carte des routes
- `docs/DUPLICATIONS.md` — systèmes parallèles
- `docs/MOTHER_CARD_AUDIT.md` — audit Mother Card
- `docs/PHASE0_REPORT.md` — rapport de sortie Phase 0
