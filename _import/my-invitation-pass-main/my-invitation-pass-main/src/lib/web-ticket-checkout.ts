import { getDeviceId, messageFromError, rpc, toClaimPhone } from "@/lib/invora";

const SUPABASE_URL = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined;

export type CheckoutOffer = {
  id: string;
  name: string;
  priceFcfa: number;
  remaining: number | null;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
};

export type PricingQuote = {
  clientTotalFcfa: number;
  visitorFeeFcfa: number;
  totalPerTicketFcfa: number;
  quantity: number;
};

const CHECKOUT_ERRORS: Record<string, string> = {
  missing_fields: "Informations manquantes pour finaliser l'achat.",
  invalid_phone: "Numéro de téléphone invalide.",
  checkout_rate_limited: "Trop de tentatives — réessayez dans quelques minutes.",
  venue_not_published: "Cet établissement n'est plus publié.",
  ticket_type_unavailable: "Cette offre n'est plus disponible.",
  insufficient_stock: "Stock insuffisant pour la quantité demandée.",
  auth_required: "Connexion requise.",
  forbidden: "Accès refusé à ce paiement.",
};

function friendlyCheckoutError(code: string): string {
  return CHECKOUT_ERRORS[code] ?? messageFromError(code);
}

export async function fetchCheckoutOffers(eventId: string): Promise<CheckoutOffer[]> {
  const raw = await rpc<Record<string, unknown>>("list_public_ticket_types", {
    p_event_key: eventId,
  });
  const types = Array.isArray(raw?.types) ? raw.types : [];
  return types
    .map((item) => {
      const row = item && typeof item === "object" ? (item as Record<string, unknown>) : {};
      const qty = Number(row.quantity ?? 0);
      const sold = Number(row.soldCount ?? 0);
      const remaining = Number.isFinite(qty) && qty > 0 ? Math.max(0, qty - sold) : null;
      return {
        id: String(row.id ?? ""),
        name: String(row.name ?? ""),
        priceFcfa: Number(row.priceFcfa ?? row.price_cents ?? 0),
        remaining,
        saleStartsAt: row.saleStartsAt != null ? String(row.saleStartsAt) : null,
        saleEndsAt: row.saleEndsAt != null ? String(row.saleEndsAt) : null,
      };
    })
    .filter((row) => row.id && row.name);
}

export async function fetchPricingQuote(
  eventId: string,
  priceFcfa: number,
  quantity: number,
): Promise<PricingQuote> {
  const row = await rpc<Record<string, unknown>>("calculate_vendre_pricing_quote", {
    p_price_fcfa: priceFcfa,
    p_quantity: quantity,
    p_event_id: eventId,
  });
  return {
    clientTotalFcfa: Number(row.clientTotalFcfa ?? 0),
    visitorFeeFcfa: Number(row.visitorFeeFcfa ?? 0),
    totalPerTicketFcfa: Number(row.totalPerTicketFcfa ?? priceFcfa),
    quantity: Number(row.quantity ?? quantity),
  };
}

export type WebPurchaseInitResult = {
  paymentAttemptId: string | null;
  transactionId: string;
  checkoutUrl: string | null;
  amountFcfa: number;
  free: boolean;
};

async function invokeEdge<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Configuration manquante : VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.");
  }
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    data = { error: text };
  }
  if (!res.ok || (data.error && !data.transactionId)) {
    throw new Error(friendlyCheckoutError(String(data.error ?? "checkout_failed")));
  }
  return data as T;
}

export async function initiateWebTicketPurchase(input: {
  eventId: string;
  lines: { ticketTypeId: string; seats: number }[];
  buyerName: string;
  buyerPhone: string;
  buyerEmail?: string;
}): Promise<WebPurchaseInitResult> {
  const data = await invokeEdge<Record<string, unknown>>("ticket-purchase-initiate-web", {
    eventId: input.eventId,
    lines: input.lines,
    buyerName: input.buyerName.trim(),
    buyerPhone: toClaimPhone(input.buyerPhone),
    buyerEmail: input.buyerEmail?.trim() || undefined,
    deviceId: getDeviceId(),
    returnBaseUrl: typeof window !== "undefined" ? window.location.origin : undefined,
  });
  return {
    paymentAttemptId: data.paymentAttemptId != null ? String(data.paymentAttemptId) : null,
    transactionId: String(data.transactionId ?? ""),
    checkoutUrl: data.checkoutUrl != null ? String(data.checkoutUrl) : null,
    amountFcfa: Number(data.amountFcfa ?? 0),
    free: Boolean(data.free),
  };
}

export type WebPurchaseStatus = {
  paymentAttemptId: string;
  transactionId: string;
  attemptStatus: string;
  paymentStatus: string;
  reconciled: boolean;
  primaryTicketToken: string | null;
  ticketCount: number;
};

export async function getWebTicketPurchaseStatus(input: {
  paymentAttemptId?: string;
  transactionId?: string;
}): Promise<WebPurchaseStatus> {
  const data = await invokeEdge<Record<string, unknown>>("ticket-purchase-web-status", {
    paymentAttemptId: input.paymentAttemptId,
    transactionId: input.transactionId,
    deviceId: getDeviceId(),
  });
  return {
    paymentAttemptId: String(data.paymentAttemptId ?? paymentAttemptId),
    transactionId: String(data.transactionId ?? ""),
    attemptStatus: String(data.attemptStatus ?? "pending"),
    paymentStatus: String(data.paymentStatus ?? "none"),
    reconciled: Boolean(data.reconciled),
    primaryTicketToken:
      data.primaryTicketToken != null ? String(data.primaryTicketToken) : null,
    ticketCount: Number(data.ticketCount ?? 0),
  };
}

export function formatFcfa(value: number): string {
  return `${Math.round(value).toLocaleString("fr-FR")} F`;
}

export function offerAvailability(offer: CheckoutOffer): string | null {
  const now = Date.now();
  if (offer.remaining != null && offer.remaining <= 0) return "Épuisé";
  if (offer.saleStartsAt && new Date(offer.saleStartsAt).getTime() > now) {
    return `Ouvre le ${new Date(offer.saleStartsAt).toLocaleDateString("fr-FR")}`;
  }
  if (offer.saleEndsAt && new Date(offer.saleEndsAt).getTime() < now) {
    return "Vente terminée";
  }
  return null;
}

export function clampSeats(value: number, remaining: number | null): number {
  const n = Math.max(0, Math.trunc(value));
  if (remaining == null) return Math.min(n, 20);
  return Math.min(n, remaining, 20);
}
