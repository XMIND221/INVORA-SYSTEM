/**
 * Audit Signature Studio packs — détecte doublons d'archétypes par slug.
 * Usage: npx tsx apps/mobile/scripts/audit-signature-packs.ts
 */
import { EVENT_SUBCATEGORIES } from '../lib/event-subcategories';
import { buildStyleKitsFromSignaturePack } from '../lib/signature-studio/resolver';
import { SIGNATURE_MASTER_MAP } from '../lib/signature-studio/masters';
import type { CreativeCategorySlug } from '../lib/creative-categories';

const slugs = [...new Set(EVENT_SUBCATEGORIES.map((s) => s.slug))] as CreativeCategorySlug[];

for (const slug of slugs) {
  for (const universe of ['inviter', 'vendre'] as const) {
    const sub = EVENT_SUBCATEGORIES.find((s) => s.slug === slug && s.universe === universe);
    if (!sub) continue;

    const kits = buildStyleKitsFromSignaturePack(slug, universe);
    const slots = kits.map((k) => {
      const master = k.signatureMasterId ? SIGNATURE_MASTER_MAP[k.signatureMasterId] : null;
      return master?.archetypeSlot ?? '?';
    });
    const dupSlots = slots.filter((s, i) => slots.indexOf(s) !== i);
    const flag = dupSlots.length > 0 ? ' ⚠ DOUBLON' : '';
    console.log(
      `${universe.padEnd(7)} ${slug.padEnd(22)} | ${kits.length} kits | slots: ${slots.join(',')}${flag}`,
    );
  }
}
