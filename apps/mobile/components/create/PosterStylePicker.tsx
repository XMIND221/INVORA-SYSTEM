import { ScrollView, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CreateGlassInvitationPreview } from '@/components/create/CreateGlassInvitationPreview';
import { POSTER_STYLES, type PosterStyleId } from '@/components/glass/AfficheTemplates';
import { colors, fonts } from '@/constants/theme';
import type { ExperienceCreateDraft } from '@/types/experience-create';

/** Les 10 affiches proposées pour l’événement : touchez pour choisir. */
export function PosterStylePicker({
  draft,
  coverUri,
  value,
  onChange,
}: {
  draft: ExperienceCreateDraft;
  coverUri: string;
  value: PosterStyleId;
  onChange: (id: PosterStyleId) => void;
}) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground }}>Choisissez votre affiche</Text>
        <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.mutedForeground }}>
          {POSTER_STYLES.findIndex((s) => s.id === value) + 1} / {POSTER_STYLES.length}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingRight: 8 }}>
        {POSTER_STYLES.map((s) => {
          const on = s.id === value;
          return (
            <PressableClean
              key={s.id}
              onPress={() => onChange(s.id)}
              pressedOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`Affiche ${s.label}`}
              style={{ alignItems: 'center', gap: 6 }}
            >
              <View
                style={{
                  padding: 3,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: on ? colors.accent : 'transparent',
                }}
              >
                <View style={{ borderRadius: 6, overflow: 'hidden' }}>
                  <CreateGlassInvitationPreview draft={draft} coverUri={coverUri} maxHeight={168} posterStyle={s.id} />
                </View>
              </View>
              <Text
                style={{
                  fontFamily: on ? fonts.sansSemiBold : fonts.sans,
                  fontSize: 12,
                  color: on ? colors.foreground : colors.mutedForeground,
                }}
              >
                {s.label}
              </Text>
            </PressableClean>
          );
        })}
      </ScrollView>
    </View>
  );
}
