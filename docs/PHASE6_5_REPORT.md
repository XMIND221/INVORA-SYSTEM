# PHASE 6.5 — REAL USER FLOW AUDIT — RAPPORT FINAL

**Date** : 10 juin 2026  
**Scope** : Compréhension · Parcours · Hiérarchie · Temps · Charge cognitive  
**Interdit** : nouvelles features · tables · RPC · modules · marketplace · réputation · réseau social  
**Code** : non prioritaire — **produit prioritaire**

---

## VERDICT GLOBAL

| Critère sortie | Cible | Résultat | Statut |
|----------------|-------|----------|--------|
| Comprendre INVORA < 10 s | Oui | **Non** (landing + accueil peuplé) | ❌ |
| Mother Card < 5 min | Oui | **7–10 min** typique | ❌ |
| Retrouver événements | Oui | Oui (Accueil) | ✅ |
| Gérer accès | Partiel | Hub Revenus ≠ Invitations | ⚠️ |
| Gagner de l'argent | Partiel | Wallet/Revenus fragmentés | ⚠️ |
| Scanner | Non | Accès refusé organisateur | ❌ |
| Sans tutoriel | Oui | Partiel — jargon élevé | ⚠️ |

### **PHASE 7 — NON AUTORISÉE**

Scores sous seuil 9/10 sur Compréhension, Simplicité, Clarté.

---

## SCORES

| Dimension | Score | Seuil | Statut |
|-----------|-------|-------|--------|
| **Compréhension** | **7.6/10** | ≥ 9 | ❌ |
| **Simplicité** | **7.2/10** | ≥ 9 | ❌ |
| **Clarté** | **7.4/10** | ≥ 9 | ❌ |
| **Charge cognitive** | Moyenne-élevée | Faible | ❌ |
| **Émotion** | **8.6/10** | — | ✅ |
| **Premium** | **8.9/10** | — | ✅ |

---

## VERDICTS PAR FLOW

| Flow | Verdict | Document |
|------|---------|----------|
| Premier utilisateur | **PARTIEL** | `FLOW_FIRST_USER.md` |
| Organisateur | **PARTIEL** (P0 scanner + routing) | `FLOW_ORGANIZER.md` |
| Billetterie VENDRE | **PARTIEL** (achat hors app) | `FLOW_TICKETING.md` |
| Participant / invité | **PARTIEL** (QR OK, wallet N/A) | `FLOW_GUEST.md` |
| Partenaire | **PARTIEL** (share absent) | `FLOW_PARTNER.md` |
| Accueil | **PARTIEL** | `HOME_SIMPLIFICATION.md` |
| Compte | **PARTIEL** | `ACCOUNT_SIMPLIFICATION.md` |
| Création | **PARTIEL** | `CREATE_FLOW_AUDIT.md` |
| Mother Card centralité | **PARTIEL** | `MOTHER_CARD_CENTRALITY.md` |
| Hub IA | **PARTIEL** | `HUB_INFORMATION_ARCHITECTURE.md` |

---

## TOP 50 CONFUSIONS

| # | Confusion | Flow | Sévérité |
|---|-----------|------|----------|
| 1 | « Commencer » ne crée pas — scroll marketing | Premier user | P0 |
| 2 | « J'ai déjà un accès » = login, pas lookup pass | Premier user | P0 |
| 3 | Mother Card jamais expliquée sur landing | Découverte | P0 |
| 4 | Expérience vs événement vs univers vs Mother Card | Global | P0 |
| 5 | Hub vs Accueil vs tab Expériences | Navigation | P0 |
| 6 | Wallet tab = accès perso + finance globale | Wallet | P0 |
| 7 | Hub « Revenus » ≠ Wallet tab | Hub | P0 |
| 8 | Scanner organisateur → Accès refusé | Organisateur | P0 |
| 9 | Hub Scanner = codes staff, pas caméra | Hub | P1 |
| 10 | Prochaine action accès → Revenus pas Invitations | Hub | P0 |
| 11 | INVITER vs VENDRE invisible jusqu'étape 5 | Création | P1 |
| 12 | Étape 7 « Créer » vs 8 « Publier » — deux finales | Création | P1 |
| 13 | Draft hub « Créer Mother Card » si déjà wizard | Hub | P1 |
| 14 | « Distribuer » = lien public, pas envoi invitation | Organisateur | P1 |
| 15 | « Envoyer les accès » oversell UI réelle | Copy | P1 |
| 16 | Guest wallet n'existe pas — tab auth only | Invité | P0 |
| 17 | 3 routes pass : access / ticket / pass | Invité | P1 |
| 18 | `/public/pass` non lié depuis landing | Invité | P1 |
| 19 | Invité ne scanne pas — il présente QR | Invité | P2 |
| 20 | Historique wallet orphelin | Invité | P1 |
| 21 | Achat billet = web only, pas in-app | VENDRE | P0 |
| 22 | Lien billetterie vs billet individuel | VENDRE | P1 |
| 23 | Pending payment sans retry | VENDRE | P1 |
| 24 | Partner code jamais affiché | Partenaire | P0 |
| 25 | Partenaire : où partager ? | Partenaire | P0 |
| 26 | Commissions Wallet vs Finance tab caché | Partenaire | P2 |
| 27 | Toggle profil public × 2 écrans | Compte | P1 |
| 28 | Identité vs Profil public — quelle différence ? | Compte | P1 |
| 29 | Passeport caché dans Activité | Compte | P2 |
| 30 | INVORA ID local vs serveur | Compte | P2 |
| 31 | Mot de passe « sur INVORA Web » sans lien | Compte | P2 |
| 32 | Scanner sous Préférences, pas Sécurité | Compte | P2 |
| 33 | « DNA » et « % distinct » sur variantes | Création | P1 |
| 34 | 16 catégories dont doublons slug | Création | P1 |
| 35 | Blueprint picker opaque étape 1 | Création | P2 |
| 36 | « Importer affiche » = Galerie | Création | P1 |
| 37 | Lieu : coller adresse sans coords = bloqué | Création | P0 |
| 38 | « Carte interactive » sans sélection carte | Création | P1 |
| 39 | Standard rôle active 100 par défaut | Création | P2 |
| 40 | 13 rôles — lesquels pour mon event ? | Création | P2 |
| 41 | 13 onglets preview — lesquels regarder ? | Création | P2 |
| 42 | Supports / Hub / Wallet / 13 supports — avant publish | Création | P2 |
| 43 | Reveal « Distribution » — invitations ou billets ? | Publish | P2 |
| 44 | Reveal « Univers » vs Mother Card | Publish | P2 |
| 45 | Accueil « Mes expériences » vs eyebrow Mother Card | Accueil | P1 |
| 46 | Filtres Actives/Brouillons sans explication | Accueil | P2 |
| 47 | badges / pass-digitaux introuvables portail | Hub | P2 |
| 48 | finance/index existe mais pas de tab | Finance | P2 |
| 49 | Statut pass `active` en anglais | Invité | P3 |
| 50 | Share identité `invora://profile/...` technique | Compte | P2 |

---

## TOP 50 FRICTIONS

| # | Friction | Temps/clics | Sévérité |
|---|----------|-------------|----------|
| 1 | 8 étapes wizard avant publish | +7–10 min | P0 |
| 2 | Étape Lieu — 40% temps wizard | +2–5 min | P0 |
| 3 | Landing scroll avant accès invité | +45–90 s | P1 |
| 4 | Auth obligatoire avant create | +1–3 min | P1 |
| 5 | Date AAAA-MM-JJ manuelle | +30–60 s | P1 |
| 6 | Scanner organisateur bloqué | Jour J cassé | P0 |
| 7 | Hub accès → Revenus +1 clic | +1 clic | P0 |
| 8 | Hub → Scanner → Ouvrir scanner +2 clics | +2 clics | P1 |
| 9 | Accueil ≈ Expériences doublon | Navigation | P1 |
| 10 | Hub module cover+hero scroll | +200px/module | P1 |
| 11 | Re-saisie code invité sans wallet UI | +60–120 s | P0 |
| 12 | OTP si invité veut « sauver » pass | +90–180 s | P2 |
| 13 | Achat billet sortie vers web | +2–5 min | P0 |
| 14 | Create VENDRE 10–18 min premier event | Long | P1 |
| 15 | Partner signup sans onboarding lien | Bloqué | P0 |
| 16 | profil-public flash blanc (null load) | 1–2 s | P2 |
| 17 | Location paste sans lat/lng block | Bloquant | P0 |
| 18 | Validation info seulement après CTA | +1 tap erreur | P2 |
| 19 | 13 preview tabs parcours exhaustif | +1–2 min | P2 |
| 20 | Variant step si defaults suffisent | +1–2 min | P2 |
| 21 | Blueprint + 16 catégories étape 1 | +1–3 min | P2 |
| 22 | Double scroll catégorie grid | Gestuelle | P2 |
| 23 | Mini Mother Card header steps 1–6 overhead | Scroll | P2 |
| 24 | Quote chargement publish | +2–5 s | P3 |
| 25 | Distribution panel × 3 écrans | Redondance | P2 |
| 26 | Statistiques écran le plus long | +30 s scroll | P2 |
| 27 | Équipe 5 panels empilés | +scroll | P2 |
| 28 | Scanner tab 6 cellules + analytics | Surcharge | P2 |
| 29 | ExperienceHeroCard metrics toujours visibles | Scan visuel | P2 |
| 30 | Recherche accueil 0–1 event | Inutile | P2 |
| 31 | Filtres 4 statuts précoces | Inutile | P2 |
| 32 | Nouvelle expérience en bas liste | +scroll | P2 |
| 33 | HubCompactHeader push pas back | Historique | P3 |
| 34 | Draft → publish skip wizard | Confusion | P2 |
| 35 | Dev warnings Supabase sur enter | Bruit | P3 |
| 36 | verify maxLength 8 vs placeholder 6 | Micro | P3 |
| 37 | Vendre min 100 FCFA erreur tardive | +1 retry | P3 |
| 38 | Ticket pending dead-end | Bloquant | P1 |
| 39 | QR canal = URL event pas ticket | Mauvais QR | P2 |
| 40 | billets.tsx read-only | Pas d'action | P1 |
| 41 | Campagnes partenaire sans share CTA | Bloqué | P0 |
| 42 | Retrait partenaire OK mais discovery | — | ✅ |
| 43 | Guest continue → landing perd pass | +30 s | P1 |
| 44 | Public scanner activation code | +30 s staff | OK |
| 45 | Geo confirm location obligatoire | +1–2 min | P1 |
| 46 | Team 6 rôles toujours affichés | Intimidation | P2 |
| 47 | Commission quote étape 5 jargon | Confusion | P2 |
| 48 | Paramètres event seulement ⚙ | Découverte | P2 |
| 49 | Studio entrée Supports + Paramètres | Double | P3 |
| 50 | Logout confirm seul friction compte | OK | ✅ |

---

## TOP 50 SURCHARGES

| # | Surcharge | Écran | Impact |
|---|-----------|-------|--------|
| 1 | Landing : hero + 6 univers + 5 steps + 4 access + stats | public/index | Cognitif élevé |
| 2 | 16 catégories + blueprint étape 1 | create/category | Choix paralysie |
| 3 | 6 inputs lieu parallèles | create/location | Très élevé |
| 4 | 13 rôles participants + 6 team | create/participants | Élevé |
| 5 | 13 onglets preview supports | create/preview | Élevé |
| 6 | Variant DNA + % + substyles | create/variant | Jargon |
| 7 | 3 previews affiche (photo/variant/publish) | create | Redondant |
| 8 | Hub index : cover+hero+CTA+KPI+9 tuiles | hub index | Dense |
| 9 | HubScreenLayout cover+hero chaque module | modules | Répétition |
| 10 | Statistiques : 9 panels empilés | statistiques | Maximum app |
| 11 | Équipe : 5 panels | equipe | Long |
| 12 | Scanner tab : dashboard+camera+search+history+analytics | scanner | Ops+analytics |
| 13 | ExperienceHeroCard : 3 metrics + barre + action | accueil | Par carte |
| 14 | Recherche + 4 filtres accueil | accueil | Précoce |
| 15 | SmartDistributionPanel × 3 écrans | invitations/billets/stats | Triplé |
| 16 | Finance : Wallet + hub Revenus + finance/index | finance | Triple |
| 17 | KPI hub jusqu'à 4 paires | hub index | Conditionnel OK |
| 18 | MotherCardVisual stats + QR + preview publish | publish | Dense |
| 19 | CreateStepHeader preview 6 étapes | create | Overhead |
| 20 | Passport 4 + espaces 3 cartes | compte/activite | OK limite |
| 21 | 5 menus compte hub | compte | Fragmenté |
| 22 | OptionalAccountPrompt toujours | guest pass | Push compte |
| 23 | Hub portal 9 tuiles 31% width | hub | Petites cibles |
| 24 | Role cards 31% width 13 items | participants | Illisible |
| 25 | Substyle picker + variant rows | variant | Nested scroll |
| 26 | Photo hero 200px + mini preview | photo | Optionnel lourd |
| 27 | Info 5 champs equal weight | info | Form long |
| 28 | Publish hint 13 supports footer | publish | Marketing |
| 29 | Reveal 8 support thumbs horizontal | reveal | OK |
| 30 | badges list QR technique (supprimé P6) | — | Résolu |
| 31 | partenaires paragraphe jargon (supprimé P6) | — | Résolu |
| 32 | Hub invitations 6 stats (réduit P6) | invitations | Amélioré |
| 33 | Event OS sur statistiques seul | stats | Concentré |
| 34 | Wallet organizer + guest même tab | wallet | Sémantique |
| 35 | Landing capabilities 5 items | public | OK |
| 36 | PremiumCategoryCard 148px × 16 | category | Grid long |
| 37 | LiveSupportRender 13 kinds carousel reveal | reveal | OK premium |
| 38 | SmartPartnerInsights panel | finance/partenaire | OK |
| 39 | WalletHistoryList si lié | wallet | Orphelin |
| 40 | ScannerSharePanel codes | scanner-share | OK |
| 41 | TeamOrgChart + announcements | equipe | Power user |
| 42 | HubKpiGrid module | stats | OK |
| 43 | WalletOrganizerFinance card | wallet | OK |
| 44 | GuidedEmptyState wallet | wallet | OK Phase 5 |
| 45 | HomeMotherCardOnboarding 3 steps | accueil vide | OK |
| 46 | CinematicHero full screen | landing | OK émotion |
| 47 | ImmediateAccess 4 cards | landing | OK si trouvé |
| 48 | StyleVariantPicker wide layout web | variant | OK mobile |
| 49 | Map preview location | location | OK si validé |
| 50 | Mother Card eyebrow seul accueil liste | accueil | Sous-marqué |

---

## TOP 50 ÉLÉMENTS INUTILES

| # | Élément inutile | Contexte | Action |
|---|-----------------|----------|--------|
| 1 | `HomeHero` non utilisé accueil peuplé | accueil | Activer ou supprimer |
| 2 | Tab Expériences = copie Accueil | nav | Fusionner |
| 3 | `finance/index` sans tab entry | finance | Lier ou supprimer |
| 4 | `HubDataTable` (0 usage modules post-P6) | hub | Déprécier |
| 5 | `MotherCardHubNav` deprecated | hub | Supprimer |
| 6 | `HubPortalGrid` deprecated | hub | Supprimer |
| 7 | `ExperienceCardPremium` deprecated | listes | Supprimer |
| 8 | `ExperienceRowCard` deprecated | listes | Supprimer |
| 9 | SuccessState branch morte publish (fixé P6) | publish | Résolu |
| 10 | « Importer affiche » bouton duplicate | photo | Supprimer ou différencier |
| 11 | Blueprint si non expliqué | category | Masquer débutant |
| 12 | 13 preview tabs si 2 suffisent | preview | Réduire défaut |
| 13 | Variant step si smart default OK | variant | Skip conditionnel |
| 14 | 3e affiche preview publish | publish | Alléger |
| 15 | Recherche accueil 0 events | accueil | Masquer |
| 16 | 4 filtres accueil 1 event | accueil | Masquer |
| 17 | Métriques carte 0 participants | accueil | Masquer |
| 18 | Version × 2 compte | compte | Une fois |
| 19 | Scroll sécurité 3 lignes | compte | Retirer scroll |
| 20 | Scroll préférences 2 items | compte | Retirer scroll |
| 21 | Toggle public × 2 | compte | Un seul |
| 22 | `/public/pass` non linké | public | Unifier entry |
| 23 | wallet/history orphelin | wallet | Lier ou supprimer |
| 24 | listGuestPasses non UI | guest | Exposer |
| 25 | partnerCode non affiché | partner | Afficher |
| 26 | Distribution sur statistiques | stats | Retirer |
| 27 | Cover image chaque module hub | modules | Compact only |
| 28 | Hero card chaque module hub | modules | Compact only |
| 29 | Dev Supabase warnings auth | auth | Masquer prod |
| 30 | LANDING_STATS fake (fixé 4.5) | landing | Résolu |
| 31 | « Prochainement » stubs (fixé 4.5) | wallet | Résolu |
| 32 | Rows récap publish (fixé P6) | publish | Résolu |
| 33 | QR payloads badges (fixé P6) | badges | Résolu |
| 34 | 6 stats invitations toujours (fixé P6) | invitations | Résolu |
| 35 | Paragraphe partenaires (fixé P6) | partenaires | Résolu |
| 36 | DNA % distinct organisateur | variant | Langage interne |
| 37 | System badge 3 lettres | variant | Interne |
| 38 | Category duplicates slug | category | Dédupliquer |
| 39 | Team block event privé 10 invités | participants | Masquer |
| 40 | Commission quote avant publish | participants | Déplacer |
| 41 | CTA retour aperçu partenaires | partenaires | Faible valeur |
| 42 | MOTHER_CARD_AUTO_PROVISION list (fixé P6) | publish | Résolu |
| 43 | SmartDistribution preview publish (fixé P6) | publish | Résolu |
| 44 | Statuts anglais pass card | guest | Traduire |
| 45 | Share payload invora:// technique | compte | Lien humain |
| 46 | Scanner préférences compte | compte | Déplacer accès |
| 47 | badges route hors portail | hub | Ajouter tuile |
| 48 | pass-digitaux hors portail | hub | Ajouter tuile |
| 49 | Event OS panels si KPI=0 | stats | Progressive disclosure |
| 50 | « Nouvelle expérience » bas page | accueil | Remonter FAB |

---

## P0 BLOQUANTS PHASE 7 (à corriger avant autorisation)

| ID | Bloquant | Flow |
|----|----------|------|
| B1 | Scanner organisateur Accès refusé | Organisateur |
| B2 | Landing CTAs inversés (Commencer / J'ai un accès) | Premier user |
| B3 | Hub accès actions → Revenus pas Invitations | Organisateur |
| B4 | Pas de wallet invité (cache invisible) | Invité |
| B5 | Partner code/link non affiché | Partenaire |
| B6 | Achat billet hors app mobile | VENDRE |
| B7 | Lieu bloquant sans lat/lng sur paste | Création |
| B8 | Mother Card < 5 min (wizard 8 étapes) | Création |
| B9 | Compréhension < 10 s landing | Découverte |
| B10 | Wallet sémantique triple | Global |

---

## DOCUMENTS LIVRÉS

1. `docs/FLOW_FIRST_USER.md`
2. `docs/FLOW_ORGANIZER.md`
3. `docs/FLOW_TICKETING.md`
4. `docs/FLOW_GUEST.md`
5. `docs/FLOW_PARTNER.md`
6. `docs/HOME_SIMPLIFICATION.md`
7. `docs/ACCOUNT_SIMPLIFICATION.md`
8. `docs/CREATE_FLOW_AUDIT.md`
9. `docs/MOTHER_CARD_CENTRALITY.md`
10. `docs/HUB_INFORMATION_ARCHITECTURE.md`
11. `docs/PHASE6_5_REPORT.md`

---

## CONCLUSION

INVORA est **premium et émotionnellement fort** (reveal Mother Card, pass digital, hub structuré) mais **pas encore évident** pour un nouvel utilisateur sans guidance.

**Forces :** publish wow · guest QR deep link · hub 3×3 · identité résiliente · polish Phase 6.

**Faiblesses :** 8 étapes create · landing CTAs · scanner cassé · wallet sémantique · partenaire share absent · VENDRE achat web.

**Phase 7 autorisée quand :** Compréhension ≥ 9 · Simplicité ≥ 9 · Clarté ≥ 9 · charge cognitive faible · Mother Card centre absolu **dès la landing**.

**État actuel :** **7.4/10 compréhension globale** — **2 à 3 sprints produit** recommandés avant Phase 7 Complete Event Flow.
