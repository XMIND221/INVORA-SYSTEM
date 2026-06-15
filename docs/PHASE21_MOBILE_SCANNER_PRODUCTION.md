# PHASE 21 — Scanner Production (Mobile)

**Date :** 1 juin 2026  
**Périmètre :** `apps/mobile/app/(tabs)/scanner.tsx` + services scanner

---

## Objectif

Scanner professionnel de contrôle d'accès : validation 100 % via RPC Supabase, file hors ligne, stats temps réel, historique, recherche manuelle.

---

## Fonctionnalités

### Tableau de bord
- Validés / refusés aujourd'hui, total scans, taux validation
- Dernier scan, dernière synchronisation, file offline en attente
- Mise à jour : React Query + Supabase Realtime (`scans` INSERT)

### Sélection événement
- Carte : nom, date, lieu, statut, participants, agent scanner
- Dernier événement mémorisé (`scanner-prefs.service.ts`)

### Validation QR
- RPC `validate_access_scan` : event_id, pass_reference, device_id, gate_code
- Décision serveur : VALID, USED, EXPIRED, CANCELLED, BLOCKED, UNKNOWN
- Flash plein écran vert/rouge + vibration + retour auto

### Mode hors ligne
- File locale AsyncStorage + RPC `enqueue_scanner_offline_scan`
- Sync auto : `sync_scanner_offline_batch` au retour réseau / focus app

### Historique
- RPC `get_scanner_history` — filtrable Validés / Refusés
- Heure, participant, type, porte, agent

### Recherche manuelle
- RPC `search_access_for_scan` — nom, téléphone, email, référence, QR

### Statistiques terrain (organisateur/admin)
- RPC `get_scanner_field_analytics` — pic horaire, entrées par porte

---

## Services

| Fichier | RPC |
|---------|-----|
| `scanner.service.ts` | validate, search, live stats, history, field analytics, sync |
| `scanner-offline-queue.service.ts` | File locale |
| `scanner-prefs.service.ts` | Dernier événement / sync |

---

## Migration

`supabase/migrations/20250601000019_scanner_dashboard_stats.sql` — stats jour + lastScan dans `get_scanner_live_stats`.

```bash
npx supabase db push
```

---

## Rôles

| Rôle | Accès |
|------|-------|
| Scanner / Admin | Scanner complet |
| Organisateur | Scanner + stats terrain |
| Participant | Accès refusé |

---

## Erreurs

Messages utilisateur uniquement : « Impossible de valider cet accès. Réessayez. »

---

## Test iPhone

1. Onglet **Scanner** → dashboard live
2. Choisir événement → scanner QR
3. Flash vert/rouge + historique mis à jour
4. Recherche manuelle si QR illisible
5. Mode avion → file locale → sync au retour réseau

```bash
cd apps/mobile
npx expo start
```
