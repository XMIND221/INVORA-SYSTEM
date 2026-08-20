/** Messages utilisateur pour les erreurs Supabase Auth OTP (SMS / email). */
export function mapOtpAuthError(message: string): string {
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
