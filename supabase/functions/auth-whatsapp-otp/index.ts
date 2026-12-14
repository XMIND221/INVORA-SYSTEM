import { Webhook } from 'https://esm.sh/standardwebhooks@1.0.0';

/**
 * Crochet « envoi du code » de Supabase Auth.
 * Supabase fabrique le code à 6 chiffres. Cette fonction le remet sur WhatsApp
 * (modèle Meta Authentification), jamais par SMS.
 */
Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'method_not_allowed' }), { status: 405 });
  }

  const rawSecret = Deno.env.get('SEND_SMS_HOOK_SECRET') ?? '';
  const payload = await req.text();
  let phone = '';
  let otp = '';

  try {
    const secret = rawSecret.replace(/^v1,whsec_/, '');
    if (!secret) throw new Error('secret_missing');
    const wh = new Webhook(secret);
    const verified = wh.verify(payload, Object.fromEntries(req.headers)) as {
      user?: { phone?: string };
      sms?: { otp?: string };
    };
    phone = String(verified.user?.phone ?? '');
    otp = String(verified.sms?.otp ?? '');
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_signature' }), { status: 401 });
  }

  const sent = await sendWhatsAppOtp(phone, otp);
  if (!sent.ok) {
    console.error('auth-whatsapp-otp', sent.error ?? 'send_failed');
    return new Response(JSON.stringify({ error: 'whatsapp_failed' }), { status: 500 });
  }
  return new Response(JSON.stringify({}), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});

async function sendWhatsAppOtp(phone: string, otp: string): Promise<{ ok: boolean; error?: string }> {
  const token = Deno.env.get('WHATSAPP_ACCESS_TOKEN') ?? '';
  const phoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID') ?? '';
  const template = (Deno.env.get('WHATSAPP_TEMPLATE_OTP') ?? 'invora_otp').trim() || 'invora_otp';
  const lang = (Deno.env.get('WHATSAPP_TEMPLATE_OTP_LANG') ?? 'fr').trim() || 'fr';
  const to = phone.replace(/\D/g, '');
  if (!token || !phoneId) return { ok: false, error: 'whatsapp_not_configured' };
  if (!/^\d{6}$/.test(otp) || to.length < 8) return { ok: false, error: 'invalid_payload' };

  const res = await fetch(`https://graph.facebook.com/v25.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'template',
      template: {
        name: template,
        language: { code: lang },
        components: [
          { type: 'body', parameters: [{ type: 'text', text: otp }] },
          {
            type: 'button',
            sub_type: 'url',
            index: '0',
            parameters: [{ type: 'text', text: otp }],
          },
        ],
      },
    }),
  });

  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
  if (!res.ok) return { ok: false, error: json.error?.message ?? `whatsapp_http_${res.status}` };
  return { ok: true };
}
