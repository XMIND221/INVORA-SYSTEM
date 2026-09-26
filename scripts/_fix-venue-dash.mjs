import { readFileSync, writeFileSync } from 'node:fs';

const p = 'apps/mobile/components/professional/VenueDashboardWorkspace.tsx';
let s = readFileSync(p, 'utf8');

s = s.replace(
  /function EventRow\([\s\S]*?\n\}\n\n\/\*\* Espace établissement/,
  '/** Espace établissement',
);

s = s.replace(
  /organizerEventAnalyticsHref,\s*organizerManageEventHref,\s*organizerPublicProfileHref,\s*organizerStatusTone,/,
  'organizerEventAnalyticsHref,\n  organizerStatusTone,',
);

s = s.replace(
  /import type \{ OrganizerEventListItem \} from '@\/services\/events\.service';\r?\n/,
  '',
);

s = s.replace(
  /description="Connectez-vous pour accéder à l’espace organisateur\."/,
  'description="Connectez-vous pour accéder à l’espace établissement."',
);

s = s.replace(
  /Chargement de l’espace organisateur…/,
  'Chargement de l’espace établissement…',
);

s = s.replace(
  /if \(dash\.loading && !venue && !dash\.events\.length\)/,
  'if (dash.loading && !venue)',
);

s = s.replace(
  /if \(dash\.error && !venue && !dash\.events\.length\)/,
  'if (dash.error && !venue)',
);

s = s.replace(
  /  const listedEvents = dash\.events\.slice\(0, 8\);\r?\n\r?\n/,
  '',
);

// Venue-only KPIs
s = s.replace(
  /      <View style=\{styles\.kpiRow\}>\r?\n        <Kpi label="Actifs" value=\{String\(snapshot\.eventsPublished \+ snapshot\.eventsLive\)\} \/>\r?\n        <Kpi label="À venir" value=\{String\(snapshot\.eventsUpcoming\)\} \/>\r?\n        <Kpi label="Brouillons" value=\{String\(snapshot\.eventsDraft\)\} \/>\r?\n      <\/View>\r?\n      <View style=\{styles\.kpiRow\}>\r?\n        <Kpi label="Vendus" value=\{String\(sold\)\} \/>\r?\n        \{remaining > 0 \? \(\r?\n          <Kpi label="Restants" value=\{String\(remaining\)\} \/>\r?\n        \) : \(\r?\n          <Kpi label="Offres" value=\{String\(snapshot\.offersActive \|\| activeOffers\)\} \/>\r?\n        \)\}\r?\n        \{showNet \? \(\r?\n          <Kpi label="Net" value=\{formatFcfa\(net\)\} featured \/>\r?\n        \) : \(\r?\n          <Kpi label="Événements" value=\{String\(snapshot\.eventsTotal\)\} \/>\r?\n        \)\}\r?\n      <\/View>/,
  `      <View style={styles.kpiRow}>
        <Kpi label="Vendus" value={String(sold)} featured={sold > 0} />
        <Kpi
          label="Offres"
          value={String(snapshot.offersActive || activeOffers)}
        />
        {showNet ? (
          <Kpi label="Net" value={formatFcfa(net)} featured />
        ) : (
          <Kpi label="Statut" value={isPublished ? 'Publié' : 'Brouillon'} />
        )}
      </View>`,
);

// Remove Créer un événement secondary row
s = s.replace(
  /\r?\n      <PressableClean\r?\n        style=\{styles\.secondaryRow\}\r?\n        onPress=\{\(\) => router\.push\('\/\(tabs\)\/evenements\/create' as never\)\}\r?\n        pressedOpacity=\{0\.9\}\r?\n        accessibilityRole="button"\r?\n        accessibilityLabel="Créer un événement"\r?\n      >\r?\n        <InvoraIcon name="add" size=\{18\} color=\{colors\.textSecondary\} \/>\r?\n        <Text style=\{styles\.secondaryTxt\}>Créer un événement<\/Text>\r?\n        <InvoraIcon name="chevron-forward" size=\{14\} color=\{colors\.textMuted\} \/>\r?\n      <\/PressableClean>\r?\n/,
  '\n',
);

// Remove Mes événements section through end of map (before closing ScrollView content - keep closing of share/preview)
const start = s.indexOf(
  '      <SectionHeader eyebrow="Programme" title="Mes événements"',
);
if (start === -1) {
  console.error('Mes événements section not found');
  process.exit(1);
}
const endMarker = '    </ScrollView>';
const end = s.indexOf(endMarker, start);
if (end === -1) {
  console.error('ScrollView end not found');
  process.exit(1);
}
s = s.slice(0, start) + s.slice(end);

// Clean unused styles later via prettier; also remove eventCard styles is optional

writeFileSync(p, s);
console.log('ok', {
  eventRow: s.includes('function EventRow'),
  listed: s.includes('listedEvents'),
  mesEvents: s.includes('Mes événements'),
  createEvent: s.includes('Créer un événement'),
});
