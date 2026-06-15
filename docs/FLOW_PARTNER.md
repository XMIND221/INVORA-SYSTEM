# FLOW 5 — PARTENAIRE

**Audit Phase 6.5** — Code partenaire → Partage → Commission → Retrait.

---

## Parcours testé

```
/public/partner (marketing) → Rejoindre → /auth/enter?intent=partner
→ Compte partenaire → ??? partage code ???
→ Conversion sur événement → finance/partenaire ou WalletPartnerCommissions
→ Demande retrait FCFA
```

---

## Ce qui fonctionne

| Étape | Écran | Temps | Statut |
|-------|-------|-------|--------|
| Découverte | `/public/partner` | 30 s | ✅ |
| Inscription | Auth OTP | 1–3 min | ✅ |
| Voir commissions | `finance/partenaire.tsx` | Instant | ✅ |
| Retrait | Formulaire inline + historique | 30 s | ✅ |
| Vue organisateur | `partenaires.tsx` hub | Read-only | ⚠️ |

---

## Ruptures du flow

| # | Problème | Sévérité |
|---|----------|----------|
| P1 | **`partnerCode` fetché mais jamais affiché ni partageable** | **P0** |
| P2 | Pas de « copier lien / partager campagne » dans l'app | **P0** |
| P3 | Page publique = signup only — pas d'entrée partenaire existant | P1 |
| P4 | Hub partenaires = codes finance, pas outils de partage | P1 |
| P5 | Commissions dans Wallet + Finance (tab caché) — double entrée | P2 |
| P6 | Analytics campagnes vides (clicks: 0, partnerCode: null stubs) | P2 |

---

## Temps par scénario

| Scénario | Temps | Verdict |
|----------|-------|---------|
| Nouveau partenaire : découvrir → s'inscrire → **partager** | 2 min + **bloqué** | ❌ |
| Partenaire existant : solde → retrait | ~1 min | ✅ |
| Boucle complète share → conversion → commission | **Share N/A** | ❌ |

---

## Verdict

**PARTIEL**

- **Commission + retrait** : COMPRIS et fonctionnel.
- **Code → partage** : **CONFUS** — étape absente de l'UI malgré données backend.

**Critère « comprendre où gagner de l'argent »** : atteint pour partenaire inscrit qui connaît déjà son lien ; pas pour nouveau partenaire dans l'app.
