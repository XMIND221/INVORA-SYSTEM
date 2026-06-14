import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Alert, Image, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { LiveSupportRender } from '@/components/create/LiveSupportRender';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { variantsForCategory } from '@/lib/creative-variants';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { createStepRoute } from '@/lib/create-steps';
import { colors, fonts, radius, spacing } from '@/constants/theme';

async function pickImage(source: 'camera' | 'library') {
  if (source === 'camera') {
    const cam = await ImagePicker.requestCameraPermissionsAsync();
    if (!cam.granted) {
      Alert.alert('Caméra', 'Autorisez la caméra pour prendre une photo.');
      return null;
    }
    return ImagePicker.launchCameraAsync({ quality: 0.85 });
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', 'Autorisez l\'accès à vos photos.');
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

export default function CreatePhotoScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const previewVariant = draft.selectedVariant ?? (draft.categorySlug
    ? variantsForCategory(draft.categorySlug as CreativeCategorySlug, draft.universe)[0]
    : null);

  async function setCover(source: 'camera' | 'library') {
    const result = await pickImage(source);
    if (!result || result.canceled || !result.assets[0]?.uri) return;
    updateDraft({ coverUri: result.assets[0].uri, coverUrl: null, photoSkipped: false });
  }

  return (
    <Screen scroll>
      <CreateStepHeader
        stepKey="photo"
        title="Donnez une identité visuelle"
        subtitle="Une photo suffit — INVORA génère affiche, invitation, billet, badge et pass automatiquement."
      />

      {draft.coverUri ? (
        <FadeInView>
          <Image source={{ uri: draft.coverUri }} style={styles.hero} />
          {previewVariant ? (
            <View style={styles.miniPreview}>
              <LiveSupportRender
                kind="affiche"
                variant={previewVariant}
                categorySlug={draft.categorySlug as CreativeCategorySlug | undefined}
                subStyleId={draft.selectedSubStyleId || undefined}
                title={draft.title || draft.categoryLabel || 'Votre expérience'}
                coverUri={draft.coverUri}
                compact
              />
            </View>
          ) : null}
        </FadeInView>
      ) : (
        <FadeInView>
          <View style={styles.placeholder}>
            <Ionicons name="image-outline" size={40} color={colors.mutedForeground} />
            <Text style={styles.placeholderTxt}>Votre photo deviendra tous vos supports</Text>
          </View>
        </FadeInView>
      )}

      <View style={styles.options}>
        <PressableClean style={styles.option} onPress={() => void setCover('camera')}>
          <Ionicons name="camera-outline" size={22} color={colors.foreground} />
          <Text style={styles.optionLabel}>Prendre photo</Text>
        </PressableClean>
        <PressableClean style={styles.option} onPress={() => void setCover('library')}>
          <Ionicons name="images-outline" size={22} color={colors.foreground} />
          <Text style={styles.optionLabel}>Galerie</Text>
        </PressableClean>
        <PressableClean style={styles.option} onPress={() => void setCover('library')}>
          <Ionicons name="document-outline" size={22} color={colors.foreground} />
          <Text style={styles.optionLabel}>Importer affiche</Text>
        </PressableClean>
        <PressableClean
          style={styles.option}
          onPress={() => updateDraft({ photoSkipped: true, coverUri: null, coverUrl: null })}
        >
          <Ionicons name="sparkles-outline" size={22} color={colors.foreground} />
          <Text style={styles.optionLabel}>Sans photo</Text>
        </PressableClean>
      </View>

      <CtaButton
        label="Continuer"
        onPress={() => router.push(createStepRoute('info'))}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { width: '100%', height: 200, borderRadius: radius.lg, marginBottom: spacing.sm },
  miniPreview: { marginBottom: spacing.md },
  placeholder: {
    height: 180,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  placeholderTxt: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  optionLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
});
