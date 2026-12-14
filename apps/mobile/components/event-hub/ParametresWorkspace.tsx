import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, StyleSheet, Text, TextInput, View } from 'react-native';
import { CollaboratorsHubPanel } from '@/components/event-hub/CollaboratorsHubPanel';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { LoadingState } from '@/components/invora/States';
import { useAuth } from '@/contexts/AuthContext';
import type { EventStatus } from '@invora-types/event';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  managementModeLabel,
  parseEventCreateMetadata,
} from '@/lib/event-create-metadata';
import { formatEventStatus } from '@/lib/format-event-status';
import { loadEventOperations } from '@/services/event-collaborators.service';
import { isoToDateTimeParts, toStartsAtIso } from '@/lib/experience-validation';
import { hapticLight } from '@/lib/haptics';
import { pickCoverImageFromDevice } from '@/lib/pick-cover-image';
import { uploadEventCover } from '@/services/cover-upload.service';
import { rpcArchiveExperience, rpcUpdateExperience } from '@/services/experience.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import type { HubEventSettings } from '@/types/hub-operations';

type Visibility = HubEventSettings['visibility'];

type Props = {
  eventId: string;
  organizerId: string | undefined;
  onRefresh: () => void;
};

const VISIBILITY_OPTIONS: { id: Visibility; label: string; hint: string }[] = [
  { id: 'private', label: 'Privé', hint: 'Accès sur invitation uniquement' },
  { id: 'public', label: 'Public', hint: 'Lien et QR ouverts — pas le catalogue Explorer' },
  { id: 'unlisted', label: 'Non listé', hint: 'Lien direct sans vitrine' },
];

export function ParametresWorkspace({ eventId, organizerId, onRefresh }: Props) {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [archiving, setArchiving] = useState(false);

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId,
  });

  const opsQuery = useQuery({
    queryKey: ['event-operations', eventId],
    queryFn: () => loadEventOperations(eventId),
    enabled: !!eventId,
  });

  const settings = settingsQuery.data;
  const createMeta = parseEventCreateMetadata(settings?.description);
  const managementMode =
    opsQuery.data?.managementMode ?? createMeta.managementMode ?? 'solo';

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('20:00');
  const [location, setLocation] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('private');
  const [coverUri, setCoverUri] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!settings) return;
    const parts = isoToDateTimeParts(settings.startsAt);
    setTitle(settings.title);
    setDate(parts.date);
    setTime(parts.time);
    setLocation(settings.locationAddress ?? settings.location ?? '');
    setVisibility(settings.visibility);
    setCoverUri(null);
    setCoverUrl(settings.coverUrl);
  }, [settings]);

  const previewUri = coverUri ?? coverUrl;
  const canSave =
    title.trim().length >= 2 &&
    Boolean(date.trim()) &&
    Boolean(toStartsAtIso(date, time)) &&
    location.trim().length > 0;

  async function onPickCover(source: 'library' | 'camera') {
    const uri = await pickCoverImageFromDevice(source);
    if (!uri) return;
    setCoverUri(uri);
  }

  async function onSave() {
    if (!organizerId || !canSave) {
      Alert.alert('Paramètres', 'Complétez le titre, la date et le lieu.');
      return;
    }
    setBusy(true);
    try {
      let nextCoverUrl = coverUrl ?? undefined;
      if (coverUri) {
        nextCoverUrl = await uploadEventCover(organizerId, coverUri);
      }
      await rpcUpdateExperience(eventId, {
        title: title.trim(),
        location: location.trim(),
        startsAt: toStartsAtIso(date, time),
        coverUrl: nextCoverUrl,
        visibility,
      });
      setCoverUri(null);
      setCoverUrl(nextCoverUrl ?? null);
      void queryClient.invalidateQueries({ queryKey: ['hub-settings', eventId] });
      void queryClient.invalidateQueries({ queryKey: ['organizer-event'] });
      onRefresh();
      Alert.alert('Enregistré', 'Votre invitation a été mise à jour.');
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : 'Enregistrement impossible');
    } finally {
      setBusy(false);
    }
  }

  function onArchive() {
    Alert.alert(
      'Archiver l\'événement',
      'L\'événement ne sera plus modifiable. Cette action est définitive.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Archiver',
          style: 'destructive',
          onPress: () => {
            setArchiving(true);
            void rpcArchiveExperience(eventId)
              .then(() => {
                onRefresh();
                router.replace('/(tabs)/evenements' as never);
              })
              .catch((e) =>
                Alert.alert('Erreur', e instanceof Error ? e.message : 'Archivage impossible'),
              )
              .finally(() => setArchiving(false));
          },
        },
      ],
    );
  }

  if (settingsQuery.isLoading && !settings) {
    return <LoadingState />;
  }

  if (!settings) {
    return <Text style={styles.empty}>Paramètres indisponibles.</Text>;
  }

  const isArchived = settings.status === 'archived';

  return (
    <View style={styles.wrap}>
      <Text style={styles.hint}>
        Modifiez l’essentiel — photo, titre, date, lieu et visibilité.
      </Text>

      <View style={styles.card}>
        <SectionHeader eyebrow="Événement" title="Photo de couverture" />
        {previewUri ? (
          <Image source={{ uri: previewUri }} style={styles.cover} resizeMode="cover" />
        ) : (
          <View style={styles.coverEmpty}>
            <InvoraIcon name="image" size={28} color={colors.mutedForeground} />
          </View>
        )}
        <View style={styles.coverActions}>
          <PressableClean style={styles.coverBtn} onPress={() => void onPickCover('library')}>
            <Text style={styles.coverBtnTxt}>Galerie</Text>
          </PressableClean>
          <PressableClean style={styles.coverBtn} onPress={() => void onPickCover('camera')}>
            <Text style={styles.coverBtnTxt}>Photo</Text>
          </PressableClean>
        </View>
      </View>

      <View style={styles.card}>
        <SectionHeader eyebrow="Événement" title="Informations" />
        <Field label="Titre">
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
            placeholder="Nom de l'événement"
            placeholderTextColor={colors.mutedForeground}
            editable={!isArchived}
          />
        </Field>
        <View style={styles.row}>
          <Field label="Date" half>
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="AAAA-MM-JJ"
              placeholderTextColor={colors.mutedForeground}
              editable={!isArchived}
            />
          </Field>
          <Field label="Heure" half>
            <TextInput
              style={styles.input}
              value={time}
              onChangeText={setTime}
              placeholder="20:00"
              placeholderTextColor={colors.mutedForeground}
              editable={!isArchived}
            />
          </Field>
        </View>
        <Field label="Lieu">
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="Adresse ou nom du lieu"
            placeholderTextColor={colors.mutedForeground}
            editable={!isArchived}
          />
        </Field>
      </View>

      <View style={styles.card}>
        <SectionHeader eyebrow="Paramètres" title="Visibilité" />
        <View style={styles.visRow}>
          {VISIBILITY_OPTIONS.map((opt) => {
            const active = visibility === opt.id;
            return (
              <PressableClean
                key={opt.id}
                style={[styles.visChip, active && styles.visChipActive]}
                onPress={() => {
                  if (isArchived) return;
                  hapticLight();
                  setVisibility(opt.id);
                }}
                pressedOpacity={0.9}
              >
                <Text style={[styles.visLabel, active && styles.visLabelActive]}>{opt.label}</Text>
              </PressableClean>
            );
          })}
        </View>
        <Text style={styles.visHint}>
          {VISIBILITY_OPTIONS.find((o) => o.id === visibility)?.hint}
        </Text>
      </View>

      {!isArchived ? (
        <CtaButton
          label={busy ? 'Enregistrement…' : 'Enregistrer les modifications'}
          onPress={() => void onSave()}
          disabled={busy || !canSave}
        />
      ) : null}

      <View style={styles.meta}>
        <MetaLine label="Statut" value={formatEventStatus(settings.status as EventStatus)} />
        <MetaLine label="Catégorie" value={createMeta.categoryLabel ?? settings.creativeCategory ?? '—'} />
        <MetaLine label="Gestion" value={managementModeLabel(managementMode)} />
        {createMeta.organizer ? (
          <MetaLine label="Organisateur" value={createMeta.organizer} />
        ) : null}
        {createMeta.celebrantName1 ? (
          <MetaLine
            label="Identité"
            value={[createMeta.celebrantName1, createMeta.celebrantName2].filter(Boolean).join(' · ')}
          />
        ) : null}
        <MetaLine label="Capacité" value={settings.capacity ? String(settings.capacity) : '—'} />
      </View>

      {!isArchived ? (
        <View style={styles.card}>
          <SectionHeader
            eyebrow="Organisation"
            title="Co-organisateurs"
            description="Back-office — l’équipe terrain Sécurité se gère dans Jour J."
          />
          {opsQuery.isLoading ? (
            <LoadingState />
          ) : (
            <CollaboratorsHubPanel
              eventId={eventId}
              collaborators={opsQuery.data?.collaborators ?? []}
              organizerName={
                (user?.user_metadata?.full_name as string | undefined)?.trim() || 'Organisateur'
              }
              onRefresh={() => {
                onRefresh();
                void opsQuery.refetch();
                void queryClient.invalidateQueries({ queryKey: ['event-operations', eventId] });
              }}
              accent={colors.gold}
            />
          )}
        </View>
      ) : null}

      {!isArchived ? (
        <PressableClean style={styles.archiveBtn} onPress={onArchive} pressedOpacity={0.85}>
          <Text style={styles.archiveTxt}>
            {archiving ? 'Archivage…' : 'Archiver l\'événement'}
          </Text>
        </PressableClean>
      ) : null}
    </View>
  );
}

function Field({
  label,
  children,
  half,
}: {
  label: string;
  children: React.ReactNode;
  half?: boolean;
}) {
  useTheme();
  return (
    <View style={[styles.field, half && styles.fieldHalf]}>
      <InvoraFieldLabel>{label}</InvoraFieldLabel>
      {children}
    </View>
  );
}

function MetaLine({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.md },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    lineHeight: 20,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cover: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
  },
  coverEmpty: {
    height: 140,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  coverActions: { flexDirection: 'row', gap: spacing.xs },
  coverBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.background,
  },
  coverBtnTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  field: { gap: 4 },
  fieldHalf: { flex: 1 },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  row: { flexDirection: 'row', gap: spacing.xs },
  visRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  visChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  visChipActive: {
    borderColor: colors.foreground,
    backgroundColor: colors.foreground,
  },
  visLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  visLabelActive: { color: colors.primaryForeground },
  visHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 17,
  },
  meta: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    paddingHorizontal: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  metaLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.mutedForeground },
  metaValue: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.foreground,
    maxWidth: '55%',
    textAlign: 'right',
  },
  archiveBtn: { alignItems: 'center', paddingVertical: spacing.md },
  archiveTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.danger },
}));
