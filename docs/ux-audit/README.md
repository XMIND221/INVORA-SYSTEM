# UX Audit — INVORA

Cartographie visuelle générée automatiquement.

## Regénérer

```bash
# Terminal 1 — serveur
node node_modules/vite/bin/vite.js --port 8080 --host 127.0.0.1

# Terminal 2 — captures + docs
npm run ux-audit
```

Ou séparément :

```bash
npm run ux-audit:capture
npm run ux-audit:docs
```

## Fichiers

| Fichier | Contenu |
|---------|---------|
| `screenshots/*.png` | Captures mobile 390×844 |
| `capture-manifest.json` | Métadonnées JSON |
| `SCREEN_FLOW.md` | Fiches par parcours |
| `SCREEN_ARCHITECTURE_AUDIT.md` | Rapport ordonné + anomalies |

## Note

Les routes avec `:eventId` utilisent l’ID placeholder `audit-event-id` — états vides / auth selon session. Re-capturer après connexion avec une vraie expérience pour fidélité produit.
