const SUPABASE_URL = import.meta.env['VITE_SUPABASE_URL'] as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env['VITE_SUPABASE_ANON_KEY'] as string | undefined;

export const ERROR_MESSAGES: Record<string, string> = {
  already_claimed_other_device:
    "Cette carte a déjà été récupérée sur un autre téléphone.",
  phone_not_found: "Ce numéro est inconnu pour cet événement.",
  invalid_phone: "Ce numéro est inconnu pour cet événement.",
  invalid_secret: "Code secret incorrect.",
  rate_limited: "Trop de tentatives. Réessayez dans quelques minutes.",
  insufficient_credits:
    "L'organisateur n'a plus de crédits disponibles. Demandez-lui de recharger, puis réessayez.",
};

export function messageFromError(raw: unknown): string {
  const text =
    typeof raw === "string"
      ? raw
      : raw && typeof raw === "object"
        ? String(
            (raw as { message?: string; error?: string; code?: string }).message ??
              (raw as { error?: string }).error ??
              (raw as { code?: string }).code ??
              "",
          )
        : "";
  for (const key of Object.keys(ERROR_MESSAGES)) {
    if (text.includes(key)) return ERROR_MESSAGES[key]!;
  }
  return text ? text : "Une erreur est survenue. Réessayez.";
}

export async function rpc<T>(name: string, body: Record<string, unknown>): Promise<T> {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Configuration manquante : VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.");
  }
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) throw new Error(messageFromError(data));
  return data as T;
}

const DEVICE_KEY = "invora_claim_device_id";

export function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = "";
  try {
    id = window.localStorage.getItem(DEVICE_KEY) ?? "";
  } catch {
    id = "";
  }
  if (!id) {
    const cookie = document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${DEVICE_KEY}=`));
    if (cookie) id = decodeURIComponent(cookie.split("=")[1] ?? "");
  }
  if (!id) {
    id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
  }
  try {
    window.localStorage.setItem(DEVICE_KEY, id);
  } catch {
    /* storage indisponible */
  }
  document.cookie = `${DEVICE_KEY}=${encodeURIComponent(id)}; path=/; max-age=63072000; SameSite=Lax`;
  return id;
}

export function appDeepLink(slug: string): string {
  return slug.startsWith("pack.")
    ? `invora://party-seat/${slug.slice("pack.".length)}`
    : `invora://i/${slug}`;
}

export type ClaimPreview = {
  title?: string | null;
  event_title?: string | null;
  name?: string | null;
  venue?: string | null;
  location?: string | null;
  place?: string | null;
  date?: string | null;
  event_date?: string | null;
  starts_at?: string | null;
} | null;

export type ClaimResult = Record<string, unknown> | null;

export function pick(obj: Record<string, unknown> | null | undefined, keys: string[]) {
  if (!obj) return undefined;
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v.trim()) return v;
  }
  return undefined;
}

export function unwrap<T>(value: T | T[]): T | null {
  if (Array.isArray(value)) return (value[0] as T) ?? null;
  return (value as T) ?? null;
}

export function toClaimPhone(phone: string): string {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 9 && /^[73]\d{8}$/.test(digits)) digits = `221${digits}`;
  if (digits.length === 10 && /^0[73]\d{8}$/.test(digits)) digits = `221${digits.slice(1)}`;
  return digits ? `+${digits}` : "";
}

export function formatDate(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Date compacte du ZIP prestige : `15 · 09 · 2026`. */
export function formatPassDate(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    return value.replace(/\//g, " · ");
  }
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd} · ${mm} · ${d.getFullYear()}`;
}
