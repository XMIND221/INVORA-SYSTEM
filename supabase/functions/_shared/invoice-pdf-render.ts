// Mise en page de la facture INVORA (PDF A4). Fonction pure : pas d'accès réseau ni d'environnement,
// pour pouvoir générer un aperçu hors Supabase. Charte : fond blanc, encre, améthyste ; l'or reste sur le logo.
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage, type RGB } from 'https://esm.sh/pdf-lib@1.17.1';
import qrcode from 'https://esm.sh/qrcode-generator@1.4.4';

export type RenderLine = {
  key: string;
  label: string;
  quantity?: number;
  amountFcfa?: number;
  covered?: number;
  alreadyPaid?: boolean;
};

export type RenderInvoice = {
  number: string;
  status: 'sent' | 'paid' | 'cancelled';
  eventTitle: string;
  organizerName: string;
  whatsapp?: string | null;
  lines: RenderLine[];
  totalFcfa: number;
  createdAt: string;
  paidAt?: string | null;
};

export type RenderOptions = {
  /** Lien de paiement (invoravenue.com/payer/<jeton>). */
  payLink: string;
  /** Logo INVORA (PNG, encre sur transparent). Facultatif. */
  logoPng?: Uint8Array | null;
  /** Mention TVA (réglage Supabase INVOICE_VAT_NOTE). Vide = aucune mention. */
  vatNote?: string | null;
};

/**
 * Identité du vendeur sur la facture. Pas de nom de personne ni de téléphone :
 * la marque, la forme juridique, NINEA, RCCM et l'email professionnel (en pied de page).
 */
export const INVOICE_ISSUER = {
  brand: 'INVORA',
  legalForm: 'Entreprise individuelle',
  ninea: '011136357',
  rccm: 'SN DKR 2024 A 13065',
  email: 'bonjour@invoravenue.com',
  site: 'invoravenue.com',
};

/**
 * Régime de TVA à confirmer avec le comptable : tant qu'il est vide, la facture n'affiche
 * aucune mention de TVA (rien d'inventé). Exemples : « TVA non applicable » ou un taux.
 */
export const INVOICE_VAT_NOTE = '';

const C = {
  ink: rgb(0.082, 0.09, 0.11),
  body: rgb(0.2, 0.21, 0.25),
  muted: rgb(0.43, 0.45, 0.5),
  faint: rgb(0.62, 0.63, 0.67),
  line: rgb(0.9, 0.89, 0.93),
  paper: rgb(0.975, 0.97, 0.985),
  amethyst: rgb(0.42, 0.345, 0.57),
  amethystSoft: rgb(0.93, 0.91, 0.965),
  green: rgb(0.12, 0.54, 0.3),
  greenSoft: rgb(0.9, 0.965, 0.92),
  white: rgb(1, 1, 1),
};

const W = 595;
const H = 842;
const M = 48;

export function fcfaText(n: number): string {
  return `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

/** Les polices standard PDF ne connaissent que le Latin-1. */
export function latin1(text: string): string {
  return String(text ?? '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[  ]/g, ' ')
    .replace(/·/g, '·')
    .replace(/[^\x20-\xFF]/g, '');
}

function frDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Dakar' });
}

function n(v: number): string {
  return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Prix unitaire = montant / quantité (au centime près si le tarif est dégressif). */
function unitPrice(amount: number | undefined, qty: number | undefined): string {
  if (!amount || !qty) return '-';
  const u = amount / qty;
  if (Number.isInteger(u)) return fcfaText(u);
  return `${u.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

function lineDetail(l: RenderLine): { title: string; sub: string; qty: string; unit: string; amount: string; muted: boolean } {
  const q = l.quantity ?? 0;
  switch (l.key) {
    case 'credits':
      return {
        title: 'Crédits INVORA',
        sub:
          (l.covered ?? 0) > 0
            ? `1 crédit = 1 invitation ou 1 agent  ·  ${n(l.covered ?? 0)} couverts par votre solde`
            : '1 crédit = 1 invitation ou 1 agent scanner',
        qty: n(q),
        unit: unitPrice(l.amountFcfa, q),
        amount: fcfaText(l.amountFcfa ?? 0),
        muted: false,
      };
    case 'messages':
      return {
        title: 'Messages WhatsApp',
        sub: `Pack de ${n(q)} messages  ·  1 message = 1 invité prévenu`,
        qty: n(q),
        unit: unitPrice(l.amountFcfa, q),
        amount: fcfaText(l.amountFcfa ?? 0),
        muted: false,
      };
    case 'seating':
      return {
        title: 'Plan de salle interactif',
        sub: 'Vos invités choisissent leur place depuis leur invitation',
        qty: '1',
        unit: l.alreadyPaid ? '-' : unitPrice(l.amountFcfa, 1),
        amount: l.alreadyPaid ? 'Déjà réglé' : fcfaText(l.amountFcfa ?? 0),
        muted: Boolean(l.alreadyPaid),
      };
    case 'invitations':
      return { title: 'Invitations', sub: 'Couvertes par les crédits ci-dessous', qty: n(q), unit: '-', amount: 'Inclus', muted: true };
    case 'scanner':
      return { title: 'Agents scanner', sub: 'Couverts par les crédits ci-dessous', qty: n(q), unit: '-', amount: 'Inclus', muted: true };
    default:
      return {
        title: l.label,
        sub: '',
        qty: n(q),
        unit: unitPrice(l.amountFcfa, q),
        amount: l.amountFcfa ? fcfaText(l.amountFcfa) : 'Inclus',
        muted: !l.amountFcfa,
      };
  }
}

export async function renderInvoicePdfDocument(inv: RenderInvoice, opts: RenderOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`Facture ${inv.number}`);
  doc.setAuthor('INVORA');
  doc.setCreator('INVORA');
  const page: PDFPage = doc.addPage([W, H]);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const paid = inv.status === 'paid';
  const vatNote = (opts.vatNote ?? INVOICE_VAT_NOTE).trim();
  const cancelled = inv.status === 'cancelled';

  const width = (s: string, size: number, f: PDFFont) => f.widthOfTextAtSize(latin1(s), size);
  const draw = (s: string, x: number, y: number, size: number, f: PDFFont, color: RGB) =>
    page.drawText(latin1(s), { x, y, size, font: f, color });
  const drawRight = (s: string, xRight: number, y: number, size: number, f: PDFFont, color: RGB) =>
    draw(s, xRight - width(s, size, f), y, size, f, color);
  const fit = (s: string, max: number, size: number, f: PDFFont) => {
    let t = latin1(s);
    if (f.widthOfTextAtSize(t, size) <= max) return t;
    while (t.length > 1 && f.widthOfTextAtSize(`${t}...`, size) > max) t = t.slice(0, -1);
    return `${t.trimEnd()}...`;
  };
  const label = (s: string, x: number, y: number, color: RGB = C.muted) => {
    let cx = x;
    for (const ch of latin1(s.toUpperCase())) {
      draw(ch, cx, y, 7.5, bold, color);
      cx += bold.widthOfTextAtSize(ch, 7.5) + 0.9;
    }
  };

  // ── Bandeau haut ────────────────────────────────────────────
  page.drawRectangle({ x: 0, y: H - 6, width: W, height: 6, color: C.amethyst });

  let y = H - 78;
  if (opts.logoPng && opts.logoPng.length > 0) {
    try {
      const img = await doc.embedPng(opts.logoPng);
      const w = 128;
      const h = (img.height / img.width) * w;
      page.drawImage(img, { x: M, y: y - 2, width: w, height: h });
    } catch {
      draw('INVORA', M, y, 24, bold, C.ink);
    }
  } else {
    draw('INVORA', M, y, 24, bold, C.ink);
  }
  draw('Accès numériques pour vos événements', M, y - 18, 8.5, font, C.muted);

  drawRight('FACTURE', W - M, y + 6, 24, bold, C.ink);
  drawRight(`N° ${inv.number}`, W - M, y - 12, 10, bold, C.body);

  // Pastille de statut
  const status = cancelled ? 'ANNULÉE' : paid ? 'ACQUITTÉE' : 'À RÉGLER';
  const pillBg = paid ? C.greenSoft : cancelled ? C.paper : C.amethystSoft;
  const pillFg = paid ? C.green : cancelled ? C.muted : C.amethyst;
  const pw = width(status, 8, bold) + 22;
  page.drawRectangle({ x: W - M - pw, y: y - 36, width: pw, height: 17, color: pillBg, borderColor: pillFg, borderWidth: 0.6, opacity: 1 });
  drawRight(status, W - M - 11, y - 30.5, 8, bold, pillFg);

  // ── Bloc infos clés ─────────────────────────────────────────
  y -= 78;
  const boxH = 54;
  page.drawRectangle({ x: M, y: y - boxH + 14, width: W - 2 * M, height: boxH, color: C.paper, borderColor: C.line, borderWidth: 0.6 });
  const colW = (W - 2 * M) / 3;
  const facts: [string, string][] = [
    ['Date d’émission', frDate(inv.createdAt)],
    [paid ? 'Réglée le' : 'Événement', paid && inv.paidAt ? frDate(inv.paidAt) : inv.eventTitle],
    [paid ? 'Montant réglé' : 'Montant à régler', fcfaText(inv.totalFcfa)],
  ];
  facts.forEach(([k, v], i) => {
    const x = M + 16 + i * colW;
    label(k, x, y - 4);
    draw(fit(v, colW - 26, 11.5, bold), x, y - 22, 11.5, bold, i === 2 && !paid ? C.amethyst : C.ink);
  });

  // ── Émetteur / Client ───────────────────────────────────────
  y -= 82;
  const half = (W - 2 * M) / 2;
  label('Émise par', M, y);
  label('Facturée à', M + half + 12, y);
  y -= 17;
  draw(INVOICE_ISSUER.brand, M, y, 11.5, bold, C.ink);
  draw(fit(inv.organizerName, half - 20, 11.5, bold), M + half + 12, y, 11.5, bold, C.ink);
  // Identifiants légaux (NINEA, RCCM, email) : en pied de page uniquement. Pas d'adresse (choix du fondateur).
  const issuer = ['Services numériques pour événements', INVOICE_ISSUER.site];
  const client = [
    'Client organisateur INVORA',
    `Événement : ${inv.eventTitle}`,
  ].filter(Boolean);
  let yi = y;
  for (const s of issuer) {
    yi -= 13;
    draw(fit(s, half - 10, 8.5, font), M, yi, 8.5, font, C.body);
  }
  let yc = y;
  for (const s of client) {
    yc -= 13;
    draw(fit(s, half - 20, 8.5, font), M + half + 12, yc, 8.5, font, C.body);
  }
  y = Math.min(yi, yc) - 34;

  // ── Tableau ─────────────────────────────────────────────────
  const xQty = W - M - 205;
  const xPu = W - M - 112;
  const xAmt = W - M - 14;
  page.drawRectangle({ x: M, y: y - 8, width: W - 2 * M, height: 24, color: C.ink });
  draw('DÉSIGNATION', M + 14, y, 7.5, bold, C.white);
  drawRight('QTÉ', xQty, y, 7.5, bold, C.white);
  drawRight('PRIX UNITAIRE', xPu, y, 7.5, bold, C.white);
  drawRight('MONTANT', xAmt, y, 7.5, bold, C.white);
  y -= 30;

  const ordered = [...inv.lines].sort((a, b) => {
    const rank = (k: string) => ['invitations', 'scanner', 'credits', 'messages', 'seating'].indexOf(k);
    return (rank(a.key) < 0 ? 9 : rank(a.key)) - (rank(b.key) < 0 ? 9 : rank(b.key));
  });
  for (const l of ordered) {
    const d = lineDetail(l);
    const tColor = d.muted ? C.muted : C.ink;
    draw(d.title, M + 14, y, 10.5, bold, tColor);
    drawRight(d.qty, xQty, y, 10, font, tColor);
    drawRight(d.unit, xPu, y, 10, font, tColor);
    drawRight(d.amount, xAmt, y, 10.5, d.muted ? font : bold, tColor);
    if (d.sub) draw(fit(d.sub, xQty - M - 50, 8, font), M + 14, y - 13, 8, font, C.muted);
    y -= d.sub ? 34 : 26;
    page.drawLine({ start: { x: M, y: y + 12 }, end: { x: W - M, y: y + 12 }, thickness: 0.5, color: C.line });
  }

  // ── Total ───────────────────────────────────────────────────
  y -= 6;
  const tw = 230;
  page.drawRectangle({ x: W - M - tw, y: y - 30, width: tw, height: 44, color: paid ? C.green : C.ink });
  draw(paid ? 'TOTAL RÉGLÉ' : 'TOTAL À PAYER', W - M - tw + 16, y - 11, 8, bold, C.white);
  drawRight(fcfaText(inv.totalFcfa), W - M - 16, y - 14, 15, bold, C.white);
  drawRight(
    vatNote ? `Montant en francs CFA (XOF)  ·  ${vatNote}` : 'Montant en francs CFA (XOF)',
    W - M, y - 44, 7.5, font, C.faint,
  );
  // Conditions de règlement (à gauche du total)
  label('Conditions', M, y - 2);
  const terms = paid
    ? ['Facture réglée en ligne.', 'Prestation : services numériques INVORA.']
    : ['Paiement comptant, à réception, en ligne.', 'Prestation : services numériques INVORA.'];
  terms.forEach((t, i) => draw(t, M, y - 17 - i * 12, 8.5, font, C.body));

  // ── Règlement ───────────────────────────────────────────────
  y -= 84;
  if (cancelled) {
    draw('Cette facture a été remplacée ou annulée. Elle n’est plus à régler.', M, y, 10.5, bold, C.muted);
  } else if (paid) {
    page.drawRectangle({ x: M, y: y - 34, width: W - 2 * M, height: 50, color: C.greenSoft });
    draw('Paiement reçu, merci.', M + 16, y - 4, 11.5, bold, C.green);
    draw('Vos crédits et options sont activés : votre distribution est lancée.', M + 16, y - 21, 9, font, C.body);
  } else {
    const qrSize = 104;
    const boxTop = y + 14;
    const boxH2 = qrSize + 30;
    page.drawRectangle({ x: M, y: boxTop - boxH2, width: W - 2 * M, height: boxH2, color: C.amethystSoft });
    label('Comment régler', M + 18, y - 4, C.amethyst);
    const steps = [
      'Scannez le QR code ou ouvrez le lien ci-dessous.',
      'Payez par Wave, Orange Money ou carte bancaire.',
      'Votre distribution démarre automatiquement.',
    ];
    let ys = y - 24;
    steps.forEach((s, i) => {
      page.drawCircle({ x: M + 26, y: ys + 3.5, size: 7, color: C.amethyst });
      drawRight(String(i + 1), M + 28.6, ys + 0.6, 8, bold, C.white);
      draw(s, M + 40, ys, 9.5, font, C.body);
      ys -= 19;
    });
    draw(fit(opts.payLink, W - 2 * M - qrSize - 60, 7.5, bold), M + 18, boxTop - boxH2 + 14, 7.5, bold, C.amethyst);

    // QR du lien de paiement
    const qr = qrcode(0, 'M');
    qr.addData(opts.payLink);
    qr.make();
    const count = qr.getModuleCount();
    const qx = W - M - qrSize - 14;
    const qy = boxTop - boxH2 + 13;
    page.drawRectangle({ x: qx - 6, y: qy - 6, width: qrSize + 12, height: qrSize + 12, color: C.white });
    const cell = qrSize / count;
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (qr.isDark(r, c)) {
          page.drawRectangle({ x: qx + c * cell, y: qy + qrSize - (r + 1) * cell, width: cell + 0.05, height: cell + 0.05, color: C.ink });
        }
      }
    }
  }

  // ── Pied de page ────────────────────────────────────────────
  page.drawLine({ start: { x: M, y: 70 }, end: { x: W - M, y: 70 }, thickness: 0.5, color: C.line });
  draw(`${INVOICE_ISSUER.brand}  ·  ${INVOICE_ISSUER.site}  ·  ${INVOICE_ISSUER.email}`, M, 54, 7.5, font, C.muted);
  drawRight('Facture générée automatiquement  ·  Page 1/1', W - M, 54, 7.5, font, C.faint);
  draw(
    `${INVOICE_ISSUER.legalForm}  ·  NINEA ${INVOICE_ISSUER.ninea}  ·  RCCM ${INVOICE_ISSUER.rccm}${vatNote ? `  ·  ${vatNote}` : ''}`,
    M, 42, 7.5, font, C.faint,
  );

  return await doc.save();
}
