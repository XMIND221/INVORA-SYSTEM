# APPLE READINESS — Phase 4.5

**Date :** 2025-06-10  
**Référence :** [App Store Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)

---

## Risques de rejet — avant / après

| Risque | Avant | Après 4.5 |
|--------|-------|-----------|
| Boutons non fonctionnels (Wallet natif, PDF) | **Rejet probable** | ✅ Retirés |
| Fausses statistiques landing | **Rejet confiance** | ✅ Capabilities réelles |
| Surcharge navigation hub | HIG clarity | ✅ Portail simplifié |
| « Prochainement » alerts | **Rejet 4.2** | ✅ 0 occurrence |
| Profil public sans modération | Risque 1.2 | ⚠️ P1 restant |
| Permissions caméra/scanner | OK avec Alert explicite | ✅ |

---

## Human Interface Guidelines

| Principe | Évaluation |
|----------|------------|
| Clarity | Hub index amélioré — labels canon Wallet |
| Deference | Moins de widgets sur écran principal |
| Depth | Mother Card hero conservé |
| Navigation | 4 tabs + scanner role — OK |
| Auth | Email OTP 3 steps — acceptable |

---

## Wallet & IAP

- Pas d'achat in-app Apple pour billets (lien externe / web) — à documenter review notes
- Apple Wallet pass — **non promis** (boutons retirés)

---

## Scanner

- `NSCameraUsageDescription` requis dans `app.json` — vérifier présence avant submit
- Staff scanner via lien token — OK

---

## Partage

- `Share.share()` — API Apple standard ✅
- WhatsApp via URL scheme — OK

---

## Score Apple readiness

| Dimension | Score /10 |
|-----------|-----------|
| Fonctionnalité déclarée | 8 |
| HIG navigation | 7 |
| Confiance / vérité | 8 |
| Modération UGC (profil public) | 5 |
| **Global** | **7/10** — soumettable avec notes review |

---

## Actions restantes pré-submit

1. P1 — Modération profil public
2. P2 — Vérifier `NSCameraUsageDescription` / `NSPhotoLibraryUsageDescription`
3. P2 — Notes App Review : billetterie via web/lien
