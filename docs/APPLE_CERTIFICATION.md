# APPLE CERTIFICATION — Phase 7.8

**Date** : 11 juin 2026  
**Référence** : [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/)  
**Cible** : INVORA iOS · Expo · `app.json` · soumission App Store readiness

---

## GRILLE PASS / WARNING / FAIL

### Navigation & structure

| Item | Statut | Notes |
|------|--------|-------|
| Tab bar ≤ 5 onglets | **PASS** | 4 onglets canoniques |
| Retour cohérent | **PASS** | HubCompactHeader · public back |
| Profondeur < 4 niveaux typique | **PASS** | Hub → module = 3 |
| Deep links scheme `invora://` | **PASS** | `app.json` scheme |

### Permissions (Info.plist)

| Permission | Usage string | Statut |
|------------|--------------|--------|
| NSCameraUsageDescription | Scanner QR | **PASS** |
| NSPhotoLibraryUsageDescription | Cover create | **PASS** |
| NSLocationWhenInUseUsageDescription | Lieu create | **PASS** |
| NSUserTrackingUsageDescription | — | **WARNING** absent (OK si pas de tracking IDFA) |

### Scanner

| Item | Statut |
|------|--------|
| Permission before camera | **PASS** EmptyState + request |
| Usage description claire | **PASS** |
| Feedback scan full-screen | **PASS** ScannerFullScreenResult |

### Wallet & passes

| Item | Statut |
|------|--------|
| Pass digital QR | **PASS** |
| Pas fausse Apple Wallet integration | **PASS** (pas de claim Wallet natif) |
| Share native `Share.share` | **PASS** |

### Profil public

| Item | Statut |
|------|--------|
| Opt-in profil public | **PASS** toggle identité |
| Profil privé → message clair | **PASS** InvoraIdentityCard |

### Compte

| Item | Statut |
|------|--------|
| Déconnexion visible | **PASS** Compte + Sécurité |
| Suppression compte | **WARNING** non implémenté (RGPD Phase 8) |

### Design HIG

| Item | Statut |
|------|--------|
| Touch targets ≥ 44pt | **PASS** CtaButton minHeight |
| Dark mode | **PASS** `#080808` · automatic |
| Dynamic Type | **WARNING** tailles fixes (Phase 8) |
| iPad | **PASS** `supportsTablet: false` (phone-first déclaré) |

### Partage

| Item | Statut |
|------|--------|
| Share sheet iOS | **PASS** |
| Clipboard partner code | **PASS** expo-clipboard |

---

## SYNTHÈSE

| Classe | Count |
|--------|-------|
| **PASS** | 22 |
| **WARNING** | 3 |
| **FAIL** | 0 |

---

## VERDICT SPRINT 8

**PASS avec réserves** — Aucun FAIL bloquant soumission.

**Actions pré-soumission App Store (Phase 8)** :

1. Politique suppression compte (WARNING)
2. Vérifier ATT si analytics tiers ajoutés
3. Dynamic Type audit (WARNING)
