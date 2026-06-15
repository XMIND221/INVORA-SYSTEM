# PLACEHOLDER AUDIT — Phase 4.5

**Date :** 2025-06-10  
**Règle :** SOIT implémenter SOIT retirer — zéro bouton mort visible

---

## Éléments supprimés

| Fichier | Élément | Action |
|---------|---------|--------|
| `WalletAccessActions.tsx` | Apple Wallet, Google Wallet, PDF, Enregistrer | **RETIRÉ** |
| `GuestPassExperience.tsx` | Apple Wallet, Google Wallet | **RETIRÉ** |

---

## Éléments conservés (fonctionnels)

| Fichier | Élément | Action réelle |
|---------|---------|---------------|
| `WalletAccessActions` | Partager, Copier, Calendrier, QR | Share / Clipboard / Linking |
| `SmartDistributionPanel` | WhatsApp, Email, Lien, QR | Linking wa.me, mailto, Share |
| `GuestPassExperience` | Partager mon accès | Share API |
| `studio.tsx` | Téléchargement kit | RPC download (succès/erreur honnête) |

---

## Placeholders UI légitimes (champs vides)

| Type | Exemples | Verdict |
|------|----------|---------|
| TextInput placeholder | auth, scanner search | OK — hint saisie |
| EmptyState | hub modules vides | OK |
| Photo create placeholder | avant upload | OK |
| `DigitalPassCard` coverPlaceholder | pas de cover | OK |

---

## Recherche « Prochainement »

```
apps/mobile → 0 occurrence post-correction
```

---

## Mock / démo

| Fichier | Verdict |
|---------|---------|
| `VisualProof.tsx` mockups landing | OK — libellé démo visuelle, pas stats |
| `LANDING_STATS` | **SUPPRIMÉ** → `LANDING_CAPABILITIES` |

---

## Critère de sortie

| Critère | Statut |
|---------|--------|
| 0 « Prochainement » | ✅ |
| 0 bouton wallet natif stub | ✅ |
| 0 PDF stub visible | ✅ |
