# INVORA — GLOBAL AUDIT V1

**Date :** 2025-06-01  
**Posture :** Head of Product · Principal UX · Principal UI · Mobile Architect · Event Industry · Apple Review  
**Règle :** Aucune modification code — audit read-only uniquement  
**Barre de lancement :** Apple · Stripe · Canva · Eventbrite · Ticketmaster

---

## Verdict exécutif

INVORA possède un **noyau différenciant réel** : Mother Card créative (`LiveSupportRender`, variants, publish canon). Ce noyau est **enterré** sous Event OS gadget, **trois définitions de Wallet**, un **wizard VENDRE cassé**, et une **asymétrie web/mobile** qui empêcherait un lancement premium demain.

| Dimension | Score /10 | Bloquant launch ? |
|-----------|-----------|-------------------|
| Produit | 5.5 | Oui (wallet, VENDRE, distribution) |
| UX | 5.0 | Oui (hub density, dead ends) |
| Design | 5.0 | Oui (two-speed UI, hub tables) |
| Architecture | 4.5 | Oui à 100K+ (RPC drift) |
| Premium créatif | 6.5 | Non (force create) |
| Identity / réseau | 4.0 | Oui (mobile-only, passeport faible) |

**Recommandation :** Ne pas soumettre App Store en l’état. **P0 count : 28** issues critiques identifiées ci-dessous.

---

## Documents sources

| # | Document |
|---|----------|
| 1 | [PRODUCT_AUDIT.md](./PRODUCT_AUDIT.md) |
| 2 | [UX_AUDIT.md](./UX_AUDIT.md) |
| 3 | [DESIGN_AUDIT.md](./DESIGN_AUDIT.md) |
| 4 | [MOTHER_CARD_AUDIT_V2.md](./MOTHER_CARD_AUDIT_V2.md) |
| 5 | [EVENT_OS_AUDIT.md](./EVENT_OS_AUDIT.md) |
| 6 | [PREMIUM_AUDIT.md](./PREMIUM_AUDIT.md) |
| 7 | [IDENTITY_AUDIT.md](./IDENTITY_AUDIT.md) |
| 8 | [NAVIGATION_AUDIT.md](./NAVIGATION_AUDIT.md) |
| 9 | [SCALABILITY_PRODUCT_AUDIT.md](./SCALABILITY_PRODUCT_AUDIT.md) |

---

## Légende priorités

| Priorité | Signification |
|----------|---------------|
| **P0** | Bloquant lancement / rejet Apple / perte confiance immédiate |
| **P1** | Important — friction majeure, dette visible, concurrence gagne |
| **P2** | Amélioration — polish, scale confort, différenciation long terme |

---

# TOP 50 — PROBLÈMES PRODUIT

| # | Problème | P |
|---|----------|---|
| 1 | Trois concepts « Wallet » (tab, hub, finance) sans vocabulaire unifié | P0 |
| 2 | Wizard étape 5 force `universe: 'inviter'` — VENDRE inutilisable mobile | P0 |
| 3 | Hub index empile Event OS + KPI + portal — pas un centre opérationnel clair | P0 |
| 4 | Distribution : SmartDistributionPanel sans envoi réel (email/SMS/batch) | P0 |
| 5 | Boutons Apple Wallet / Google Wallet / PDF → Alert « Prochainement » | P0 |
| 6 | Landing stats hardcodées (`LANDING_STATS`) — fausse preuve sociale | P0 |
| 7 | Module Invitations hub : lecture seule, pas d’action envoi | P0 |
| 8 | Pass digitaux hub redirige vers wallet tab — rupture contexte produit | P0 |
| 9 | Finance stack complète mais tab invisible — commissions partenaire cachées | P0 |
| 10 | `create_experience` web 9-param vs mobile 16-param — divergence canon | P0 |
| 11 | Identity layer mobile-only — web sans INVORA ID | P0 |
| 12 | `/public/pass` orphelin — route morte | P1 |
| 13 | Studio créatif hors navigation hub principale | P1 |
| 14 | Hub Statistiques duplique KPI index | P1 |
| 15 | Hub Wallet duplique finance + ops event | P1 |
| 16 | Accueil : double/triple CTA création | P1 |
| 17 | Accueil mélange rôles participant/organisateur/partenaire/scanner | P1 |
| 18 | Liste expériences : statut brut (`published`) | P1 |
| 19 | Liste expériences : pas de filtres/recherche | P1 |
| 20 | Wizard 8 étapes avant valeur hub — abandon créateur | P1 |
| 21 | Publish preview : `eventId: 'preview'` sur distribution | P1 |
| 22 | Pas de reprise brouillon explicite dans wizard | P1 |
| 23 | Hub paramètres read-only — pas d’édition événement | P1 |
| 24 | Hub billets : pas de CRUD types billets | P1 |
| 25 | Partenaire mobile << web (campagnes, tracking) | P1 |
| 26 | Scanner tab caché malgré feature production | P1 |
| 27 | Passeport = 4 compteurs sans timeline émotionnelle | P1 |
| 28 | Profil public sans modération / signalement | P1 |
| 29 | Identity isolée dans Compte — pas touchpoints écosystème | P1 |
| 30 | Blueprints exposés sans application one-tap | P2 |
| 31 | Automation banner sans toggle exécution | P1 |
| 32 | Health score sans CTA amélioration liée | P2 |
| 33 | Insights panel redondant avec next action + KPI | P1 |
| 34 | Timeline hub sans drill-down modules | P2 |
| 35 | Mother Card non visible sur liste expériences (thumb render) | P2 |
| 36 | Quote inviter seulement — pricing VENDRE absent wizard | P1 |
| 37 | Meta finance « fusionné » dans wallet mais stack séparée | P1 |
| 38 | Public partner vs hub partenaires — deux produits | P1 |
| 39 | Team hub dense sans onboarding rôles | P1 |
| 40 | Scanner-share vs scanner tab vs public scanner — 3 entrées | P1 |
| 41 | Pas de marketplace partenaire (OK roadmap mais promesse UI) | P2 |
| 42 | Onboarding premier utilisateur absent | P1 |
| 43 | Empty state liste events non orienté Mother Card | P2 |
| 44 | Continuer événement actif — seule reprise brouillon | P2 |
| 45 | Badge hub preview statique | P2 |
| 46 | Pas d’export affiches/billets réel (studio) | P1 |
| 47 | Slug événement vs slug profil — confusion URL | P2 |
| 48 | Capabilities guard masque features au lieu de guider | P2 |
| 49 | Analytics produit insuffisant (`analytics_events` sous-utilisé) | P1 |
| 50 | Promesse « Event OS » > livraison actionnable mobile | P0 |

---

# TOP 50 — PROBLÈMES UX

| # | Problème | P |
|---|----------|---|
| 1 | Hub index scroll 2000px+ avant modules — utilisateur perdu | P0 |
| 2 | 12 chips horizontales MotherCardHubNav — surcharge navigation | P0 |
| 3 | Parcours « envoyer invitations » aboutit en dead end | P0 |
| 4 | VENDRE : utilisateur voit modules vendre mais crée en inviter | P0 |
| 5 | Wallet tab mélange passes invité et revenus organisateur | P0 |
| 6 | Alert « Prochainement » = rupture confiance UX | P0 |
| 7 | Stats landing fictives — première impression mensongère | P0 |
| 8 | Auth 3 écrans sans social login — friction entrée | P1 |
| 9 | Accueil 7+ zones cognitives simultanées | P1 |
| 10 | Scanner non découvrable sans quick action ou lien | P1 |
| 11 | Finance partenaire : 3–5 clics via chemins cachés | P1 |
| 12 | Wizard : pas de « sauvegarder et quitter » clair | P1 |
| 13 | Wizard step 5 : rôles participants sans contexte pédagogique | P1 |
| 14 | Publish : pas de célébration post-publish mémorable | P1 |
| 15 | Hub : double navigation chips + portal grid | P1 |
| 16 | Pass digitaux → changement tab = perte fil rouge | P1 |
| 17 | Studio : découverte accidentelle, pas guidée | P1 |
| 18 | Studio : Alert natif vs flow premium create | P1 |
| 19 | INVORA ID vs pass événement vs code invitation — confusion | P1 |
| 20 | QR personnel vs QR pass — pas différencié visuellement | P1 |
| 21 | Public lookup pass : excellent (2 clics) mais non mis en avant app | P1 |
| 22 | Retour wizard long stack (8 steps) | P1 |
| 23 | Hub module → wallet tab : retour arrière perd hub | P1 |
| 24 | Public → auth → tabs : perte deep link public | P1 |
| 25 | Staff scanner : deux UX (public token vs compte) | P1 |
| 26 | Offline scanner : feedback sync peu clair | P1 |
| 27 | Liste hub tables : pas swipe actions | P1 |
| 28 | Participants hub : pas lien vers envoi invitation | P1 |
| 29 | Équipe hub : org chart sans next step inviter | P1 |
| 30 | Compte renommé identité mais sections hétérogènes | P1 |
| 31 | Profil public : aucun chemin depuis landing | P1 |
| 32 | Event health affiché sans explication score | P2 |
| 33 | Insights non dismissibles — bruit persistant | P2 |
| 34 | Timeline non filtrable | P2 |
| 35 | Blueprint picker hors parcours — découverte nulle | P2 |
| 36 | Create location : suggestions sans validation visuelle forte | P2 |
| 37 | Preview tab bar create : onglets peu explicites | P2 |
| 38 | Category step : trop de choix sans recommandation | P2 |
| 39 | Variant/sub-style : deux pickers identiques UX | P2 |
| 40 | Error states génériques — pas recovery guidé | P2 |
| 41 | Loading states sans skeleton hub modules | P2 |
| 42 | Empty states sans illustration brand | P2 |
| 43 | Scanner success bon mais hub scanner-share déconnecté | P2 |
| 44 | Wallet history : navigation secondaire peu visible | P2 |
| 45 | Quick actions accueil : labels similaires | P2 |
| 46 | Role guard : écran vide vs message upgrade | P2 |
| 47 | Photo step create : pas crop/preview premium | P2 |
| 48 | Location step : carte preview sous-utilisée | P2 |
| 49 | Ticket public lookup minimal vs attente visuel billet | P1 |
| 50 | Temps création 15–25 min vs Eventbrite ~5 min | P1 |

---

# TOP 50 — PROBLÈMES DESIGN

| # | Problème | P |
|---|----------|---|
| 1 | Two-speed UI : create premium vs hub admin générique | P0 |
| 2 | Hub index : mur de 7 widgets — densité anti-Apple | P0 |
| 3 | HubDataTable : tables 2015, pas niveau Stripe | P0 |
| 4 | HubStatPair : métriques plates sans hiérarchie | P1 |
| 5 | HubPortalGrid : Ionicons génériques | P1 |
| 6 | ExperienceRowCard : liste utilitaire | P1 |
| 7 | HubKpiGrid : grille sans story visuelle | P1 |
| 8 | DashboardKpiGrid accueil : 4 chiffres sans émotion | P1 |
| 9 | Alert natif studio/wallet — cassure premium | P0 |
| 10 | ~30+ couleurs hex hardcodées hors tokens | P1 |
| 11 | `fonts.serif` réservé create — identité hub faible | P1 |
| 12 | Labels 10px uppercase partout — lisibilité limite | P1 |
| 13 | Shadows premium (`design/shadows`) absentes hub | P1 |
| 14 | studio.tsx hors HubScreenLayout | P1 |
| 15 | EventHealthCard : gauge sans design system cohérent | P2 |
| 16 | EventInsightsPanel : mur de texte | P1 |
| 17 | EventTimeline : lignes sans icônes brand | P2 |
| 18 | SmartDistributionPanel : cartes canaux génériques | P1 |
| 19 | DigitalPassCard OK mais template unique | P1 |
| 20 | Billets hub : zero preview visuel Mother Card | P1 |
| 21 | Badges hub : preview statique cheap | P1 |
| 22 | InvoraIdentityCard : prometteur mais pas hero | P1 |
| 23 | PassportStatsGrid : dashboard pas boarding pass | P1 |
| 24 | PublicProfileEditor : pas preview live | P1 |
| 25 | Auth screens : minimal, pas premium | P2 |
| 26 | CinematicHero landing fort mais suite faible | P1 |
| 27 | LandingStats : design OK, contenu faux | P0 |
| 28 | EmptyState générique toute l’app | P2 |
| 29 | Skeleton sous-utilisé | P2 |
| 30 | ScannerDashboard : meilleur mais icons default | P2 |
| 31 | TeamCommandDashboard : densité excessive | P1 |
| 32 | MotherCardVisual limité au wizard | P1 |
| 33 | LiveSupportRender non réutilisé hub studio | P1 |
| 34 | StyleVariantPicker vs SubStylePicker répétitifs | P2 |
| 35 | BlueprintPicker visuellement faible | P2 |
| 36 | QuoteSummaryCard fonctionnel pas émotionnel | P2 |
| 37 | Cover image hub 160px — hero timide | P2 |
| 38 | Mother card hub title serif 28px OK, meta faible | P2 |
| 39 | BottomNav : pas d’indicateur scanner/finance | P1 |
| 40 | PressableClean sous-utilisé hub | P2 |
| 41 | Motion system (`motion-system.ts`) create only | P1 |
| 42 | FadeInView landing only | P2 |
| 43 | ScannerFullScreenResult : bon micro-moment — isolé | P2 |
| 44 | GuestPassExperience : correct, pas wow | P2 |
| 45 | WalletOrganizerFinance cards mélangent styles | P1 |
| 46 | Finance screens : tokens partiels | P1 |
| 47 | Team components post-1A : mutedForeground OK, layout dense | P2 |
| 48 | HubModuleShell cohérent mais froid | P1 |
| 49 | SuccessState publish basique | P1 |
| 50 | Pas dark mode cohérent documenté | P2 |

---

# TOP 50 — PROBLÈMES ARCHITECTURE

| # | Problème | P |
|---|----------|---|
| 1 | ~197 RPCs — surface maintenance non cataloguée | P0 |
| 2 | Web/mobile `create_experience` param drift | P0 |
| 3 | 3 stacks passes (wallet, digital, universal) | P0 |
| 4 | SECURITY DEFINER RPCs — audit sécurité requis scale | P0 |
| 5 | Analytics mobile AsyncStorage vs `analytics_events` DB | P0 |
| 6 | Event intelligence calculé client — ne scale pas 1M | P0 |
| 7 | Passport 4 COUNT queries par session compte | P1 |
| 8 | Hub index : 6+ hooks/queries à chaque ouverture | P1 |
| 9 | Identity migration 036 mobile seulement consommée | P1 |
| 10 | `useEventIntelligence` monolithique | P1 |
| 11 | Services ~36 sans boundary domain claire | P1 |
| 12 | Hooks ~19 — chevauchement hub/wallet/finance | P1 |
| 13 | `resolveEventAction` fusionné mais next action limitée | P2 |
| 14 | Route guards capabilities dispersés | P2 |
| 15 | Public analytics séparé auth analytics | P1 |
| 16 | Scanner offline sync conflict policy non documentée | P1 |
| 17 | Supabase types régénération intermittente | P1 |
| 18 | `.env` verify create-experience bloqué sans service role | P2 |
| 19 | Monorepo apps/mobile vs web asymétrie features | P0 |
| 20 | `mother-card.service` vs `hub-operations.service` overlap | P1 |
| 21 | `ecosystem-identity.service` non branché auth web | P1 |
| 22 | `experience-pricing.service` inviter only | P1 |
| 23 | `creative-variants` + `design-identity-engine` duplication risque | P2 |
| 24 | Event OS engines (`event-*-engine.ts`) sans tests visibles | P1 |
| 25 | Hub operations types séparés domain event | P2 |
| 26 | React Query keys non standardisées cross-feature | P2 |
| 27 | AsyncStorage keys scanner non versionnés | P1 |
| 28 | Image covers : pas CDN strategy documentée | P1 |
| 29 | Slug collision identity vs events — pas contrainte UX | P1 |
| 30 | RLS policies non auditées dans cet audit | P1 |
| 31 | RPC `publishExperienceFromMobile` god function | P1 |
| 32 | Pas search global index (events, users, passes) | P1 |
| 33 | Pas pagination cursor listes longues | P1 |
| 34 | Finance tab `href: null` — dette routing | P1 |
| 35 | Expo router nested depth élevée `(tabs)/evenements/[id]/*` | P2 |
| 36 | Context `ExperienceCreateContext` state volumineux | P1 |
| 37 | Pas job queue publish async | P1 |
| 38 | Email/SMS RPC existants non exposés mobile service | P0 |
| 39 | `wallet_access_unified` vue/table — complexité 3 passes | P0 |
| 40 | Team/partner RPCs web-heavy | P1 |
| 41 | Migration numbering 036 — pas rollback doc | P2 |
| 42 | Design tokens `design/` vs `constants/theme` dualité | P2 |
| 43 | Components 76+ sans storybook/catalog | P2 |
| 44 | Error boundary présent mais pas hub-wide telemetry | P1 |
| 45 | Pas feature flags infrastructure | P1 |
| 46 | Pas i18n — français hardcodé scale international | P1 |
| 47 | Pas rate limiting client envoi massif | P1 |
| 48 | `ensureInvoraId` login only — pas backfill batch | P2 |
| 49 | Public profile route dynamic `[slug]` sans cache CDN | P1 |
| 50 | Phase 1A suppressions OK mais Event OS reste sur index — spec drift | P0 |

---

# TOP 50 — AMÉLIORATIONS PRIORITAIRES

| # | Amélioration | P | Impact |
|---|--------------|---|--------|
| 1 | Unifier vocabulaire : « Mes accès » / « Revenus » / « Ops événement » | P0 | Clarté totale |
| 2 | Réparer wizard VENDRE (universe dès step 1, pricing vendre) | P0 | Marché billetterie |
| 3 | Hub index = portal + 1 next action (retirer Event OS stack) | P0 | UX + perf |
| 4 | Implémenter ou retirer Apple/Google/PDF wallet | P0 | Apple Review |
| 5 | Remplacer landing stats par données réelles ou label « démo » | P0 | Confiance |
| 6 | Actions envoi invitations depuis hub (brancher RPC) | P0 | Boucle produit |
| 7 | Aligner web/mobile create_experience 16 params | P0 | Canon data |
| 8 | Identity web parity (4A suite) | P0 | 50% users |
| 9 | Scanner tab visible rôles staff/scanner | P0 | Découvrabilité |
| 10 | Finance intégrée sous Wallet avec sous-nav explicite | P0 | Partenaires |
| 11 | Studio dans MotherCardHubNav + export PNG/PDF | P1 | Premium loop |
| 12 | HubDataTable → row pattern Stripe avec actions | P1 | Design ops |
| 13 | Page Statistiques dédiée pour Event OS widgets | P1 | Index allégé |
| 14 | Passeport timeline visuelle (Phase 4B) | P1 | Identity desire |
| 15 | Mother Card thumb sur liste expériences | P1 | Brand recall |
| 16 | Wizard express 4 steps (option avancée 8) | P1 | Time-to-value |
| 17 | Onboarding rôle première ouverture | P1 | Segmentation |
| 18 | Modération profils publics | P1 | Scale safety |
| 19 | Distribution tracking par canal | P1 | Event OS réel |
| 20 | Automation toggles exécutables | P1 | Event OS réel |
| 21 | CRUD billets hub | P1 | VENDRE complet |
| 22 | Hub paramètres éditables | P1 | Ops complètes |
| 23 | Pagination + search liste events | P1 | Scale 10K |
| 24 | Analytics pipeline unifié (remplacer AsyncStorage) | P1 | Décisions data |
| 25 | RPC catalog + deprecation policy | P1 | Dev velocity |
| 26 | Passport counts matérialized view | P1 | Perf compte |
| 27 | LiveSupportRender dans hub studio | P1 | Design continuity |
| 28 | 3+ templates pass par variant | P1 | Premium diff |
| 29 | Bottom sheet premium remplace Alert | P1 | Polish |
| 30 | Appliquer shadows + serif titres hub | P1 | Brand cohesion |
| 31 | Lier `/public/pass` ou supprimer route | P1 | Nav hygiene |
| 32 | Célébration publish full-screen | P1 | Émotion |
| 33 | Health score → CTA module lié | P2 | Actionnable OS |
| 34 | Insights fusionnés en single next best action | P1 | Réduction bruit |
| 35 | Social login Apple/Google | P1 | Friction auth |
| 36 | Ticket public lookup visuel billet | P1 | Guest wow |
| 37 | Scanner offline sync UX + conflict doc | P1 | Field ops |
| 38 | Feature flags pour Event OS modules | P1 | Rollout safe |
| 39 | i18n foundation | P2 | International |
| 40 | Search global | P1 | Scale 100K |
| 41 | Publish async job + push notification | P1 | Wizard perf |
| 42 | Blueprint apply one-tap ou hide | P2 | Réduction gadget |
| 43 | Empty states illustrés brand | P2 | Polish |
| 44 | Skeleton loading hub modules | P2 | Perceived perf |
| 45 | INVORA ID sur scanner success + passes | P1 | Network seed |
| 46 | Slug UX collision handling | P2 | Identity |
| 47 | Dark mode design tokens | P2 | Premium |
| 48 | Component catalog / Storybook | P2 | Design debt |
| 49 | Consolidation 3 pass stacks long terme | P0 | Architecture |
| 50 | Server-driven hub summary API | P0 | Scale 1M |

---

## Synthèse par priorité (tous domaines)

| Priorité | Count approx. | Thèmes dominants |
|----------|---------------|------------------|
| **P0** | 28 | Wallet naming, VENDRE, hub index, stubs, web/mobile drift, distribution, scale blockers |
| **P1** | 120+ | Navigation cachée, dead ends, design hub, identity faible, Event OS gadget |
| **P2** | 50+ | Polish, empty states, blueprints, i18n, dark mode |

---

## Ce qui empêche le premium launch demain

### Face à Apple
- Alerts « Prochainement » sur features annoncées
- Hub surcharge = Human Interface Guidelines violation (clarity, deference)
- Stats landing non véridiques
- Profil public sans modération

### Face à Stripe
- Hub tables sans densité contrôlée ni actions inline
- Pas de funnel analytics unifié
- Finance fragmentée

### Face à Canva
- Create excellent mais **studio hub ne livre pas export**
- Variants non répercutés visuellement post-create

### Face à Eventbrite
- Pas d’envoi invitations mobile
- Wizard trop long sans mode express
- VENDRE cassé

### Face à Ticketmaster
- Pass wallet stubs
- Billets hub admin sans art
- Distribution non orchestrée

---

## Forces à préserver (ne pas détruire en consolidant)

1. **Mother Card wizard** + `LiveSupportRender` + `MotherCardVisual`
2. **Publish canon** `publishExperienceFromMobile` + auto-provision
3. **Hub 12 modules** avec données réelles Supabase
4. **Scanner** production (offline, history, insights)
5. **Public lookup** access/ticket (2 clics)
6. **Identity 4A foundation** (INVORA ID, slug, RPC)

---

## Prochaine lecture recommandée

Ordre de remédiation suggéré (hors scope audit) :

```
Semaine 1 : P0 produit (wallet naming, VENDRE, hub index, stubs)
Semaine 2 : P0 architecture (create_experience parity, pass stacks plan)
Semaine 3 : P0 distribution (invitations send UI + RPC)
Semaine 4 : P1 design hub (tables, portal-first, studio nav)
```

---

*Audit INVORA Global V1 — read-only — aucun fichier code modifié.*
