import { renderInvoicePdfDocument } from './invoice-pdf-render.ts';

export type InvoiceLine = {
  key: string;
  label: string;
  quantity?: number;
  amountFcfa?: number;
  covered?: number;
  alreadyPaid?: boolean;
};

export type DeliveryInvoice = {
  id: string;
  number: string;
  token: string;
  status: 'sent' | 'paid' | 'cancelled';
  eventTitle: string;
  organizerName: string;
  whatsapp?: string | null;
  lines: InvoiceLine[];
  totalFcfa: number;
  createdAt: string;
  paidAt?: string | null;
};

export const PUBLIC_SITE = (Deno.env.get('PUBLIC_SITE_URL') ?? 'https://invoravenue.com').replace(/\/$/, '');

export function payUrl(token: string): string {
  return `${PUBLIC_SITE}/payer/${token}`;
}

export function pdfUrl(token: string): string {
  const base = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');
  return `${base}/functions/v1/invoice-pdf?t=${encodeURIComponent(token)}`;
}

export function fcfa(n: number): string {
  return `${Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

/** Logo INVORA (encre) du site public ; la facture reste lisible sans lui. */
async function loadInvoiceLogo(): Promise<Uint8Array | null> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4000);
    const res = await fetch(`${PUBLIC_SITE}/brand/invora-typo-encre.png`, { signal: ctrl.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    return new Uint8Array(await res.arrayBuffer());
  } catch {
    return null;
  }
}

/** Facture PDF au design INVORA (mise en page : invoice-pdf-render.ts). */
export async function renderInvoicePdf(inv: DeliveryInvoice): Promise<Uint8Array> {
  return await renderInvoicePdfDocument(inv, {
    payLink: payUrl(inv.token),
    logoPng: await loadInvoiceLogo(),
    // Régime fiscal : à remplir dans Supabase → Edge Functions → Secrets (ex. « Non assujetti à la TVA (CGU) »).
    vatNote: Deno.env.get('INVOICE_VAT_NOTE') ?? '',
  });
}

type SendResult = { ok: boolean; error?: string; messageId?: string };

/** Envoie la facture (ou la confirmation de paiement) par modèle WhatsApp utilitaire approuvé par Meta. */
export async function sendInvoiceWhatsApp(inv: DeliveryInvoice, kind: 'invoice' | 'paid'): Promise<SendResult> {
  const token = Deno.env.get('WHATSAPP_ACCESS_TOKEN') ?? '';
  const phoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') ?? '';
  const to = (inv.whatsapp ?? '').replace(/\D/g, '');
  if (!token || !phoneId) return { ok: false, error: 'whatsapp_not_configured' };
  if (to.length < 8) return { ok: false, error: 'whatsapp_missing' };

  const template =
    kind === 'paid'
      ? Deno.env.get('WHATSAPP_TEMPLATE_INVOICE_PAID') ?? 'invora_facture_reglee'
      : Deno.env.get('WHATSAPP_TEMPLATE_INVOICE') ?? 'invora_facture';
  const lang = Deno.env.get('WHATSAPP_TEMPLATE_INVOICE_LANG') ?? 'fr';
  const filename = `Facture-${inv.number}${kind === 'paid' ? '-acquittee' : ''}.pdf`;

  const bodyParams =
    kind === 'paid'
      ? [inv.number, inv.eventTitle, fcfa(inv.totalFcfa)]
      : [inv.organizerName, inv.number, inv.eventTitle, fcfa(inv.totalFcfa)];

  const components: unknown[] = [
    { type: 'header', parameters: [{ type: 'document', document: { link: pdfUrl(inv.token), filename } }] },
    { type: 'body', parameters: bodyParams.map((t) => ({ type: 'text', text: t.slice(0, 200) })) },
  ];
  if (kind === 'invoice') {
    components.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: inv.token }] });
  }

  const res = await fetch(`https://graph.facebook.com/v25.0/${phoneId}/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'template',
      template: { name: template, language: { code: lang }, components },
    }),
  });
  const json = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
  if (!res.ok) return { ok: false, error: json.error?.message ?? `whatsapp_http_${res.status}` };
  return { ok: true, messageId: json.messages?.[0]?.id };
}
