import { View } from 'react-native';
import { GlassPosterStage } from '@/components/glass/GlassPosterStage';
import { isPosterStyleId } from '@/components/glass/AfficheTemplates';
import { parseEventCreateMetadata } from '@/lib/event-create-metadata';
import { glassSampleEvent, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import type { PublicClaimPreview } from '@/services/public-claim.service';

/** Date et heure locales de l’événement (AAAA-MM-JJ, HH:MM). */
function localParts(iso: string | null): { date: string; heure: string } {
  if (!iso) return { date: '', heure: '' };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '', heure: '' };
  const p = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`,
    heure: iso.includes('T') ? `${p(d.getHours())}:${p(d.getMinutes())}` : '',
  };
}

/**
 * L’affiche de l’événement, telle que l’organisateur l’a choisie à l’étape 4,
 * avec les vraies informations de l’événement.
 */
export function GuestEventPoster({
  preview,
  maxHeight = 420,
  maxWidth,
}: {
  preview: PublicClaimPreview;
  maxHeight?: number;
  maxWidth?: number;
}) {
  const meta = parseEventCreateMetadata(preview.description);
  const typeId = resolveGlassTypeId(meta.categorySlug, meta.categoryLabel);
  const sample = glassSampleEvent(typeId);
  const { date, heure } = localParts(preview.startsAt);
  const photo = !meta.photoSkipped && preview.coverUrl?.trim() ? preview.coverUrl.trim() : undefined;

  return (
    <View style={{ alignItems: 'center' }} accessibilityLabel={`Affiche · ${preview.title}`}>
      <GlassPosterStage
        typeId={typeId}
        format="story"
        maxHeight={maxHeight}
        maxWidth={maxWidth}
        posterStyle={isPosterStyleId(meta.posterStyle) ? meta.posterStyle : 'signature'}
        event={{
          titre: preview.title?.trim() || sample.titre,
          organisateur: meta.organizer?.trim() || '',
          date: date || sample.date,
          heure: heure || '',
          lieu: preview.location?.trim() || '',
          slug: preview.slug || sample.slug,
          photo,
        }}
      />
    </View>
  );
}
