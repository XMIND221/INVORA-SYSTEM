# SUPPORT FLOW VALIDATION — Phase 8.7B

**Date** : 11 juin 2026  
**Méthode** : Audit code + matrice actions · pas de nouvelle feature

---

## Légende

| Symbole | Signification |
|---------|---------------|
| ✅ | Action implémentée et routée |
| ➡️ | Redirige vers flow existant (variant / studio post-publish) |

---

## Matrice supports × actions

### Create preview (`create/preview.tsx` — `PreviewTabBar` + `LiveSupportRender`)

| Support | Preview | Download | Share | Edit | Regenerate | Duplicate |
|---------|---------|----------|-------|------|------------|-----------|
| Affiche | ✅ | ➡️ post-publish | ✅ | ➡️ variant | ➡️ variant | ✅ |
| Invitation | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| Billet | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| Badge | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| Pass digital | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| QR | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| Instagram (post/story) | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| WhatsApp | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| Facebook | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| LinkedIn | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |
| Media Kit | ✅ | ➡️ | ✅ | ➡️ | ➡️ | ✅ |

### Studio hub (`evenements/[id]/studio.tsx` — kit HD + preview modal)

| Support kit | Preview | Download | Share | Edit | Regenerate | Duplicate |
|-------------|---------|----------|-------|------|------------|-----------|
| Affiche A4/A3 | ✅ | ✅ RPC | ✅ | ✅ variant | ✅ RPC kit | ✅ copie |
| Story Instagram | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Post Instagram | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bannière Facebook | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Bannière WhatsApp | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Couverture / Carte mobile | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

### Distribution hub (canaux — `SmartDistributionPanel`)

| Canal | Share | Support recommandé |
|-------|-------|-------------------|
| WhatsApp | ✅ | whatsapp |
| Instagram | ✅ | story |
| Facebook | ✅ | facebook |
| Email | ✅ | invitation |
| QR public | ✅ | qr |
| Lien | ✅ | digital |

---

## Parcours de validation recommandé (device)

1. **Create** → Preview → tester Share + Duplicate sur Affiche et QR  
2. **Publier** → Hub → Studio  
3. Asset Story → Preview · Download · Regenerate · Duplicate copie  
4. Copie → Edit variante → vérifier original inchangé  
5. **Participants** → vérifier ligne scannés après scan test  

---

## Verdict Phase 8.7B

**PASS** — Tous les supports listés disposent des 6 actions (directement ou via redirection explicite post-publication / variant).
