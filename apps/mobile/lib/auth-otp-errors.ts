import { formatNetworkError } from '@/lib/format-network-error';

/** Messages utilisateur pour les erreurs Supabase Auth OTP (SMS / email). */
export function mapOtpAuthError(message: string): string {
  const networked = formatNetworkError(message);
  if (networked !== message) return networked;

  const m = message.toLowerCase();

  if (m.includes('unsupported phone provider')) {
    return 'SMS indisponible pour cet opérateur. Vérifiez le numéro enregistré chez l\'organisateur ou contactez-le pour une autre solution.';
  }
  if (m.includes('phone provider') || m.includes('sms provider') || m.includes('sms sending failed')) {
    return 'Envoi SMS impossible pour ce numéro. Réessayez plus tard ou contactez l\'organisateur.';
  }
  if (m.includes('invalid phone') || m.includes('malformed') || m.includes('not a valid phone')) {
    return 'Numéro invalide — utilisez le format international (+221 77 123 45 67).';
  }
  if (m.includes('rate limit') || m.includes('too many') || m.includes('over_email_send_rate_limit')) {
    return 'Trop de tentatives. Réessayez dans quelques minutes.';
  }
  if (m.includes('signup disabled') || m.includes('signups not allowed')) {
    return 'Vérification SMS non activée. Contactez l\'organisateur.';
  }
  if (m.includes('otp_expired') || (m.includes('expired') && m.includes('otp'))) {
    return 'Code expiré. Revenez en arrière et demandez un nouveau code.';
  }
  if (m.includes('invalid') && (m.includes('otp') || m.includes('token'))) {
    return 'Code incorrect. Vérifiez le SMS reçu et réessayez.';
  }
  if (m.includes('hook') && m.includes('failed')) {
    return 'Service de vérification indisponible. Réessayez dans quelques minutes.';
  }

  return message;
}

/** Messages email / mot de passe (inscription + connexion). */
export function mapAuthPasswordError(message: string): string {
  const networked = formatNetworkError(message);
  if (networked !== message) return networked;

  const m = message.toLowerCase();

  if (m.includes('rate limit') || m.includes('too many') || m.includes('over_email_send_rate_limit')) {
    return 'Trop de tentatives. Réessayez dans quelques minutes — aucun nouveau mail ne part pour l’instant.';
  }
  if (m.includes('email not confirmed') || m.includes('email_not_confirmed')) {
    return 'Compte déjà créé. Connectez-vous avec le même mot de passe — aucun mail n’est requis.';
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'Connexion impossible pour le moment. Si vous avez déjà un compte, connectez-vous. Sinon réessayez.';
  }
  if (m.includes('invalid login credentials') || m.includes('invalid_credentials')) {
    return 'Email ou mot de passe incorrect.';
  }
  if (m.includes('password') && (m.includes('least') || m.includes('short') || m.includes('6'))) {
    return 'Mot de passe trop court (6 caractères minimum).';
  }
  if (m.includes('unable to validate email') || m.includes('invalid email')) {
    return 'Adresse email invalide.';
  }

  return message;
}

/** Supabase renvoie un user sans identities quand l’email est déjà pris (aucun mail envoyé). */
export function isExistingAccountSignup(input: {
  hasSession: boolean;
  identityCount: number;
}): boolean {
  return !input.hasSession && input.identityCount === 0;
}
