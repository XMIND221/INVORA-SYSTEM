import { useMemo, useRef } from 'react';
import { PanResponder, Pressable, Text, View } from 'react-native';
import { GlassPosterStage } from '@/components/glass/GlassPosterStage';
import { glassSampleEvent, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import { fonts } from '@/constants/theme';
import { isPosterStyleId, type PosterStyleId } from '@/components/glass/AfficheTemplates';
import type { ExperienceCreateDraft } from '@/types/experience-create';

type Props = {
  draft: ExperienceCreateDraft;
  coverUri?: string | null;
  maxHeight?: number;
  /** Permet de glisser la photo importée pour la recadrer (étape 4). */
  onPanPhoto?: (offsetX: number, offsetY: number) => void;
  /** Désactive le scroll parent pendant le glisser. */
  onPanActiveChange?: (active: boolean) => void;
  /** Force un style (vignettes du sélecteur). */
  posterStyle?: PosterStyleId;
};

function userPhotoUri(draft: ExperienceCreateDraft, coverUri?: string | null): string | undefined {
  const custom = draft.coverUri?.trim();
  if (custom) return custom;
  return undefined;
}

const clamp = (v: number) => Math.max(-1, Math.min(1, v));

/** Visuel officiel = affiche d’exemple du pack. Photo importée = données de l’événement. */
export function CreateGlassInvitationPreview({
  draft,
  coverUri,
  maxHeight = 560,
  onPanPhoto,
  onPanActiveChange,
  posterStyle,
}: Props) {
  const typeId = resolveGlassTypeId(draft.categorySlug, draft.categoryLabel);
  const sample = glassSampleEvent(typeId);
  const photo = userPhotoUri(draft, coverUri) || (coverUri?.trim() && !draft.photoSkipped ? coverUri.trim() : undefined);
  const titleIsDefault =
    !draft.title?.trim() || draft.title.trim().toLowerCase() === draft.categoryLabel?.trim().toLowerCase();
  const time = draft.time?.trim() || '';
  const heure = time ? (time.length >= 5 ? time.slice(0, 5) : time) : sample.heure;
  const offsetX = draft.coverOffsetX ?? 0;
  const offsetY = draft.coverOffsetY ?? 0;
  const startRef = useRef({ x: offsetX, y: offsetY });
  const latestRef = useRef({ x: offsetX, y: offsetY, onPanPhoto, onPanActiveChange });
  latestRef.current = { x: offsetX, y: offsetY, onPanPhoto, onPanActiveChange };

  const canPan = Boolean(onPanPhoto && photo && !draft.photoSkipped);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => canPan,
        onMoveShouldSetPanResponder: (_, g) => canPan && (Math.abs(g.dx) > 3 || Math.abs(g.dy) > 3),
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          startRef.current = { x: latestRef.current.x, y: latestRef.current.y };
          latestRef.current.onPanActiveChange?.(true);
        },
        onPanResponderMove: (_, g) => {
          const nx = clamp(startRef.current.x + g.dx / 120);
          const ny = clamp(startRef.current.y + g.dy / 120);
          latestRef.current.onPanPhoto?.(nx, ny);
        },
        onPanResponderRelease: () => {
          latestRef.current.onPanActiveChange?.(false);
        },
        onPanResponderTerminate: () => {
          latestRef.current.onPanActiveChange?.(false);
        },
      }),
    [canPan],
  );

  const event = photo
    ? {
        titre: titleIsDefault ? sample.titre : draft.title.trim(),
        organisateur: draft.organizer?.trim() || sample.organisateur,
        date: draft.date?.trim() || sample.date,
        heure,
        lieu: draft.location?.trim() || draft.locationAddress?.trim() || sample.lieu,
        slug: sample.slug,
        photo,
        photoOffsetX: offsetX,
        photoOffsetY: offsetY,
      }
    : {
        titre: sample.titre,
        organisateur: sample.organisateur,
        date: sample.date,
        heure: sample.heure,
        lieu: sample.lieu,
        slug: sample.slug,
      };

  const hasOffset = Math.abs(offsetX) > 0.02 || Math.abs(offsetY) > 0.02;

  return (
    <View style={{ alignItems: 'center' }}>
      <View {...(canPan ? panResponder.panHandlers : {})}>
        <GlassPosterStage
          typeId={typeId}
          format="story"
          maxHeight={maxHeight}
          event={event}
          posterStyle={posterStyle ?? (isPosterStyleId(draft.posterStyle) ? draft.posterStyle : 'signature')}
        />
      </View>
      {canPan ? (
        <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: '#98A1AF' }}>
            Touchez et glissez l’image pour la positionner
          </Text>
          {hasOffset ? (
            <Pressable
              onPress={() => onPanPhoto?.(0, 0)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: 'rgba(233,235,239,0.18)',
                backgroundColor: '#161B24',
              }}
            >
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 11, color: '#E9EBEF' }}>
                Recentrer
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
