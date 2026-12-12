import { View } from 'react-native';
import { GlassPosterStage } from '@/components/glass/GlassPosterStage';
import { glassSampleEvent, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { isPosterStyleId, type PosterStyleId } from '@/components/glass/AfficheTemplates';

type Props = {
  draft: ExperienceCreateDraft;
  coverUri?: string | null;
  maxHeight?: number;
  /** Force un style (vignettes du sélecteur). */
  posterStyle?: PosterStyleId;
};

function userPhotoUri(draft: ExperienceCreateDraft, coverUri?: string | null): string | undefined {
  const custom = draft.coverUri?.trim();
  if (custom) return custom;
  return undefined;
}

/** Visuel officiel = affiche d’exemple du pack. Photo importée = données de l’événement. */
export function CreateGlassInvitationPreview({ draft, coverUri, maxHeight = 560, posterStyle }: Props) {
  const typeId = resolveGlassTypeId(draft.categorySlug, draft.categoryLabel);
  const sample = glassSampleEvent(typeId);
  const photo = userPhotoUri(draft, coverUri) || (coverUri?.trim() && !draft.photoSkipped ? coverUri.trim() : undefined);
  const titleIsDefault =
    !draft.title?.trim() || draft.title.trim().toLowerCase() === draft.categoryLabel?.trim().toLowerCase();
  const time = draft.time?.trim() || '';
  const heure = time ? (time.length >= 5 ? time.slice(0, 5) : time) : sample.heure;

  const event = photo
    ? {
        titre: titleIsDefault ? sample.titre : draft.title.trim(),
        organisateur: draft.organizer?.trim() || sample.organisateur,
        date: draft.date?.trim() || sample.date,
        heure,
        lieu: draft.location?.trim() || draft.locationAddress?.trim() || sample.lieu,
        slug: sample.slug,
        photo,
      }
    : {
        titre: sample.titre,
        organisateur: sample.organisateur,
        date: sample.date,
        heure: sample.heure,
        lieu: sample.lieu,
        slug: sample.slug,
      };

  return (
    <View style={{ alignItems: 'center' }}>
      <GlassPosterStage
        typeId={typeId}
        format="story"
        maxHeight={maxHeight}
        event={event}
        posterStyle={posterStyle ?? (isPosterStyleId(draft.posterStyle) ? draft.posterStyle : 'signature')}
      />
    </View>
  );
}
