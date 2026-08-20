import { useRouter, type Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { AgendaEventForm } from '@/components/visitor/AgendaEventForm';
import { useCalendar } from '@/hooks/useCalendar';
import type { CreateCalendarEventInput } from '@/lib/calendar-types';
import { spacing } from '@/constants/theme';

const AGENDA_INDEX = '/(tabs)/compte/agenda' as Href;

export default function AgendaNewScreen() {
  const router = useRouter();
  const { createEvent, creating } = useCalendar();

  async function handleSubmit(input: CreateCalendarEventInput) {
    const created = await createEvent(input);
    router.replace(`/(tabs)/compte/agenda/${created.id}` as Href);
  }

  return (
    <MobileShell
      header={<ScreenHeader back={AGENDA_INDEX} eyebrow="Agenda" title="Nouvel événement" />}
      scroll
    >
      <View style={styles.pad}>
        <AgendaEventForm mode="create" submitting={creating} onSubmit={handleSubmit} />
      </View>
    </MobileShell>
  );
}

const styles = StyleSheet.create({
  pad: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
