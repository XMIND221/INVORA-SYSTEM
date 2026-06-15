# PHASE 33 — INVORA Creative Engine

**Date :** 7 juin 2026  
**Statut :** Fondations livrées (backend + mobile studio)

---

## Synthèse

| Livrable | Statut |
|----------|--------|
| Architecture Creative Engine | ✅ |
| Tables Supabase (8) | ✅ Migration `033` |
| RPC (6) | ✅ |
| Génération auto 5 variantes à la publication | ✅ |
| 14 catégories obligatoires | ✅ Mobile create |
| Écran Studio mobile | ✅ |
| Kit communication (specs + audit download) | ✅ |
| Intégration QR universel | ✅ Via `universal_passes` |
| Intégration Wallet | ⚠️ Existant — branding via `design_identity` |
| Rendu PNG/PDF HD serveur | 🔜 Edge Function requise |
| Score Production Readiness | **58 / 100** |

---

## 1. Architecture

```
Publication expérience
        │
        ▼
publish_experience (RPC)
        │
        ├── status → published
        └── generate_creative_variants (auto)
                    │
                    ├── Lit creative_templates (catégorie)
                    ├── Insère 5 creative_variants
                    └── events.creative_status = variants_ready

Organisateur ouvre Studio
        │
        ▼
select_creative_variant (RPC)
        │
        ├── Marque 1 variante selected
        └── generate_creative_kit (auto)
                    │
                    ├── 8 creative_assets (A4, A3, stories, bannières…)
                    ├── pass_designs, ticket_designs, badge_designs, poster_designs
                    ├── events.design_identity figée
                    └── events.creative_kit_ready = true

Émission accès (INVITER / VENDRE)
        │
        ▼
universal_passes / digital_passes
        │
        └── QR unique : invora://pass/{reference}
            (build_universal_qr_payload — Phase 30)
```

### Principe : une source de vérité visuelle

- **Variante sélectionnée** → `events.design_identity` + `design_fingerprint`
- **Chaque accès** → QR unique via `universal_passes` (jamais dupliqué)
- **Supports kit** → specs JSONB cohérents avec l'identité figée

---

## 2. Tables Supabase

| Table | Rôle |
|-------|------|
| `creative_templates` | 14 catégories × identité + 5 presets variantes |
| `creative_variants` | 5 variantes par événement |
| `creative_assets` | Kit communication (8 formats) |
| `creative_downloads` | Audit téléchargements |
| `pass_designs` | Digital pass premium |
| `badge_designs` | 6 rôles badge |
| `ticket_designs` | 6 tiers billet |
| `poster_designs` | A4 / A3 |

**Colonnes events ajoutées :**
- `creative_category`, `selected_variant_id`, `creative_status`, `creative_kit_ready`, `creative_generated_at`

**Bucket :** `creative-assets` (PNG, PDF, 50 Mo max)

---

## 3. RPC

| RPC | Rôle | Accès |
|-----|------|-------|
| `generate_creative_variants` | 5 variantes post-publication | `service_role` + appel interne publish |
| `select_creative_variant` | Sélection + kit | `authenticated` organisateur |
| `generate_creative_kit` | 8 assets + designs | `service_role` |
| `get_creative_studio` | Dashboard studio | `authenticated` |
| `log_creative_download` | Audit download | `authenticated` |
| `resolve_creative_category` | Fallback catégorie | `authenticated` |

**`create_experience`** étendu avec `p_creative_category`.

---

## 4. Catégories (14 obligatoires)

Mariage · Baptême · Anniversaire · Conférence · Formation · Concert · Festival · Networking · Gala · Entreprise · Exposition · Sport · Soirée privée · Expérience VIP

Chaque catégorie : 5 variantes nommées (ex. Mariage → Élégance Blanche, Prestige Noir & Or…).

---

## 5. Kit communication (8 assets)

| Asset | Format | Dimensions |
|-------|--------|------------|
| Affiche A4 | PDF | 2480×3508 |
| Affiche A3 | PDF | 3508×4961 |
| Story Instagram | PNG | 1080×1920 |
| Post Instagram | PNG | 1080×1080 |
| Bannière Facebook | PNG | 1200×630 |
| Bannière WhatsApp | PNG | 800×418 |
| Couverture événement | PNG | 1920×1080 |
| Carte partage mobile | PNG | 1080×1350 |

---

## 6. Invitations · Billets · Badges

### Invitations (INVITER) — styles
`classique` · `premium` · `luxe` · `africain` · `vip`

Chaque invitation contient (à l'émission) :
- Nom invité, expérience, date, lieu
- QR sécurisé + référence unique

### Billets (VENDRE) — tiers
`standard` · `vip` · `vvip` · `backstage` · `presse` · `staff`

### Badges — rôles
`participant` · `vip` · `exposant` · `presse` · `staff` · `organisateur`

---

## 7. Digital Pass & QR universel

- URL : `invora.app/pass/{reference}`
- RPC : `get_digital_pass_by_reference` (Phase 27)
- QR : `build_universal_qr_payload` (Phase 30)
- Wallet mobile : `DigitalPassCard` + `SmartWalletCard` — applique thème depuis cover + futur `design_identity`

**Règle :** QR généré à l'émission d'accès, pas à la création du kit. Kit = branding ; accès = QR unique.

---

## 8. Mobile

| Fichier | Rôle |
|---------|------|
| `app/(tabs)/evenements/[id]/studio.tsx` | Studio — variantes + kit |
| `components/creative/VariantCard.tsx` | Carte variante premium |
| `components/creative/KitAssetRow.tsx` | Ligne téléchargement |
| `hooks/useCreativeStudio.ts` | React Query |
| `services/creative.service.ts` | RPC wrapper |
| `lib/creative-categories.ts` | 14 catégories |

**Parcours :**
```
Créer → Catégorie obligatoire → Publier → Studio (5 variantes) → Sélection → Kit HD
```

---

## 9. Audit sécurité

| Point | Statut | Détail |
|-------|--------|--------|
| RLS sur tables creative | ✅ | Organisateur only |
| `generate_creative_variants` | ✅ | service_role + publish interne |
| `select_creative_variant` | ✅ | `is_event_organizer` |
| `log_creative_download` | ✅ | Ownership check |
| Storage `creative-assets` | ⚠️ | Policies à compléter avant rendu serveur |
| Injection JSONB specs | ✅ | Pas d'eval, données structurées |
| QR forgery | ✅ | `compute_digital_pass_signature` (Phase 27/30) |

**Risque P1 :** Rendu serveur non implémenté — pas de fuite fichier, mais pas de binaire HD encore.

---

## 10. Audit performance

| Point | Impact | Recommandation |
|-------|--------|----------------|
| Génération 5 variantes à publish | Faible | ~5 INSERT, < 50 ms |
| `generate_creative_kit` | Moyen | 8 assets + 14 designs = ~22 INSERT |
| `get_creative_studio` | Faible | 2 agrégations JSONB |
| Publish bloqué si creative fail | Faible | Try/catch — publish réussit même si creative échoue |
| Rendu PNG/PDF async | — | Edge Function + queue recommandée |

---

## 11. Score Production Readiness — 58 / 100

| Critère | Poids | Score |
|---------|-------|-------|
| Schéma & RPC backend | 25% | 85 |
| Déclenchement auto publish | 15% | 90 |
| Mobile studio UX | 15% | 70 |
| Rendu HD PNG/PDF | 20% | **15** |
| Invitations cartes réelles | 10% | 40 |
| Wallet branding design_identity | 10% | 50 |
| Edge pipeline async | 5% | 10 |

### Bloquants avant production

1. **Edge Function `render-creative-asset`** — Canvas/Satori → PNG/PDF → `creative-assets` bucket
2. **Storage policies** `creative-assets` — signed URLs download HD
3. **Port design.engine web** → spec enrichie ou API partagée
4. **Mobile inviter flow** — émission invitations avec carte premium
5. **Wallet** — appliquer `design_identity` sur `DigitalPassCard`

### Prochaines étapes recommandées

1. Migration `034` — storage policies + signed download RPC
2. Edge Function rendu asynchrone (queue `creative_render_jobs`)
3. Webhook post-render → `creative_assets.storage_path` update
4. Appliquer `events.design_identity` dans `GuestPassExperience` / `DigitalPassCard`

---

## Fichiers créés / modifiés

**Backend :**
- `supabase/migrations/20250601000033_creative_engine.sql`

**Mobile :**
- `lib/creative-categories.ts`
- `types/creative.ts`
- `services/creative.service.ts`
- `hooks/useCreativeStudio.ts`
- `components/creative/*`
- `app/(tabs)/evenements/[id]/studio.tsx`
- `app/(tabs)/evenements/create/info.tsx` (14 catégories)
- `services/experience-publish.service.ts`
- `services/experience.service.ts`
- `app/(tabs)/evenements/create/recap.tsx` (redirect studio)
- `app/(tabs)/evenements/[id]/index.tsx` (CTA Studio)
