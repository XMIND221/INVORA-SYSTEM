import { useState } from 'react';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import { uploadEventCover } from '@/services/cover-upload.service';
import { createProfessionalVenue } from '@/services/professional-venue.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

async function pickCoverPhoto(source: 'camera' | 'library') {
  if (source === 'camera') {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Caméra', 'Autorisez la caméra pour photographier votre établissement.');
      return null;
    }
    return ImagePicker.launchCameraAsync({ quality: 0.85 });
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Galerie', "Autorisez l'accès à vos photos pour ajouter une couverture.");
    return null;
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });
}

export function VenueCreateForm() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function addCover(source: 'camera' | 'library') {
    const result = await pickCoverPhoto(source);
    if (!result || result.canceled || !result.assets?.[0]) return;
    setCoverUri(result.assets[0].uri);
  }

  const canSubmit = title.trim().length > 1;

  async function handleSubmit() {
    if (!user || !canSubmit) return;
    setError(null);
    setSubmitting(true);
    try {
      let coverUrl: string | undefined;
      if (coverUri) {
        coverUrl = await uploadEventCover(user.id, coverUri);
      }

      await createProfessionalVenue({
        title: title.trim(),
        description: description.trim() || undefined,
        locationAddress: address.trim() || undefined,
        coverUrl,
      });

      feedback.success('Établissement créé — complétez votre profil pour le publier.');
      router.replace('/(tabs)/compte/professionnel/etablissement' as never);
    } catch (e) {
      setError(e instanceof Error ? e.message : "L'établissement n'a pas pu être créé.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
      <SectionHeader
        eyebrow="Établissement"
        title="Créer mon lieu"
        titleVariant="braise"
        monoEyebrow
        description="Ces informations resteront en brouillon, invisibles des visiteurs, jusqu'à ce que vous publiiez votre établissement."
      />

      <SurfaceCard elevated style={styles.section}>
        <View style={styles.rowInputs}>
          <PressableClean style={styles.coverBtn} onPress={() => void addCover('camera')} pressedOpacity={0.85}>
            <InvoraIcon name="scan" size={16} color={colors.textPrimary} />
            <Text style={styles.coverBtnTxt}>Photographier</Text>
          </PressableClean>
          <PressableClean style={styles.coverBtn} onPress={() => void addCover('library')} pressedOpacity={0.85}>
            <InvoraIcon name="download" size={16} color={colors.textPrimary} />
            <Text style={styles.coverBtnTxt}>Depuis la galerie</Text>
          </PressableClean>
        </View>
        {coverUri ? <Image source={{ uri: coverUri }} style={styles.coverPreview} /> : null}

        <TextField
          label="Nom de l'établissement"
          value={title}
          onChangeText={setTitle}
          placeholder="Ex. Musée des Civilisations Noires"
        />
        <TextField
          label="Description"
          value={description}
          onChangeText={setDescription}
          multiline
          style={styles.multiline}
          placeholder="Présentez votre établissement aux visiteurs"
        />
        <TextField
          label="Adresse"
          value={address}
          onChangeText={setAddress}
          placeholder="Rue, ville"
        />
      </SurfaceCard>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <CtaButton
        label={submitting ? 'Création…' : 'Créer mon établissement'}
        onPress={() => void handleSubmit()}
        disabled={!canSubmit || submitting}
        loading={submitting}
        style={styles.grow}
      />
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.lg,
  },
  section: { gap: spacing.md },
  rowInputs: { flexDirection: 'row', gap: spacing.sm },
  coverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radius.packageMd,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
  },
  coverBtnTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  coverPreview: {
    width: '100%',
    height: 160,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  error: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.error,
  },
  grow: { marginTop: spacing.sm },
}));
