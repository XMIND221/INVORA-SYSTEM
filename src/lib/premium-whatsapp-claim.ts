/** Message WhatsApp premium — aligné mobile INVITER V1 */

function appendClaimSecretToUrl(claimUrl: string, secret: string): string {
  const url = claimUrl.trim();
  const code = secret.trim();
  if (!url || !code) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("code", code);
    return u.toString();
  } catch {
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}code=${encodeURIComponent(code)}`;
  }
}

export function buildPremiumWhatsAppClaimMessage(input: {
  claimUrl: string;
  claimSecret: string;
}): string {
  const claimUrl = input.claimUrl.trim();
  const secret = input.claimSecret.trim().toUpperCase();
  const linked = appendClaimSecretToUrl(claimUrl, secret);
  return [
    "🎟 Votre accès INVORA est disponible",
    "",
    "🔑 Code secret — appuyez longuement pour copier :",
    secret,
    "",
    "🔗 Récupérer votre carte (lien avec code) :",
    linked,
    "",
    "⚠️ Utilisez le numéro WhatsApp associé à votre invitation.",
  ].join("\n");
}
