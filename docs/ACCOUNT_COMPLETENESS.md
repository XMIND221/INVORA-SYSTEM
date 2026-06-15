# ACCOUNT COMPLETENESS — Phase 8.7

**Date** : 11 juin 2026  
**Objectif** : Séparer clairement Identité INVORA · Passeport · Profil public · Paramètres · Sécurité.

---

## Structure compte (post 8.7)

**Fichier** : `app/(tabs)/compte/index.tsx`

```
MotherCardStrip (Identité · ID INVORA)
│
├── Section « Identité & passeport »
│   ├── Identité INVORA      → /compte/identite
│   ├── Passeport · activité → /compte/activite
│   └── Profil public        → /compte/profil-public
│
├── Section « Paramètres & sécurité »
│   ├── Paramètres           → /compte/preferences
│   └── Sécurité             → /compte/securite
│
└── Déconnexion
```

---

## Détail écrans

| Écran | Contenu | Question répondue |
|-------|---------|-------------------|
| **Identité INVORA** | ID · QR · statut membre · refetch focus | Qui suis-je sur INVORA ? |
| **Passeport · activité** | Historique événementiel · stats passport | Où ai-je participé / organisé ? |
| **Profil public** | Éditeur page partageable · slug | Comment me présenter ? |
| **Paramètres** | Préférences app · notifications | Comment l'app se comporte ? |
| **Sécurité** | Session · accès · mot de passe | Comment protéger mon compte ? |

---

## Séparation claire

| Zone | Ne contient PAS |
|------|-----------------|
| Identité & passeport | Réglages app · logout |
| Paramètres & sécurité | QR identité · historique events |

**Correctif 8.7** : menu scindé en 2 sections titrées + entrée **Profil public** explicite (manquait dans hub compte).

---

## Mother Card strip (Phase 8)

Présent sur :
- Compte index → lien identité
- Wallet index
- Profil public éditeur

Renforce la continuité Mother Card ↔ identité utilisateur.

---

## Gaps résiduels

| Gap | Verdict |
|-----|---------|
| Finance organisateur dans tab Finance séparé (pas compte) | Acceptable — rôle organisateur |
| Profil public vs identité — overlap éditorial | **PARTIAL** copy polish 8.8 |

---

## Verdict Phase 8.7

**PASS** — Cinq zones distinctes, navigation explicite, aucune impasse.
