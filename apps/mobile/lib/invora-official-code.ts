/**
 * Code officiel INVORA — même famille que le code Parrainage (INV-PAR-XXXX-XXXX).
 *
 *   INV-SEC-K7M4-R9QX
 *   │   │   └────┴── 7 caractères aléatoires + 1 clé de contrôle
 *   │   └────────── famille (SEC = agent scanner d'un événement)
 *   └────────────── signature INVORA
 *
 * Alphabet sans caractères ambigus (pas de 0/O, 1/I/L) : lisible au téléphone,
 * dictable, et la clé de contrôle détecte une faute de frappe avant tout appel serveur.
 * La génération réelle se fait côté base (`invora_issue_official_code`).
 */

export const INVORA_CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

export type InvoraCodeFamily = 'SEC' | 'PAR';

/** Retire espaces, tirets, points ; met en majuscules. */
export function compactInvoraCode(raw: string | null | undefined): string {
  return (raw ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Payload de 8 caractères (7 + clé) si le code est au format officiel, sinon null. */
function officialPayload(compact: string, family: InvoraCodeFamily): string | null {
  const head = `INV${family}`;
  if (!compact.startsWith(head) || compact.length !== head.length + 8) return null;
  return compact.slice(head.length);
}

/** Clé de contrôle : somme pondérée des positions dans l'alphabet, modulo sa longueur. */
export function invoraCodeCheckChar(payload7: string): string | null {
  let sum = 0;
  for (let i = 0; i < 7; i += 1) {
    const idx = INVORA_CODE_ALPHABET.indexOf(payload7[i] ?? '');
    if (idx < 0) return null;
    sum += (i + 1) * idx;
  }
  return INVORA_CODE_ALPHABET[sum % INVORA_CODE_ALPHABET.length] ?? null;
}

/** Vrai si le code est au format officiel ET que sa clé de contrôle est juste. */
export function isValidOfficialInvoraCode(raw: string, family: InvoraCodeFamily = 'SEC'): boolean {
  const payload = officialPayload(compactInvoraCode(raw), family);
  if (!payload) return false;
  return invoraCodeCheckChar(payload.slice(0, 7)) === payload[7];
}

/** Vrai si la saisie ressemble à un code officiel (bonne longueur), juste ou non. */
export function looksLikeOfficialInvoraCode(raw: string, family: InvoraCodeFamily = 'SEC'): boolean {
  return officialPayload(compactInvoraCode(raw), family) != null;
}

/**
 * Remet une saisie libre au format d'affichage :
 * « inv sec k7m4r9qx » → « INV-SEC-K7M4-R9QX ». Les anciens codes (INV-SEC-3F9A2C) restent tels quels.
 */
export function formatInvoraCode(raw: string | null | undefined): string {
  const compact = compactInvoraCode(raw);
  for (const family of ['SEC', 'PAR'] as const) {
    const payload = officialPayload(compact, family);
    if (payload) return `INV-${family}-${payload.slice(0, 4)}-${payload.slice(4)}`;
  }
  return (raw ?? '').trim().toUpperCase();
}

/** Mise en gras WhatsApp (*texte*) — le code ressort dans le message reçu. */
export function whatsappBold(text: string): string {
  const t = text.trim();
  return t ? `*${t}*` : t;
}
