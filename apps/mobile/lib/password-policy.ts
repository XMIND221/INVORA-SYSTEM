/**
 * Règle de mot de passe INVORA — identique au réglage Supabase
 * (8 caractères minimum, au moins une lettre et un chiffre).
 */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_RULE_TEXT = '8 caractères minimum, avec des lettres et des chiffres.';

/** Renvoie un message en français si le mot de passe ne respecte pas la règle, sinon null. */
export function passwordProblem(pwd: string): string | null {
  if (pwd.length < PASSWORD_MIN_LENGTH) {
    return `Choisissez un mot de passe d’au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  if (!/[A-Za-zÀ-ÿ]/.test(pwd) || !/\d/.test(pwd)) {
    return 'Le mot de passe doit contenir des lettres et des chiffres.';
  }
  return null;
}
