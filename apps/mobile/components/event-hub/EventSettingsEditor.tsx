import { InvoraIcon } from '@/components/ux/InvoraIcon';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { EventStatus } from '@invora-types/event';
import { isVendreUiEnabled } from '@/lib/invora-v1';
import { formatEventStatus, formatUniverseLabel } from '@/lib/format-event-status';
import { isoToDateTimeParts, toStartsAtIso } from '@/lib/experience-validation';
import { uploadEventCover } from '@/services/cover-upload.service';
import { rpcUpdateExperience } from '@/services/experience.service';
import type { HubEventSettings } from '@/types/hub-operations';

type Props = {
  eventId: string;
  settings: HubEventSettings;
  organizerId: string;
  onSaved?: () => void;
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  useTheme();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

function ReadOnlyRow({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

async function pickCoverImage(source: 'camera' | 'library') {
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

export function EventSettingsEditor({ eventId, settings, organizerId, onSaved }: Props) {
  useTheme();
  const [title, setTitle] = useState(settings.title);
  const [description, setDescription] = useState(settings.description ?? '');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('20:00');
  const [location, setLocation] = useState('');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(settings.coverUrl);
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const parts = isoToDateTimeParts(settings.startsAt);
    setTitle(settings.title);
    setDescription(settings.description ?? '');
    setDate(parts.date);
    setTime(parts.time);
    setLocation(settings.locationAddress ?? settings.location ?? '');
    setCoverUri(null);
    setCoverUrl(settings.coverUrl);
  }, [settings]);

  const previewUri = coverUri ?? coverUrl;
  const errors: string[] = [];
  if (title.trim().length < 2) errors.push('Nom requis (2 caractères minimum)');
  if (!date.trim()) errors.push('Date requise');
  if (!toStartsAtIso(date, time)) errors.push('Date ou heure incorrecte');
  if (!location.trim()) errors.push('Lieu requis');

  async function onPickCover(source: 'camera' | 'library') {
    const result = await pickCoverImage(source);
    if (!result || result.canceled || !result.assets[0]?.uri) return;
    setCoverUri(result.assets[0].uri);
  }

  async function onSave() {
    setTouched(true);
    if (errors.length > 0) return;

    setBusy(true);
    try {
      let nextCoverUrl = coverUrl ?? undefined;
      if (coverUri) {
        nextCoverUrl = await uploadEventCover(organizerId, coverUri);
      }

      await rpcUpdateExperience(eventId, {
        title: title.trim(),
        description: description.trim() || undefined,
        location: location.trim(),
        startsAt: toStartsAtIso(date, time),
        coverUrl: nextCoverUrl,
      });

      setCoverUri(null);
      setCoverUrl(nextCoverUrl ?? null);
      onSaved?.();
      Alert.alert('Enregistré', 'Les modifications ont été sauvegardées.');
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Enregistrement impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <HubModuleShell title="Affiche" isEmpty={false}>
        {previewUri ? (
          <Image source={{ uri: previewUri }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={styles.coverPlaceholder}>
            <InvoraIcon name="image" size={36} color={colors.mutedForeground} />
            <Text style={styles.coverPlaceholderTxt}>Aucune affiche</Text>
          </View>
        )}
        <View style={styles.coverActions}>
          <PressableClean style={styles.coverBtn} onPress={() => void onPickCover('library')}>
            <InvoraIcon name="images" size={18} color={colors.foreground} />
            <Text style={styles.coverBtnTxt}>Galerie</Text>
          </PressableClean>
          <PressableClean style={styles.coverBtn} onPress={() => void onPickCover('camera')}>
            <InvoraIcon name="camera" size={18} color={colors.foreground} />
            <Text style={styles.coverBtnTxt}>Photo</Text>
          </PressableClean>
        </View>
      </HubModuleShell>

      <HubModuleShell title="Informations" isEmpty={false}>
        <Field label="Nom">
          <TextInput style={styles.input} value={title} onChangeText={setTitle} />
        </Field>

        <Field label="Description">
          <TextInput
            style={[styles.input, styles.multiline]}
            value={description}
            onChangeText={setDescription}
            multiline
          />
        </Field>

        <View style={styles.rowInputs}>
          <View style={styles.half}>
            <Text style={styles.label}>Date (AAAA-MM-JJ)</Text>
            <TextInput style={styles.input} value={date} onChangeText={setDate} />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Heure (HH:MM)</Text>
            <TextInput style={styles.input} value={time} onChangeText={setTime} />
          </View>
        </View>

        <Field label="Lieu">
          <TextInput style={styles.input} value={location} onChangeText={setLocation} />
        </Field>

        {touched && errors.length > 0 ? (
          <Text style={styles.error}>{errors.join(' · ')}</Text>
        ) : null}

        <CtaButton
          label="Enregistrer les modifications"
          onPress={() => void onSave()}
          disabled={busy}
          style={{ marginTop: spacing.sm }}
        />
      </HubModuleShell>

      <HubModuleShell title="Référence" isEmpty={false}>
        <ReadOnlyRow label="Statut" value={formatEventStatus(settings.status as EventStatus)} />
        {isVendreUiEnabled() ? (
          <ReadOnlyRow
            label="Univers"
            value={formatUniverseLabel(settings.universe as 'inviter' | 'vendre')}
          />
        ) : null}
        <ReadOnlyRow label="Catégorie" value={settings.creativeCategory ?? '—'} />
        <ReadOnlyRow label="Style" value={settings.selectedVariant ?? '—'} />
        <ReadOnlyRow
          label="Invitation"
          value={settings.motherCardReady ? 'Provisionnée' : 'En cours'}
        />
      </HubModuleShell>
    </>
  );
}

const styles = createThemedStyles(() => ({
  cover: {
    width: '100%',
    height: 180,
    borderRadius: radius.lg,
    marginBottom: spacing.sm,
  },
  coverPlaceholder: {
    height: 180,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  coverPlaceholderTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  coverActions: { flexDirection: 'row', gap: spacing.sm },
  coverBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
  },
  coverBtnTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  field: { marginBottom: spacing.md },
  label: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    color: colors.foreground,
    fontFamily: fonts.sans,
  },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  rowInputs: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  half: { flex: 1 },
  error: {
    color: colors.danger,
    fontFamily: fonts.sans,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  rowValue: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
    maxWidth: '58%',
    textAlign: 'right',
  },
}));
