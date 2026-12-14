import { mapOtpAuthError } from '@/lib/auth-otp-errors';
import { getDeviceId } from '@/lib/device-id';
import { readEnvValue } from '@/lib/env';
import { isRpcMissing } from '@/lib/supabase-errors';
import { supabase } from '@/lib/supabase';

export type OtpChannel = 'email' | 'sms' | 'whatsapp' | 'apple' | 'google' | 'password';
export type AuthIdentifierKind = 'email' | 'phone';

export type SendOtpResult = {
  kind: AuthIdentifierKind;
  identifier: string;
  channel: OtpChannel;
};

const PHONE_RE = /^\+?[0-9\s().-]{8,20}$/;

/** Numéro WhatsApp en E.164. Un numéro sénégalais sans indicatif reçoit +221. */
export function normalizeWhatsAppPhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!PHONE_RE.test(trimmed)) return null;
  let digits = trimmed.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('221') && digits.length === 12) return `+${digits}`;
  if (!trimmed.startsWith('+') && digits.startsWith('0') && digits.length === 10) digits = digits.slice(1);
  if (!trimmed.startsWith('+') && !digits.startsWith('221') && digits.length === 9) return `+221${digits}`;
  if (digits.length >= 8 && digits.length <= 15) return `+${digits}`;
  return null;
}

function shouldFailClosedOnRateLimitError(): boolean {
  const env = readEnvValue('EXPO_PUBLIC_APP_ENV');
  return env === 'production' || env === 'staging';
}

export function parseAuthIdentifier(raw: string): SendOtpResult | null {
  const value = raw.trim();
  if (!value) return null;

  if (value.includes('@')) {
    return { kind: 'email', identifier: value.toLowerCase(), channel: 'email' };
  }

  const phone = normalizeWhatsAppPhone(value);
  if (phone) return { kind: 'phone', identifier: phone, channel: 'whatsapp' };

  return null;
}

export async function checkOtpRateLimit(
  identifier: string,
  channel: OtpChannel = 'email',
): Promise<boolean> {
  try {
    const deviceId = await getDeviceId();
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('check_otp_rate_limit', {
      p_identifier: identifier,
      p_channel: channel,
      p_device_id: deviceId,
    });

    if (error) {
      if (isRpcMissing(error)) return !shouldFailClosedOnRateLimitError();
      console.warn('[otp] rate limit RPC failed', error);
      return !shouldFailClosedOnRateLimitError();
    }
    return Boolean(data);
  } catch (e) {
    console.warn('[otp] rate limit check error', e);
    return !shouldFailClosedOnRateLimitError();
  }
}

export async function logOtpAttempt(input: {
  identifier: string;
  channel: OtpChannel;
  attemptKind: 'send' | 'verify' | 'fail';
  success?: boolean;
}): Promise<void> {
  try {
    const deviceId = await getDeviceId();
    await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('log_otp_attempt', {
      p_identifier: input.identifier,
      p_channel: input.channel,
      p_attempt_kind: input.attemptKind,
      p_device_id: deviceId,
      p_success: input.success ?? false,
      p_metadata: {},
    });
  } catch {
    /* journalisation best-effort */
  }
}

export async function sendOtp(
  identifier: SendOtpResult,
  /** createUser:false = connexion seule (pas de compte créé sans nom ni conditions acceptées). */
  options?: { userMetadata?: Record<string, string | boolean>; createUser?: boolean },
): Promise<{ error: string | null }> {
  const allowed = await checkOtpRateLimit(identifier.identifier, identifier.channel);
  if (!allowed) {
    return { error: 'Trop de tentatives. Réessayez dans une heure.' };
  }

  try {
    if (identifier.kind === 'email') {
      const { error } = await supabase.auth.signInWithOtp({
        email: identifier.identifier,
        options: {
          shouldCreateUser: options?.createUser ?? true,
          ...(options?.userMetadata ? { data: options.userMetadata } : {}),
        },
      });
      if (error) {
        await logOtpAttempt({
          identifier: identifier.identifier,
          channel: 'email',
          attemptKind: 'fail',
        });
        if (options?.createUser === false && /signups? not allowed|user not found/i.test(error.message)) {
          return { error: 'Aucun compte avec cet email. Passez sur « Inscription » pour en créer un.' };
        }
        return { error: mapOtpAuthError(error.message) };
      }
    } else {
      // Le type interne reste « sms » : Supabase fabrique le code, notre fonction l’envoie sur WhatsApp.
      const { error } = await supabase.auth.signInWithOtp({
        phone: identifier.identifier,
        options: {
          channel: 'sms',
          shouldCreateUser: options?.createUser ?? true,
          ...(options?.userMetadata ? { data: options.userMetadata } : {}),
        },
      });
      if (error) {
        await logOtpAttempt({
          identifier: identifier.identifier,
          channel: 'whatsapp',
          attemptKind: 'fail',
        });
        if (options?.createUser === false && /signups? not allowed|user not found/i.test(error.message)) {
          return { error: 'Aucun compte avec ce numéro. L’inscription se fait avec le numéro WhatsApp.' };
        }
        return { error: mapOtpAuthError(error.message) };
      }
    }

    await logOtpAttempt({
      identifier: identifier.identifier,
      channel: identifier.channel,
      attemptKind: 'send',
      success: true,
    });
    return { error: null };
  } catch (e) {
    const raw = e instanceof Error ? e.message : 'Envoi impossible';
    return { error: mapOtpAuthError(raw) };
  }
}

export async function verifyOtp(input: {
  kind: AuthIdentifierKind;
  identifier: string;
  token: string;
}): Promise<{ session: boolean; error: string | null }> {
  const channel: OtpChannel = input.kind === 'email' ? 'email' : 'whatsapp';
  const code = input.token.trim();

  if (!code) return { session: false, error: 'Code requis.' };

  try {
    const payload =
      input.kind === 'email'
        ? { email: input.identifier, token: code, type: 'email' as const }
        : { phone: input.identifier, token: code, type: 'sms' as const };

    const { data, error } = await supabase.auth.verifyOtp(payload);

    if (error) {
      await logOtpAttempt({
        identifier: input.identifier,
        channel,
        attemptKind: 'fail',
      });
      return { session: false, error: mapOtpAuthError(error.message) };
    }

    await logOtpAttempt({
      identifier: input.identifier,
      channel,
      attemptKind: 'verify',
      success: true,
    });

    return { session: !!data.session, error: null };
  } catch (e) {
    const raw = e instanceof Error ? e.message : 'Vérification impossible';
    return { session: false, error: mapOtpAuthError(raw) };
  }
}

export async function logAuthSession(input: {
  userId: string;
  channel: OtpChannel;
  isNewUser?: boolean;
}): Promise<void> {
  const deviceId = await getDeviceId();
  await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('log_auth_session', {
    p_user_id: input.userId,
    p_device_id: deviceId,
    p_channel: input.channel,
    p_is_new_user: input.isNewUser ?? false,
    p_metadata: {},
  });
}
