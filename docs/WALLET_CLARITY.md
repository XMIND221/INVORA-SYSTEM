# WALLET CLARITY — Phase 6.6 Sprint 4

## Problème Phase 6.5

« Wallet » = 3 sens (tab accès, hub Revenus, auto-provision copy).

## Définition unique Phase 6.6

**Portefeuille = vos accès + votre argent.**

| Section | Contenu | Visible si |
|---------|---------|------------|
| **Mes revenus** | Solde · transactions · retraits | Organisateur + montant > 0 |
| **Mes commissions** | Solde partenaire | Partenaire + montant > 0 |
| **Mes accès** | Liste passes | Accès > 0 |
| **Mes transactions** | Lien depuis revenus | Organisateur |
| **Mes retraits** | Lien depuis revenus | Organisateur |

## Changements code

- Screen : **« Portefeuille »** eyebrow **« Accès & argent »**
- Intro : « Vos accès et votre argent, au même endroit. »
- `WalletOrganizerFinance` : masqué si 0/0
- `WalletPartnerCommissions` : masqué si 0
- Filtres accès : masqués si ≤ 3 accès
- Hub tile « Revenus » reste **par événement** (distinct du portefeuille global)

## Compréhension 5 secondes

| Question | Réponse |
|----------|---------|
| Où est mon argent ? | Section Mes revenus / commissions |
| Où sont mes passes ? | Section Mes accès |
| Où retirer ? | Mes retraits (lien revenus) |

## Score Wallet Clarity

| Métrique | Avant | Après |
|----------|-------|-------|
| Ambiguïté sémantique | Élevée | **Faible** |
| Sections à zéro | Affichées | **Masquées** |
| Clarté 5 s | 5/10 | **8.5/10** |
