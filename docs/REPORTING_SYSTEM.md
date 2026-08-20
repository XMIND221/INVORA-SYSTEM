# REPORTING SYSTEM — Production Readiness

**Date :** 16 juin 2026  
**Périmètre :** Exports participants, ventes, revenus, scans, équipe

---

## Rapports disponibles

| Kind | Label | Format | Source |
|------|-------|--------|--------|
| `participants` | Participants | CSV | Liste invités (RPC existante) |
| `sales` | Ventes | CSV | Finance ledger |
| `revenue` | Revenus | CSV | Finance ledger |
| `scans` | Scans | CSV | KPI hub / scanner summary |
| `team` | Équipe | CSV | Team hub summary |

---

## Formats

| Format | Statut | Notes |
|--------|--------|-------|
| **CSV** | ✅ Implémenté | `shareCsvFile()` via `expo-file-system` + `Share` natif |
| **PDF** | ⏳ Placeholder | `pdfExportUnavailableMessage()` — export web recommandé |

---

## Implémentation

| Fichier | Rôle |
|---------|------|
| `apps/mobile/lib/report-export.ts` | Générateurs CSV + partage |
| `apps/mobile/app/(tabs)/evenements/[id]/statistiques.tsx` | Bouton « Exporter CSV » (KPI événement) |

### Fonctions export

```typescript
financeReportToCsv(rows: FinanceLedgerRow[]): string
guestsToCsv(rows): string
teamToCsv(rows): string
eventKpiToCsv(input): string
shareCsvFile(filename, csv): Promise<void>
pdfExportUnavailableMessage(): string
```

---

## UX export

1. Organisateur ouvre Statistiques hub événement.
2. Tap « Exporter CSV » → fichier `invora-stats-{eventId}.csv`.
3. Sheet partage natif iOS/Android.
4. Toast confirmation via `feedback.success`.

---

## Limites actuelles (PARTIAL)

| Manque | Impact |
|--------|--------|
| PDF non implémenté mobile | Organisateur doit utiliser web |
| Export participants/équipe pas encore boutonné dans UI | Lib prête, wiring partiel |
| Pas d'export scans ligne par ligne | Agrégat KPI uniquement |
| Finance transactions sans pagination UI | Gros volumes CSV lourds |

---

## Critères PASS

- [x] Export CSV KPI événement fonctionnel
- [x] Helpers CSV finance / invités / équipe
- [x] Partage natif sans dépendance expo-sharing
- [ ] Boutons export sur mes-acces, équipe, finance
- [ ] PDF natif ou web deep link
- [ ] Export scans détaillé

**Statut domaine : PARTIAL**
