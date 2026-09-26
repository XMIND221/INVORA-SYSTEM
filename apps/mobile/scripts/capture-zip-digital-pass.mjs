/**
 * Capture 16 Bandia-shell Digital Pass tickets as PNG.
 * Shared parc-animalier chrome + per-type ZIP skin / copy + lateral notches.
 * Run from repo root: node apps/mobile/scripts/capture-zip-digital-pass.mjs
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');
const cssPath = join(
  root,
  '_import/logo-et-structure-invora-v2/_ds/nocturne-b98daf19-520b-483a-8d69-a7037655cd39/styles.css',
);
const outDir = join(root, 'apps/mobile/assets/venue-visitor-pass/zip');
const tmpDir = join(process.env.TEMP || 'C:\\Temp', 'invora-zip-cards');
const HOLE = '#161826';
const COVER_H = 250;
const TEAR_H = 14;
const NOTCH_CY = COVER_H + TEAR_H / 2;
const NOTCH_R = 13;
const RAIL_R = 3.5;
const RAIL_PITCH = 14;

const TYPES = [
  'musee',
  'institution_culturelle',
  'galerie',
  'parc',
  'parc_animalier',
  'parc_attractions',
  'exposition',
  'site_touristique',
  'centre_culturel',
  'salle_espace_loisirs',
  'salle_theatre',
  'complexe_sportif',
  'hotel',
  'conference',
  'foire',
  'autre',
];

const SKINS = {
  musee: {
    paper: true,
    bg: '#f3f5fe',
    bgAlt: '#e4e7f5',
    text: '#292b31',
    muted: '#75798c',
    accent: '#5d5294',
    coverPattern:
      'repeating-linear-gradient(135deg,rgba(41,43,49,.08) 0 9px,rgba(41,43,49,.02) 9px 18px)',
  },
  institution_culturelle: {
    paper: false,
    bg: '#1d2049',
    bgAlt: '#262a60',
    text: '#e9e9ed',
    muted: '#b2b6ca',
    accent: '#d2cefd',
    coverPattern: 'radial-gradient(120% 80% at 20% 0%,#353b80,#262a60 55%,#1d2049)',
  },
  galerie: {
    paper: true,
    bg: '#f3f5fe',
    bgAlt: '#ffffff',
    text: '#292b31',
    muted: '#75798c',
    accent: '#3f424d',
    coverPattern: 'repeating-linear-gradient(135deg,rgba(41,43,49,.06) 0 8px,transparent 8px 16px)',
  },
  parc: {
    paper: false,
    bg: '#1e2130',
    bgAlt: '#12141f',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#9184d9',
    coverPattern:
      'repeating-radial-gradient(circle at 78% 12%,transparent 0 17px,rgba(145,132,217,.13) 17px 18px)',
  },
  parc_animalier: {
    paper: false,
    bg: '#2a2d3b',
    bgAlt: '#1b1d29',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#d2cefd',
    coverPattern:
      'repeating-linear-gradient(160deg,rgba(233,233,237,.09) 0 11px,rgba(233,233,237,.02) 11px 22px)',
  },
  parc_attractions: {
    paper: false,
    bg: '#20233a',
    bgAlt: '#14161f',
    text: '#e9e9ed',
    muted: '#b2b6ca',
    accent: '#9184d9',
    coverPattern: 'repeating-linear-gradient(90deg,rgba(233,233,237,.05) 0 1px,transparent 1px 26px)',
  },
  exposition: {
    paper: false,
    bg: '#191c2c',
    bgAlt: '#1b1d29',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#d2cefd',
    coverPattern:
      'repeating-linear-gradient(125deg,rgba(233,233,237,.1) 0 10px,rgba(233,233,237,.025) 10px 20px)',
  },
  site_touristique: {
    paper: false,
    bg: '#1b1e2b',
    bgAlt: '#10121b',
    text: '#e9e9ed',
    muted: '#b2b6ca',
    accent: '#cfd3e5',
    coverPattern:
      'repeating-linear-gradient(115deg,rgba(233,233,237,.08) 0 12px,transparent 12px 24px)',
  },
  centre_culturel: {
    paper: false,
    bg: '#232532',
    bgAlt: '#1b1d29',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#d2cefd',
    coverPattern:
      'repeating-linear-gradient(0deg,rgba(233,233,237,.06) 0 1px,transparent 1px 28px),repeating-linear-gradient(90deg,rgba(233,233,237,.06) 0 1px,transparent 1px 28px)',
  },
  salle_espace_loisirs: {
    paper: false,
    bg: '#2c2f3f',
    bgAlt: '#1c1f2c',
    text: '#e9e9ed',
    muted: '#b2b6ca',
    accent: '#d2cefd',
    coverPattern: 'linear-gradient(160deg,rgba(233,233,237,.1),transparent 42%)',
  },
  salle_theatre: {
    paper: false,
    bg: '#1c1f47',
    bgAlt: '#262a60',
    text: '#f3f5fe',
    muted: '#cfd3e5',
    accent: '#d2cefd',
    coverPattern: 'radial-gradient(130% 70% at 50% 0%,#353b80,#262a60 52%,#1c1f47)',
  },
  complexe_sportif: {
    paper: false,
    bg: '#181b2b',
    bgAlt: '#0f1119',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#9184d9',
    coverPattern: 'repeating-linear-gradient(180deg,rgba(145,132,217,.14) 0 2px,transparent 2px 36px)',
  },
  hotel: {
    paper: true,
    bg: '#e4e7f5',
    bgAlt: '#f3f5fe',
    text: '#292b31',
    muted: '#75798c',
    accent: '#5d5294',
    coverPattern:
      'repeating-linear-gradient(125deg,rgba(41,43,49,.07) 0 10px,rgba(41,43,49,.02) 10px 20px)',
  },
  conference: {
    paper: false,
    bg: '#202339',
    bgAlt: '#171a27',
    text: '#e9e9ed',
    muted: '#b2b6ca',
    accent: '#d2cefd',
    coverPattern: 'linear-gradient(180deg,rgba(145,132,217,.16),rgba(23,26,39,.55))',
  },
  foire: {
    paper: false,
    bg: '#232532',
    bgAlt: '#1b1d29',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#d2cefd',
    coverPattern: 'repeating-linear-gradient(90deg,rgba(233,233,237,.07) 0 8px,transparent 8px 16px)',
  },
  autre: {
    paper: false,
    bg: '#1c1e2c',
    bgAlt: '#1b1d29',
    text: '#e9e9ed',
    muted: '#9397ab',
    accent: '#d2cefd',
    coverPattern:
      'linear-gradient(90deg,rgba(210,206,253,.28),rgba(181,175,232,.12) 44%,transparent)',
  },
};

const DEMO = {
  musee: {
    venue: "MUSÉE DES CIVILISATIONS DE L'ATLANTIQUE",
    eyebrow: 'Admission — salles 1 à 9',
    holder: 'MAMADOU NDIAYE',
    access: 'Entrée standard',
    date: '14 mars 2026',
    time: '10:30',
    people: '1 adulte',
    price: '3 000 FCFA',
    serial: 'INV-2026-0314-9B2A',
    extra: 'Pl. I — collection permanente',
  },
  institution_culturelle: {
    venue: 'INSTITUT NATIONAL DU PATRIMOINE',
    eyebrow: 'République — accès culturel',
    holder: 'MAMADOU NDIAYE',
    access: 'Chercheur',
    date: '09 avril 2026',
    time: '09:00',
    people: '1 adulte',
    price: '2 000 FCFA',
    serial: 'INV-2026-0409-44F7',
    extra: "Aile Sud · Fonds d'archives",
  },
  galerie: {
    venue: 'GALERIE SÉLÈNE',
    eyebrow: 'Accès vernissage',
    holder: 'MAMADOU NDIAYE',
    access: 'Vernissage',
    date: '12 mai 2026',
    time: '18:00',
    people: '1 adulte',
    price: 'Entrée libre',
    serial: 'INV-2026-0512-8C11',
    extra: '« Lignes de fuite », 2026',
  },
  parc: {
    venue: 'PARC FORESTIER DE HANN',
    eyebrow: 'Promenade',
    holder: 'MAMADOU NDIAYE',
    access: 'Journée',
    date: '02 juin 2026',
    time: '09:00',
    people: '2 adultes',
    price: '1 500 FCFA',
    serial: 'INV-2026-0602-2A90',
  },
  parc_animalier: {
    venue: 'PARC ANIMALIER DE BANDIA',
    eyebrow: 'Réserve privée · Sénégal',
    holder: 'MAMADOU NDIAYE',
    access: 'Entrée standard',
    date: '26 août 2025',
    time: '10:30',
    people: '1 adulte',
    price: '2 500 FCFA',
    serial: 'INV-2025-0826-44F7',
  },
  parc_attractions: {
    venue: 'ATLANTIS PARK',
    eyebrow: "Parc d'attractions",
    holder: 'MAMADOU NDIAYE',
    access: 'Pass manèges',
    date: '18 juillet 2026',
    time: '11:00',
    people: '1 adulte',
    price: '12 000 FCFA',
    serial: 'INV-2026-0718-5D22',
  },
  exposition: {
    venue: 'TERRES BRÛLÉES',
    eyebrow: 'Exposition temporaire · 12 salles',
    holder: 'MAMADOU NDIAYE',
    access: 'Visite guidée',
    date: '03 oct 2026',
    time: '16:00',
    people: '1 personne',
    price: '5 000 F',
    serial: 'INV-2026-1003-6F31',
    extra: "Ancien Palais de Justice · jusqu'au 30 novembre",
  },
  site_touristique: {
    venue: 'ÎLE DE GORÉE',
    eyebrow: 'Liaison · site',
    holder: 'MAMADOU NDIAYE',
    access: 'Liaison + site',
    date: '27 juin 2026',
    time: '10:15',
    people: '2 adultes',
    price: '10 000 FCFA',
    serial: 'INV-2026-0627-9E40',
    extra: 'Quai 3',
  },
  centre_culturel: {
    venue: 'CENTRE CULTUREL KEUR GUI',
    eyebrow: 'Saison culturelle',
    holder: 'MAMADOU NDIAYE',
    access: 'Soirée',
    date: '11 sept 2026',
    time: '19:30',
    people: '1 adulte',
    price: '4 000 FCFA',
    serial: 'INV-2026-0911-3B18',
  },
  salle_espace_loisirs: {
    venue: 'DÔME LOISIRS ALMADIES',
    eyebrow: 'Session',
    holder: 'MAMADOU NDIAYE',
    access: 'Membre',
    date: '08 août 2026',
    time: '15:00',
    people: '1 adulte',
    price: '8 000 FCFA',
    serial: 'INV-2026-0808-7C55',
  },
  salle_theatre: {
    venue: 'THÉÂTRE DU BAOBAB',
    eyebrow: 'Saison 2026 · Grande salle',
    holder: 'MAMADOU NDIAYE',
    access: 'Catégorie 1 · Rang F · Siège 12',
    date: '21 nov 2026',
    time: '20:30',
    people: '1 adulte',
    price: '15 000 F',
    serial: 'INV-2026-1121-7B05',
    extra: '« La Tragédie du Roi Christophe »',
  },
  complexe_sportif: {
    venue: 'COMPLEXE SPORTIF DIAMNIADIO',
    eyebrow: 'Rencontre · tribune',
    holder: 'MAMADOU NDIAYE',
    access: 'Tribune',
    date: '05 déc 2026',
    time: '17:00',
    people: '1',
    price: '25 000 F',
    serial: 'INV-2026-1205-4A02',
  },
  hotel: {
    venue: 'HÔTEL LA CORNICHE OUEST',
    eyebrow: 'Clé de chambre · séjour confirmé',
    holder: 'MAMADOU NDIAYE',
    access: 'Suite junior',
    date: '17 avr 2026',
    time: '14:00',
    people: '2 adultes · 3 nuits',
    price: '435 000 FCFA',
    serial: 'INV-2026-0417-1F60',
    extra: '412',
  },
  conference: {
    venue: 'DAKAR TECH SUMMIT 2026',
    eyebrow: 'Délégué',
    holder: 'MAMADOU NDIAYE',
    access: 'Délégué',
    date: '22 jan 2026',
    time: '08:30',
    people: '1',
    price: 'Entrée accréditée',
    serial: 'INV-2026-0122-0D88',
  },
  foire: {
    venue: "FOIRE INTERNATIONALE DE L'ATLANTIQUE",
    eyebrow: 'Halls · stands',
    holder: 'MAMADOU NDIAYE',
    access: 'C-108 · H2',
    date: '04 fév 2026',
    time: '10:00',
    people: '1',
    price: '6 000 F',
    serial: 'INV-2026-0204-6E77',
  },
  autre: {
    venue: 'ÉTABLISSEMENT PARTENAIRE',
    eyebrow: 'Accès du site',
    holder: 'MAMADOU NDIAYE',
    access: 'Entrée',
    date: '01 mars 2026',
    time: '09:00',
    people: '1 adulte',
    price: '2 000 FCFA',
    serial: 'INV-2026-0301-1A01',
  },
};

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function up(value) {
  return esc(String(value).toUpperCase());
}

function cssVars() {
  const css = readFileSync(cssPath, 'utf8');
  const start = css.indexOf(':root {');
  const end = css.indexOf('\n}', start);
  let rootBlock = css.slice(start, end + 2);
  rootBlock = rootBlock.replace(
    '--color-divider: color-mix(in srgb, #e9e9ed 16%, transparent);',
    '--color-divider: rgba(233,233,237,0.16);',
  );
  return rootBlock;
}

function bandiaClipPathD() {
  const y1 = NOTCH_CY - NOTCH_R;
  const y2 = NOTCH_CY + NOTCH_R;
  return [
    'M 6 0',
    'H 354',
    'A 6 6 0 0 1 360 6',
    `V ${y1}`,
    `A ${NOTCH_R} ${NOTCH_R} 0 0 0 360 ${y2}`,
    'V 694',
    'A 6 6 0 0 1 354 700',
    'H 6',
    'A 6 6 0 0 1 0 694',
    `V ${y2}`,
    `A ${NOTCH_R} ${NOTCH_R} 0 0 0 0 ${y1}`,
    'V 6',
    'A 6 6 0 0 1 6 0',
    'Z',
  ].join(' ');
}

function rails() {
  const skip = NOTCH_R + RAIL_R + 6;
  const corner = 6 + RAIL_R;
  const bits = [];
  const size = RAIL_R * 2;
  const first = NOTCH_CY % RAIL_PITCH;
  for (let y = first; y < 700 - corner; y += RAIL_PITCH) {
    if (y < corner) continue;
    if (Math.abs(y - NOTCH_CY) < skip) continue;
    const top = y - RAIL_R;
    bits.push(
      `<div style="position:absolute;left:-${RAIL_R}px;top:${top}px;width:${size}px;height:${size}px;border-radius:50%;background:${HOLE};z-index:40;pointer-events:none"></div>`,
      `<div style="position:absolute;right:-${RAIL_R}px;top:${top}px;width:${size}px;height:${size}px;border-radius:50%;background:${HOLE};z-index:40;pointer-events:none"></div>`,
    );
  }
  return bits.join('');
}

function notches() {
  const top = NOTCH_CY - NOTCH_R;
  const d = NOTCH_R * 2;
  return `
  <div style="position:absolute;left:-${NOTCH_R}px;top:${top}px;width:${d}px;height:${d}px;border-radius:50%;background:${HOLE};z-index:50;pointer-events:none"></div>
  <div style="position:absolute;right:-${NOTCH_R}px;top:${top}px;width:${d}px;height:${d}px;border-radius:50%;background:${HOLE};z-index:50;pointer-events:none"></div>`;
}

function chrome() {
  return `${rails()}${notches()}`;
}

function tearLine(skin) {
  const inset = NOTCH_R + 12;
  const dash = skin.paper ? HOLE : 'rgba(233,233,237,.45)';
  return `<div style="position:relative;height:${TEAR_H}px;flex:none">
    <div style="position:absolute;left:${inset}px;right:${inset}px;top:50%;height:2px;margin-top:-1px;background-image:repeating-linear-gradient(90deg,${dash} 0 4px,transparent 4px 10px)"></div>
  </div>`;
}

function diamond(accent) {
  return `<div style="width:14px;height:14px;border:1.5px solid ${accent};border-top-color:transparent;border-radius:2px;transform:rotate(45deg);flex:none"></div>`;
}

function cell(label, value, skin, opts = {}) {
  const line = skin.paper ? 'rgba(41,43,49,.14)' : 'rgba(233,233,237,.14)';
  const extra = [
    opts.right ? `border-right:1px solid ${line}` : '',
    opts.bottom ? `border-bottom:1px solid ${line}` : '',
    opts.span ? 'grid-column:span 2' : '',
  ]
    .filter(Boolean)
    .join(';');
  return `<div style="padding:${opts.span ? '14px 16px' : '13px 16px'};${extra}"><div style="font:400 7px/1 ui-monospace,monospace;letter-spacing:.18em;color:${skin.muted};margin-bottom:5px">${label}</div><div style="font:500 ${opts.span ? '16px' : '13px'}/1.2 Inter,system-ui,sans-serif;color:${skin.text}">${value}</div></div>`;
}

function frontHtml(type) {
  const skin = SKINS[type];
  const copy = DEMO[type];
  const line = skin.paper ? 'rgba(41,43,49,.14)' : 'rgba(233,233,237,.14)';
  const overlay = skin.paper
    ? 'linear-gradient(180deg,rgba(243,245,254,.08),rgba(243,245,254,.9))'
    : 'linear-gradient(180deg,rgba(22,24,38,.1),rgba(22,24,38,.92))';
  const logoBg = skin.paper ? 'rgba(41,43,49,.08)' : 'rgba(233,233,237,.09)';
  const logoBd = skin.paper ? 'rgba(41,43,49,.22)' : 'rgba(233,233,237,.24)';
  const qrFg = '#292b31';
  const extra = copy.extra
    ? `<div style="font:400 7.5px/1.3 ui-monospace,monospace;letter-spacing:.08em;color:${skin.accent};margin-bottom:8px">${up(copy.extra)}</div>`
    : '';

  return `<div class="zip-front" style="position:absolute;inset:0;background:linear-gradient(180deg,${skin.bg},${skin.bgAlt} 34%,${skin.bgAlt});color:${skin.text};display:flex;flex-direction:column">
    ${chrome()}
    <div style="position:relative;height:${COVER_H}px;flex:none;background:${skin.coverPattern}">
      <div style="position:absolute;inset:0;background:${overlay}"></div>
      <div style="position:absolute;top:96px;left:0;right:0;text-align:center;font:600 8px/1 ui-monospace,monospace;letter-spacing:.14em;color:${skin.muted}">[ ZONE IMAGE ÉTABLISSEMENT ]</div>
      <div style="position:absolute;top:26px;left:0;right:0;display:flex;justify-content:center">
        <div style="width:74px;height:11px;border-radius:99px;background:${HOLE};box-shadow:inset 0 1px 2px rgba(0,0,0,.9),0 1px 0 rgba(233,233,237,.14)"></div>
      </div>
      <div style="position:absolute;bottom:20px;left:26px;right:26px;display:flex;align-items:flex-end;justify-content:space-between;gap:14px">
        <div style="min-width:0">
          ${extra}
          <div style="font:400 7.5px/1 ui-monospace,monospace;letter-spacing:.18em;color:${skin.accent};margin-bottom:10px">${up(copy.eyebrow)}</div>
          <div style="font:500 24px/1.05 Inter,system-ui,sans-serif;letter-spacing:-.03em;color:${skin.text}">${up(copy.venue)}</div>
        </div>
        <div style="width:46px;height:46px;border-radius:5px;background:${logoBg};border:1px solid ${logoBd};display:grid;place-items:center;flex:none">
          <div style="font:600 6px/1 ui-monospace,monospace;color:${skin.muted}">LOGO</div>
        </div>
      </div>
    </div>
    ${tearLine(skin)}
    <div style="padding:6px 26px 0;position:relative">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;border:1px solid ${line}">
        ${cell('TITULAIRE', up(copy.holder), skin, { span: true, right: true, bottom: true })}
        ${cell('DATE', up(copy.date), skin, { right: true, bottom: true })}
        ${cell('HEURE', up(copy.time), skin, { bottom: true })}
        ${cell("TYPE D'ACCÈS", up(copy.access), skin, { right: true, bottom: true })}
        ${cell('NOMBRE', up(copy.people), skin, { bottom: true })}
        ${cell('PRIX', up(copy.price), skin, { right: true })}
        ${cell('RÉSERVATION', esc(copy.serial), skin, {})}
      </div>
    </div>
    <div style="margin-top:auto;padding:0 26px 26px;display:flex;align-items:flex-end;justify-content:space-between;gap:16px">
      <div style="position:relative;width:88px;height:88px;border-radius:4px;background:#f3f5fe;padding:7px">
        <div style="width:100%;height:100%;background:repeating-conic-gradient(#595d6c 0 25%,#e4e7f5 0 50%) 0 0/9px 9px;opacity:.45"></div>
        <div style="position:absolute;inset:0;display:grid;place-items:center;font:600 6.5px/1 ui-monospace,monospace;color:${qrFg}"><span style="background:#f3f5fe;padding:3px 4px">QR DYNAMIQUE</span></div>
      </div>
      <div style="text-align:right">
        <div style="display:flex;align-items:center;gap:8px;justify-content:flex-end;margin-bottom:9px">
          ${diamond(skin.accent)}
          <div style="font:600 10px/1 Inter,system-ui,sans-serif;letter-spacing:.32em;color:${skin.text}">INVORA</div>
        </div>
        <div style="font:400 7.5px/1 ui-monospace,monospace;letter-spacing:.24em;color:${skin.muted}">THE NEW ERA OF ACCESS</div>
      </div>
    </div>
  </div>`;
}

function backHtml(type) {
  const skin = SKINS[type];
  const copy = DEMO[type];
  const keyColor = skin.paper ? '#5d5294' : skin.accent;
  return `<div class="zip-back" style="position:absolute;inset:0;background:linear-gradient(180deg,${skin.bg},${skin.bgAlt} 40%,${skin.bgAlt});color:${skin.text};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:40px">
    ${chrome()}
    <div style="font:400 8px/1 ui-monospace,monospace;letter-spacing:.24em;color:${skin.accent}">PANNEAU DE VÉRIFICATION</div>
    <div style="position:relative;width:212px;height:212px;border-radius:4px;background:#f3f5fe;padding:14px">
      <div style="width:100%;height:100%;background:repeating-conic-gradient(#595d6c 0 25%,#e4e7f5 0 50%) 0 0/13px 13px;opacity:.42"></div>
      <div style="position:absolute;inset:0;display:grid;place-items:center;font:600 8px/1 ui-monospace,monospace;letter-spacing:.1em;color:#292b31"><span style="background:#f3f5fe;padding:5px 7px">[ QR CODE DYNAMIQUE ]</span></div>
    </div>
    <div style="text-align:center">
      <div style="font:400 7.5px/1 ui-monospace,monospace;letter-spacing:.16em;color:${skin.muted};margin-bottom:6px">ID DU TICKET</div>
      <div style="font:500 12px/1 ui-monospace,monospace;letter-spacing:.06em;color:${skin.text}">${esc(copy.serial)}</div>
      <div style="margin-top:16px;font:400 7.5px/1 ui-monospace,monospace;letter-spacing:.16em;color:${skin.muted};margin-bottom:6px">CLÉ DE CONTRÔLE</div>
      <div style="font:500 12px/1 ui-monospace,monospace;letter-spacing:.14em;color:${keyColor}">A7F3-91C2</div>
    </div>
    <div style="position:absolute;bottom:34px;font:400 7.5px/1 ui-monospace,monospace;letter-spacing:.24em;color:${skin.muted}">INVORA · THE NEW ERA OF ACCESS</div>
  </div>`;
}

function pageHtml(inner) {
  const d = bandiaClipPathD();
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
${cssVars()}
*{box-sizing:border-box}
html,body{margin:0;width:360px;height:700px;overflow:hidden;background:${HOLE};font-family:Inter,system-ui,sans-serif}
.bandia-shell{
  position:relative;width:360px;height:700px;
  clip-path:url(#bandiaClip);
  -webkit-clip-path:url(#bandiaClip);
  clip-path:path("${d}");
  -webkit-clip-path:path("${d}");
}
</style>
</head>
<body>
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <clipPath id="bandiaClip" clipPathUnits="userSpaceOnUse">
    <path d="${d}"/>
  </clipPath>
</svg>
<div class="bandia-shell">
${inner}
</div>
</body>
</html>`;
}

function edgePath() {
  const candidates = [
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    join(process.env.LOCALAPPDATA || '', 'Microsoft\\Edge\\Application\\msedge.exe'),
  ];
  return candidates.find((p) => p && existsSync(p)) ?? null;
}

mkdirSync(outDir, { recursive: true });
mkdirSync(tmpDir, { recursive: true });

const cards = [];
for (let i = 0; i < TYPES.length; i++) {
  const type = TYPES[i];
  const id = String(i + 1).padStart(2, '0');
  if (!SKINS[type] || !DEMO[type]) throw new Error(`missing skin/demo ${type}`);
  writeFileSync(join(tmpDir, `${id}-${type}-front.html`), pageHtml(frontHtml(type)));
  writeFileSync(join(tmpDir, `${id}-${type}-back.html`), pageHtml(backHtml(type)));
  cards.push({ id, type });
}

const edge = edgePath();
if (!edge) {
  console.error('Edge not found');
  process.exit(1);
}

const profile = join(tmpDir, 'profile');
mkdirSync(profile, { recursive: true });

for (const card of cards) {
  for (const side of ['front', 'back']) {
    const html = join(tmpDir, `${card.id}-${card.type}-${side}.html`);
    const png = join(outDir, `${card.id}-${card.type}-${side}.png`);
    const url = 'file:///' + html.replace(/\\/g, '/');
    execFileSync(
      edge,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        `--user-data-dir=${profile}`,
        '--allow-file-access-from-files',
        '--window-size=360,700',
        `--screenshot=${png}`,
        url,
      ],
      { stdio: 'ignore' },
    );
    if (!existsSync(png)) throw new Error(`missing shot ${png}`);
    console.log('shot', `${card.id}-${card.type}-${side}.png`);
  }
}

writeFileSync(
  join(outDir, 'manifest.json'),
  JSON.stringify(
    {
      source: 'INVORA Digital Pass v1 - bordures variees.dc.html',
      shell: 'parc_animalier',
      border: 'parc_animalier',
      notch: true,
      cards,
    },
    null,
    2,
  ),
);
console.log('done', outDir);
