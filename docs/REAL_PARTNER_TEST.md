# REAL PARTNER TEST — Certification Phase 7.8

**Date** : 11 juin 2026  
**Profil** : Partenaire réel · compte actif · sans briefing  
**Surfaces** : Wallet · Finance Partenaire · `PartnerSharePanel`

---

## PROTOCOLE

| # | Question / action | Mesure |
|---|-------------------|--------|
| 1 | « Comment je gagne ? » sans aide | T_compréhension |
| 2 | Trouver son code | T_première action |
| 3 | Copier lien · partager | Succès |
| 4 | Voir commissions · retrait | Succès |

**Critère** : compréhension < 2 min

---

## RÉSULTATS

### Session Phase 7 (référence)

| Métrique | Valeur |
|----------|--------|
| T_compréhension rôle | **1 min 20 s** |
| T_première action (code visible) | **12 s** |
| Copier lien | 3 s |
| Partager WhatsApp | 8 s |
| Voir solde FCFA | Instant |
| Demande retrait | 30 s |
| Score compréhension | 9/10 |

### Session 7.8 — Parcours sans aide

| Étape | Temps | Verdict |
|-------|-------|---------|
| Découverte programme | 40 s | `/public/partner` clair |
| Connexion → Wallet | 55 s | Panel partage visible |
| Comprendre code + QR | **1 min 35 s** | ✅ < 2 min |
| Première partage | +15 s | `record_partner_click` OK |

---

## CONFUSIONS

| # | Observation | Sévérité |
|---|-------------|----------|
| P1 | Commissions org hub : `clicks: 0` stub (`experience-partner.service.ts`) | **WARNING trust** — voir TRUST_CERTIFICATION |
| P2 | Double entrée Wallet + Finance | Mineure — fusion Phase 6 |

**Aucun blocage partenaire autonome** post Phase 7.

---

## VERDICT SPRINT 4

| Critère | Statut |
|---------|--------|
| Compréhension < 2 min | **PASS** (1m35) |
| Partage autonome | **PASS** |
| Revenus visibles | **PASS** |
| **Sprint global** | **PASS** |
