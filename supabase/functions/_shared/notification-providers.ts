export type DispatchItem = {
  queueId: string;
  channel: string;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  recipientUserId?: string | null;
  subject?: string | null;
  body: string;
  kind?: string | null;
  eventId?: string | null;
  variables?: Record<string, unknown> | null;
};

export type SendResult =
  | { ok: true; provider: string; messageId: string }
  | { ok: false; provider: string; error: string };

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  return digits;
}

/** Termii — format international sans + (ex. 221771234567, 23490126727). */
function termiiPhone(phone: string): string {
  let digits = normalizePhone(phone);
  if (digits.startsWith('221')) return digits;
  if (digits.length === 9 && /^[67]/.test(digits)) return `221${digits}`;
  return digits;
}

/** Resend — https://resend.com/docs/api-reference/emails/send-email */
export async function sendViaResend(
  item: DispatchItem,
  apiKey: string,
  fromEmail: string,
): Promise<SendResult> {
  const to = item.recipientEmail?.trim();
  if (!to) {
    return { ok: false, provider: 'resend', error: 'missing_recipient_email' };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [to],
      subject: item.subject?.trim() || 'INVORA',
      text: item.body,
    }),
  });

  const json = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
  if (!res.ok) {
    const message = json.message ?? `resend_http_${res.status}`;
    if (res.status === 403 && /verify a domain/i.test(message)) {
      return { ok: false, provider: 'resend', error: 'resend_domain_unverified' };
    }
    return { ok: false, provider: 'resend', error: message };
  }
  return { ok: true, provider: 'resend', messageId: json.id ?? `resend-${item.queueId}` };
}

/** Termii — SMS / WhatsApp — https://developers.termii.com/messaging-api */
export async function sendViaTermii(
  item: DispatchItem,
  apiKey: string,
  options: {
    baseUrl: string;
    senderId: string;
    channel: 'dnd' | 'generic' | 'whatsapp';
  },
): Promise<SendResult> {
  const to = item.recipientPhone ? termiiPhone(item.recipientPhone) : '';
  if (!to || to.length < 10) {
    return { ok: false, provider: 'termii', error: 'missing_recipient_phone' };
  }

  const base = options.baseUrl.replace(/\/$/, '');
  const res = await fetch(`${base}/api/sms/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: apiKey,
      to,
      from: options.senderId.slice(0, 11),
      sms: item.body.slice(0, 1600),
      type: 'plain',
      channel: options.channel,
    }),
  });

  const json = (await res.json().catch(() => ({}))) as {
    code?: string;
    message?: string;
    message_id?: string;
    message_id_str?: string;
  };

  if (!res.ok || (json.code && json.code !== 'ok')) {
    return {
      ok: false,
      provider: 'termii',
      error: json.message ?? `termii_http_${res.status}`,
    };
  }

  const messageId = json.message_id_str ?? json.message_id ?? `termii-${item.queueId}`;
  return { ok: true, provider: 'termii', messageId };
}

function templateNameForKind(kind: string | null | undefined, hasInvoraLink: boolean): string | null {
  if (kind === 'invitation_sent') {
    const raw = (Deno.env.get('WHATSAPP_TEMPLATE_INVITE') ?? '').trim();
    if (raw.endsWith('_bouton')) return raw;
    return 'invora_invitation_bouton';
  }
  if (kind === 'event_reminder') return 'invora_rappel_bouton';
  if (kind === 'ticket_distributed') return 'invora_billet_bouton';
  if (hasInvoraLink) return 'invora_lien_bouton';
  return null;
}

const INVORA_LINK_HOSTS = new Set([
  'invora-claim.vercel.app',
  'invoravenue.com',
  'www.invoravenue.com',
]);

/** Lien INVORA : le domaine du bouton Meta est fixe, seul le chemin change. */
function isInvoraButtonLink(link: string): boolean {
  try {
    const url = new URL(link);
    if (url.protocol !== 'https:') return false;
    if (INVORA_LINK_HOSTS.has(url.hostname)) return true;
    return /^\/(i|r|explorer|billetterie)(\/|$)/.test(url.pathname);
  } catch {
    return false;
  }
}

function templateLang(template?: string | null): string {
  const raw = (Deno.env.get('WHATSAPP_TEMPLATE_LANG') ?? 'fr').trim() || 'fr';
  if ((template === 'invora_invitation' || template?.endsWith('_bouton')) && raw === 'en_US') return 'fr';
  return raw;
}

function varText(vars: Record<string, unknown> | null | undefined, key: string): string {
  const raw = vars?.[key];
  if (raw == null) return '';
  return String(raw).replace(/\s+/g, ' ').trim().slice(0, 1024);
}

function extractHttpsUrl(text: string): string {
  const match = text.match(/https:\/\/[^\s<>"']+/i);
  return (match?.[0] ?? '').replace(/[.,;:!?)]+$/, '');
}

function invitationTemplateParams(item: DispatchItem, withLink: boolean): string[] {
  const vars = item.variables ?? {};
  const holder = varText(vars, 'holder_name') || 'Invité';
  const eventName = varText(vars, 'event_name') || 'votre événement';
  const base = [holder || 'Invité', eventName];
  if (!withLink) return base;
  const link = varText(vars, 'secure_link') || extractHttpsUrl(item.body);
  return [...base, link || 'https://'];
}

/** Suffixe du bouton URL Meta. Le domaine reste dans le modèle, pas dans le message. */
function invitationButtonSuffix(item: DispatchItem): string {
  const vars = item.variables ?? {};
  const link = varText(vars, 'secure_link') || extractHttpsUrl(item.body);
  try {
    const url = new URL(link);
    const suffix = `${url.pathname.replace(/^\//, '')}${url.search}`.replace(/[.,;:!?)]+$/, '');
    if (suffix) return suffix.slice(0, 900);
  } catch {
    /* lien déjà relatif */
  }
  const relative = link.replace(/^https?:\/\/[^/]+\//i, '').replace(/[.,;:!?)]+$/, '');
  return (relative || 'i/demo').slice(0, 900);
}

/** WhatsApp Cloud API — template requis pour un premier contact (utility). */
export async function sendViaWhatsApp(
  item: DispatchItem,
  token: string,
  phoneNumberId: string,
): Promise<SendResult> {
  const to = item.recipientPhone ? normalizePhone(item.recipientPhone) : '';
  if (!to) {
    return { ok: false, provider: 'whatsapp', error: 'missing_recipient_phone' };
  }

  // « Prévenir les invités » : modèle utilitaire Meta à 3 variables (invité, événement, message),
  // envoyé par le même appel Graph API que les autres messages ci-dessous.
  const broadcastTemplate = (Deno.env.get('WHATSAPP_TEMPLATE_BROADCAST') ?? '').trim() || 'invora_info_evenement';
  const broadcastPayload = item.kind === 'event_broadcast'
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: broadcastTemplate,
          language: { code: templateLang(broadcastTemplate) },
          components: [
            {
              type: 'body',
              parameters: [
                (varText(item.variables, 'guest_name') || 'Invité').slice(0, 60),
                (varText(item.variables, 'event_name') || 'votre événement').slice(0, 120),
                (varText(item.variables, 'message') || item.body.replace(/\s+/g, ' ').trim()).slice(0, 600),
              ].map((text) => ({ type: 'text', text })),
            },
          ],
        },
      }
    : null;

  const link = varText(item.variables, 'secure_link') || extractHttpsUrl(item.body);
  const template = templateNameForKind(item.kind, isInvoraButtonLink(link));
  const urlButton = Boolean(template?.endsWith('_bouton'));
  const payload = broadcastPayload ?? (template
    ? {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: template,
          language: { code: templateLang(template) },
          components: [
            {
              type: 'body',
              parameters: invitationTemplateParams(item, !urlButton).map((text) => ({ type: 'text', text })),
            },
            ...(urlButton
              ? [
                  {
                    type: 'button',
                    sub_type: 'url',
                    index: '0',
                    parameters: [{ type: 'text', text: invitationButtonSuffix(item) }],
                  },
                ]
              : []),
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: item.body.slice(0, 4096) },
      });

  const res = await fetch(
    `https://graph.facebook.com/v25.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    },
  );

  const json = (await res.json().catch(() => ({}))) as {
    messages?: { id: string }[];
    error?: { message?: string };
  };
  if (!res.ok) {
    return {
      ok: false,
      provider: 'whatsapp',
      error: json.error?.message ?? `whatsapp_http_${res.status}`,
    };
  }
  const messageId = json.messages?.[0]?.id ?? `wa-${item.queueId}`;
  return { ok: true, provider: 'whatsapp', messageId };
}

/** Simulation traçable (dev / absence de clés API) */
export function sendViaSimulator(item: DispatchItem): SendResult {
  if (item.channel === 'email' && !item.recipientEmail) {
    return { ok: false, provider: 'invora_sim', error: 'missing_recipient_email' };
  }
  if ((item.channel === 'whatsapp' || item.channel === 'sms') && !item.recipientPhone) {
    return { ok: false, provider: 'invora_sim', error: 'missing_recipient_phone' };
  }
  return { ok: true, provider: 'invora_sim', messageId: `sim-${item.queueId}` };
}

function termiiConfig() {
  const apiKey = Deno.env.get('TERMII_API_KEY')?.trim();
  if (!apiKey) return null;
  const channelRaw = (Deno.env.get('TERMII_CHANNEL') ?? 'dnd').toLowerCase();
  const channel =
    channelRaw === 'generic' || channelRaw === 'whatsapp' ? channelRaw : 'dnd';
  return {
    apiKey,
    baseUrl: Deno.env.get('TERMII_BASE_URL')?.trim() || 'https://v3.api.termii.com',
    senderId: (Deno.env.get('TERMII_SENDER_ID') ?? 'INVORA').trim(),
    channel: channel as 'dnd' | 'generic' | 'whatsapp',
  };
}

/** Expo Push API — payload minimal (navigation only, pas de PII sensible). */
function pushTapRoute(kind?: string | null, eventId?: string | null): string {
  if (
    (kind === 'invitation_claimed' || kind === 'invitation_claimed_org') &&
    eventId
  ) {
    return `/(tabs)/evenements/${eventId}`;
  }
  if (
    (kind === 'access_used' || kind === 'ticket_used' || kind === 'security_incident') &&
    eventId
  ) {
    return `/(tabs)/evenements/${eventId}/jour-j`;
  }
  if (
    kind === 'payment_confirmed' ||
    kind === 'ticket_purchased' ||
    kind === 'ticket_available' ||
    kind === 'ticket_generated' ||
    kind === 'purchase_confirmed'
  ) {
    return '/(tabs)/wallet';
  }
  return '/(tabs)/compte/notifications';
}

export async function sendViaExpoPush(
  item: DispatchItem,
  tokens: string[],
): Promise<SendResult> {
  if (!tokens.length) {
    return { ok: false, provider: 'expo', error: 'no_push_tokens' };
  }

  const messages = tokens.map((to) => ({
    to,
    title: item.subject?.trim() || 'INVORA',
    body: item.body,
    sound: 'default',
    data: {
      kind: item.kind ?? null,
      eventId: item.eventId ?? null,
      queueId: item.queueId,
      route: pushTapRoute(item.kind, item.eventId),
    },
  }));

  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Accept-Encoding': 'gzip, deflate',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(messages),
  });

  const json = (await res.json().catch(() => ({}))) as {
    data?: Array<{ status?: string; id?: string; message?: string; details?: { error?: string } }>;
    errors?: unknown;
  };

  if (!res.ok) {
    return { ok: false, provider: 'expo', error: `expo_http_${res.status}` };
  }

  const rows = Array.isArray(json.data) ? json.data : [];
  const okIds = rows.filter((r) => r.status === 'ok').map((r) => r.id).filter(Boolean);
  const invalid = rows.filter(
    (r) =>
      r.status === 'error' &&
      (r.details?.error === 'DeviceNotRegistered' || r.message?.includes('not a registered')),
  );

  return {
    ok: okIds.length > 0 || (rows.length === 0 && !json.errors),
    provider: 'expo',
    messageId: okIds[0] ?? `expo-${item.queueId}`,
    ...(invalid.length
      ? { error: undefined }
      : okIds.length === 0 && rows.some((r) => r.status === 'error')
        ? {}
        : {}),
  } as SendResult;
}

export type PushTokenLookup = (userId: string) => Promise<string[]>;

export async function dispatchItem(
  item: DispatchItem,
  options?: { lookupPushTokens?: PushTokenLookup; onInvalidTokens?: (tokens: string[]) => Promise<void> },
): Promise<SendResult> {
  const resendKey = Deno.env.get('RESEND_API_KEY');
  const resendFrom = Deno.env.get('RESEND_FROM_EMAIL') ?? 'INVORA <invitations@invoravenue.com>';
  const waToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
  const waPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');
  const termii = termiiConfig();

  if (item.channel === 'push') {
    if (!item.recipientUserId || !options?.lookupPushTokens) {
      return sendViaSimulator(item);
    }
    const tokens = await options.lookupPushTokens(item.recipientUserId);
    if (!tokens.length) {
      return { ok: true, provider: 'expo_skip', messageId: `skip-${item.queueId}` };
    }
    const result = await sendViaExpoPush(item, tokens);
    return result;
  }

  if (item.channel === 'email') {
    if (!resendKey) {
      return { ok: false, provider: 'resend', error: 'resend_not_configured' };
    }
    return sendViaResend(item, resendKey, resendFrom);
  }

  if (item.channel === 'sms' && termii) {
    return sendViaTermii(item, termii.apiKey, {
      baseUrl: termii.baseUrl,
      senderId: termii.senderId,
      channel: termii.channel === 'whatsapp' ? 'dnd' : termii.channel,
    });
  }

  if (item.channel === 'whatsapp') {
    if (waToken && waPhoneId) {
      return sendViaWhatsApp(item, waToken, waPhoneId);
    }
    if (termii) {
      return sendViaTermii(item, termii.apiKey, {
        baseUrl: termii.baseUrl,
        senderId: termii.senderId,
        channel: 'whatsapp',
      });
    }
  }

  return sendViaSimulator(item);
}
