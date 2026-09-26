/** Teinte d’accent d’une ligne d’offre — le fond du passe reste la catégorie du lieu. */

const KIND_HUE: Array<{ re: RegExp; hue: number }> = [
  { re: /\benfant/, hue: 42 },
  { re: /\bgroupe/, hue: 152 },
  { re: /\bfamille/, hue: 305 },
  { re: /\bvvip|\bvip/, hue: 58 },
  { re: /\badulte/, hue: 220 },
];

export function offerAccentHue(offerName?: string | null): number {
  const raw = (offerName ?? '').trim().toLowerCase();
  for (const row of KIND_HUE) {
    if (row.re.test(raw)) return row.hue;
  }
  let h = 200;
  for (let i = 0; i < raw.length; i += 1) {
    h = (h * 33 + raw.charCodeAt(i)) % 360;
  }
  return h;
}
