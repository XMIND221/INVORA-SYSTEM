import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, StyleSheet, Text } from 'react-native';
import { EventSettingsEditor } from '@/components/event-hub/EventSettingsEditor';
import { HubModuleShell } from '@/components/experience-hub/HubModuleShell';
import { HubScreenLayout } from '@/components/experience-hub/HubScreenLayout';
import { CtaButton } from '@/components/ux/CtaButton';
import { getOrganizerEventById } from '@/services/events.service';
import { rpcArchiveExperience } from '@/services/experience.service';
import { fetchHubEventSettings } from '@/services/hub-operations.service';
import { useAuth } from '@/contexts/AuthContext';
import { colors, fonts, spacing } from '@/constants/theme';

export default function ExperienceParametresScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const eventId = String(id ?? '');

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const settingsQuery = useQuery({
    queryKey: ['hub-settings', eventId],
    queryFn: () => fetchHubEventSettings(eventId),
    enabled: !!eventId,
  });

  const event = eventQuery.data;
  const settings = settingsQuery.data;
  const universe = event?.universe === 'vendre' || settings?.universe === 'vendre' ? 'vendre' : 'inviter';

  const refresh = () => {
    void eventQuery.refetch();
    void settingsQuery.refetch();
    void queryClient.invalidateQueries({ queryKey: ['organizer-event', user?.id, eventId] });
  };

  const archive = () => {
    Alert.alert('Archiver l\'expérience', 'L\'expérience sera archivée. Continuer ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Archiver',
        style: 'destructive',
        onPress: () => {
          void rpcArchiveExperience(eventId)
            .then(() => {
              void queryClient.invalidateQueries({ queryKey: ['organizer-event'] });
              router.push('/(tabs)/evenements');
            })
            .catch(() => Alert.alert('Erreur', 'Archivage impossible'));
        },
      },
    ]);
  };

  return (
    <HubScreenLayout
      eventId={eventId}
      activeId="parametres"
      universe={universe}
      title="Modifier l'événement"
      subtitle="Infos & réglages"
      eventTitle={event?.title ?? settings?.title ?? '…'}
      coverUrl={event?.coverUrl ?? settings?.coverUrl}
      isLoading={settingsQuery.isLoading && !settings}
      isError={settingsQuery.isError && !settings}
      error={settingsQuery.error}
      onRetry={refresh}
    >
      {settings && user?.id ? (
        <>
          <EventSettingsEditor
            eventId={eventId}
            settings={settings}
            organizerId={user.id}
            onSaved={refresh}
          />

          {universe === 'inviter' ? (
            <HubModuleShell title="Capacités & accès" isEmpty={false}>
              <Text style={styles.capacityHint}>
                Les quotas invités se configurent dans Invitations, les badges équipe dans Équipe
                &amp; badges.
              </Text>
              <CtaButton
                label="Configurer les invitations"
                variant="secondary"
                onPress={() => router.push(`/(tabs)/evenements/${eventId}/invitations` as never)}
              />
            </HubModuleShell>
          ) : null}

          <CtaButton label="Archiver l'expérience" variant="secondary" onPress={archive} />
        </>
      ) : null}
    </HubScreenLayout>
  );
}

const styles = StyleSheet.create({
  capacityHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    lineHeight: 18,
    marginBottom: spacing.sm,
  },
});
