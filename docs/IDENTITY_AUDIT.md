# IDENTITY AUDIT — INVORA V1 (Phase 4A)

**Date :** 2025-06-01  
**Scope :** INVORA ID · Passeport · Profil public · QR personnel

---

## Verdict

La couche identité est **techniquement posée** mais **pas encore désirable** au sens viral Apple / LinkedIn / Spotify Wrapped.

| Élément | Existe | Donne envie ? | Score |
|---------|--------|---------------|-------|
| INVORA ID | ✅ | Moyen | 5/10 |
| QR personnel | ✅ | Faible | 4/10 |
| Passeport | ✅ (4 compteurs) | Faible | 4/10 |
| Profil public | ✅ mobile | Moyen | 5/10 |
| Web parity | ❌ | — | 0/10 |

**Verdict : Fondation OK, produit identité pas lancé.**

---

## 1. INVORA ID

**Migration :** `20250601000036_invora_identity_layer.sql`  
**Mobile :** `InvoraIdentityCard`, `ensureInvoraId` on login

### Forces
- ID unique auto-provisionné
- Slug pour URL publique
- QR encodant profil

### Faiblesses
- **Pas de storytelling** (« votre identité événementielle »)
- QR = fonctionnel, pas **carte de visite premium**
- Pas de vérification / badge « verified organizer »

### Utilisateur perdu
- Différence INVORA ID vs pass événement vs code invitation

**Sévérité : P1**

---

## 2. Passeport

**Composant :** `PassportStatsGrid`  
**RPC :** totaux depuis `wallet_access_unified`, `events`, `team_members`, `partners`

### Ce qu’il montre
- 4 compteurs agrégés (événements, accès, équipe, partenaires)

### Ce qui manque (Phase 4B prévu)
- Timeline événements vécus
- Badges de participation
- Partage social « mon année INVORA »
- Carte visuelle type boarding pass

### Donne envie ?
- **Non** — compteurs seuls = dashboard, pas passeport émotionnel

**Sévérité : P1**

---

## 3. Profil public

**Route :** `/public/profile/[slug]`  
**Éditeur :** `PublicProfileEditor` sur compte

### Forces
- Page publique lisible
- Champs : nom, bio, avatar, ville, visibilité

### Faiblesses
- **Aucun lien** depuis landing ou footer
- Pas de SEO / OG meta (mobile)
- Pas de « follow » ou réseau (Phase 4+)
- Web : **zéro implémentation**

### Apple Reviewer
- Profil public sans modération signalée → risque contenu

**Sévérité : P1 (parity + modération)**

---

## 4. QR personnel

### Usage prévu
Partage identité → scan → profil public

### Problèmes
- Pas d’onboarding « scannez mon QR »
- Même composant QR que passes — pas de différenciation visuelle
- Pas de analytics scan QR

**Sévérité : P2**

---

## 5. Intégration écosystème

| Touchpoint | Identity présente ? |
|------------|---------------------|
| Accueil | ❌ |
| Wallet pass | ❌ |
| Scanner résultat | ❌ |
| Hub équipe | ❌ |
| Invitations | ❌ |

**Identity est isolée dans Compte** — pas d’effet réseau.

**Sévérité : P1 (network effect)**

---

## 6. Comparaison références

| Produit | Mécanique identité | INVORA |
|---------|-------------------|--------|
| Apple Wallet | Pass = identité moment | Pass OK, ID faible |
| LinkedIn | Profil public + QR | Profil basique |
| Spotify Wrapped | Émotion + partage | Passeport = chiffres |
| Eventbrite | Organisateur page | Partiel (slug) |

---

## 7. Sécurité & confiance

| Risque | État |
|--------|------|
| Slug squatting | Non audité |
| Profil public PII | `is_public` flag ✅ |
| QR forgery | Dépend encoding — à valider |
| GDPR export | Non visible mobile |

**Sévérité : P2**

---

## Recommandations identité (audit)

1. **P0** — Web parity profil public (sinon 50% utilisateurs exclus)
2. **P1** — Passeport visuel + timeline (4B)
3. **P1** — INVORA ID sur passes et scanner success
4. **P1** — Modération / signalement profil public
5. **P2** — QR carte premium partageable
