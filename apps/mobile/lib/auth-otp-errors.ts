import { formatNetworkError } from '@/lib/format-network-error';

/** Une adresse, une clé ou un jeton ne doit jamais s’afficher sur l’écran de connexion. */
function looksTechnical(message: string): boolean {
  return /supabase\.co|localhost:\d+|127\.0\.0\.1|eyJ[a-zA-Z0-9_-]{12,}|https?:\/\//i.test(message);
}

/** Messages utilisateur pour les erreurs Supabase Auth OTP (SMS / email). */
export function mapOtpAuthError(message: string): string {
  const networked = formatNetworkError(message);
  if (networked !== message) return networked;

  const m = message.toLowerCase();

  if (
    m.includes('unsupported phone provider')
    || m.includes('phone provider')
    || m.includes('sms provider')
    || m.includes('sms sending')
    || m.includes('error sending sms')
  ) {
    return 'Le code n’a pas pu partir sur WhatsApp. Réessayez dans un moment, ou utilisez Google ou un email.';
  }
  if (m.includes('invalid phone') || m.includes('malformed') || m.includes('not a valid phone')) {
    return 'Numéro invalide. Exemple : 77 123 45 67.';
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
    return 'Code incorrect. Vérifiez le code reçu et réessayez.';
  }
  if (
    (m.includes('hook') && (m.includes('failed') || m.includes('status code')))
    || m.includes('unexpected status code')
  ) {
    return 'Le code n’a pas pu partir sur WhatsApp. Le modèle de code n’est pas encore prêt. Réessayez dans un moment.';
  }
  if (m.includes('database error saving new user') || m.includes('error saving new user')) {
    return 'Le compte n’a pas pu être créé. Réessayez dans un moment.';
  }
  if (looksTechnical(message)) {
    return 'Connexion impossible pour le moment. Réessayez.';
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
    return 'Email pas encore confirmé. Saisissez le code reçu par email.';
  }
  if (m.includes('user already registered') || m.includes('already been registered')) {
    return 'Connexion impossible pour le moment. Si vous avez déjà un compte, connectez-vous. Sinon réessayez.';
  }
  if (m.includes('invalid login credentials') || m.includes('invalid_credentials')) {
    return 'Email ou mot de passe incorrect. Si vous vous êtes inscrit avec Google ou Apple, utilisez le bouton correspondant, ou « Recevoir un code par email ».';
  }
  if (m.includes('weak_password') || m.includes('password should contain') || m.includes('password is known')) {
    return 'Mot de passe trop faible : 8 caractères minimum, avec des lettres et des chiffres.';
  }
  if (m.includes('password') && (m.includes('least') || m.includes('short'))) {
    return 'Mot de passe trop court (8 caractères minimum).';
  }
  if (m.includes('unable to validate email') || m.includes('invalid email')) {
    return 'Adresse email invalide.';
  }
  if (looksTechnical(message)) {
    return 'Connexion impossible pour le moment. Réessayez.';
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
