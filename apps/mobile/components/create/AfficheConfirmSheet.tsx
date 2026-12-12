import { Modal, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { PressableClean } from '@/components/PressableClean';
import { CreateGlassInvitationPreview } from '@/components/create/CreateGlassInvitationPreview';
import { POSTER_STYLES, type PosterStyleId } from '@/components/glass/AfficheTemplates';
import { colors, fonts, radius } from '@/constants/theme';
import type { ExperienceCreateDraft } from '@/types/experience-create';

/**
 * Rappel avant de quitter l’étape « Votre affiche » quand l’organisateur
 * n’a ni importé de photo ni choisi d’affiche : il confirme ce qu’il garde.
 */
export function AfficheConfirmSheet({
  visible,
  draft,
  coverUri,
  style,
  keepsSamplePhoto,
  keepsDefaultStyle,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  draft: ExperienceCreateDraft;
  coverUri: string;
  style: PosterStyleId;
  keepsSamplePhoto: boolean;
  keepsDefaultStyle: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const label = POSTER_STYLES.find((s) => s.id === style)?.label ?? 'Signature';
  const title =
    keepsSamplePhoto && keepsDefaultStyle
      ? 'On garde cette affiche ?'
      : keepsSamplePhoto
        ? 'On garde la photo d’exemple ?'
        : 'On garde cette affiche ?';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        onPress={onCancel}
        style={{ flex: 1, backgroundColor: 'rgba(8,9,12,0.62)', justifyContent: 'flex-end' }}
        accessibilityLabel="Fermer"
      >
        <Pressable
          onPress={() => {}}
          style={{
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            padding: 20,
            paddingBottom: 28,
            gap: 16,
            width: '100%',
            maxWidth: 520,
            alignSelf: 'center',
          }}
        >
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border }} />
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <View style={{ borderRadius: 8, overflow: 'hidden' }}>
              <CreateGlassInvitationPreview draft={draft} coverUri={coverUri} maxHeight={150} posterStyle={style} />
            </View>
            <View style={{ flex: 1, gap: 8 }}>
              <Text style={{ fontFamily: fonts.displaySemiBold, fontSize: 19, color: colors.foreground }}>{title}</Text>
              {keepsSamplePhoto ? (
                <Line
                  thumb={coverUri}
                  text="Photo d’exemple du pack"
                  hint="Vos invités verront cette photo, pas la vôtre."
                />
              ) : null}
              <Line
                text={`Affiche « ${label} »`}
                hint={keepsDefaultStyle ? '9 autres affiches sont disponibles.' : 'Le style que vous avez choisi.'}
              />
            </View>
          </View>
          <View style={{ gap: 10 }}>
            <PressableClean
              onPress={onConfirm}
              accessibilityRole="button"
              accessibilityLabel="Oui, continuer"
              style={{ height: 52, borderRadius: 14, backgroundColor: colors.foreground, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.background }}>Oui, continuer</Text>
            </PressableClean>
            <PressableClean
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Changer"
              style={{ height: 48, borderRadius: 14, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}
            >
              <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground }}>
                {keepsSamplePhoto ? 'Changer la photo ou l’affiche' : 'Voir les autres affiches'}
              </Text>
            </PressableClean>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function Line({ thumb, text, hint }: { thumb?: string; text: string; hint: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
      {thumb ? (
        <Image source={{ uri: thumb }} contentFit="cover" style={{ width: 28, height: 28, borderRadius: 6 }} />
      ) : (
        <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent, marginHorizontal: 11 }} />
      )}
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground }}>{text}</Text>
        <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground }}>{hint}</Text>
      </View>
    </View>
  );
}
