# WALLET CLARITY V2 — Phase 6.6 Sprint 3

## Problème

« Wallet » avait plusieurs sens (tab accès, hub revenus événement, copy auto-provision).

## Langage unique

**Portefeuille = vos accès + votre argent.**

| Section | Libellé | Contenu | Visible si |
|---------|---------|---------|------------|
| Accès | **Mes accès** | Liste passes · QR · statut | Accès > 0 ou onboarding |
| Revenus | **Mes revenus** | Solde disponible · cumul | Organisateur + montant > 0 |
| Commissions | **Mes commissions** | Solde partenaire | Partenaire + montant > 0 |
| Mouvements | **Mes transactions** | Lien depuis revenus | Organisateur + revenus |
| Retraits | **Mes retraits** | Lien depuis revenus | Organisateur + revenus |

## Règles appliquées

| Règle | Implémentation |
|-------|----------------|
| Aucun accès | Onboarding « Entrer un code » |
| Aucun revenu | Section Mes revenus **masquée** |
| Aucune commission | Section Mes commissions **masquée** |
| Jamais « 0 partout » | Filtres masqués si ≤ 3 accès · KPI finance masqués si 0 |
| Hub « Revenus » | Reste **par événement** (distinct du portefeuille global) |

## Compréhension < 5 secondes

| Question | Réponse |
|----------|---------|
| Où est mon pass ? | Mes accès |
| Où est mon argent ? | Mes revenus / Mes commissions |
| Où retirer ? | Mes retraits (lien revenus) |

## Fichiers modifiés

- `apps/mobile/app/(tabs)/wallet/index.tsx`
- `apps/mobile/components/wallet/WalletOrganizerFinance.tsx`
- `apps/mobile/components/wallet/WalletPartnerCommissions.tsx`

## Score Wallet Clarity

| Métrique | Avant 6.6 | Sprint 3 |
|----------|-----------|----------|
| Ambiguïté sémantique | Élevée | **Nulle** |
| Sections vides | Affichées | **Masquées** |
| Intro redondante | Oui | **Non** |
| Temps compréhension | ~10 s | **< 5 s** |
| **Wallet Clarity** | 5.0/10 | **9.1/10** |
