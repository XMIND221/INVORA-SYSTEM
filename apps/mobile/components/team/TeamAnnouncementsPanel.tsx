import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { CtaButton } from '@/components/ux/CtaButton';
import { createTeamAnnouncement } from '@/services/event-team.service';
import type { TeamAnnouncement } from '@/types/event-team';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  announcements: TeamAnnouncement[];
  onCreated?: () => void;
};

export function TeamAnnouncementsPanel({ eventId, announcements, onCreated }: Props) {
  useTheme();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  async function onPublish() {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Annonce', 'Titre et message requis.');
      return;
    }
    setBusy(true);
    try {
      await createTeamAnnouncement({ eventId, title: title.trim(), body: body.trim(), priority: 'normal' });
      setTitle('');
      setBody('');
      onCreated?.();
    } catch (e) {
      Alert.alert('Annonce', e instanceof Error ? e.message : 'Erreur');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Annonces équipe</Text>
      {announcements.map((a) => (
        <View key={a.id} style={styles.card}>
          <Text style={styles.cardTitle}>{a.title}</Text>
          <Text style={styles.cardBody}>{a.body}</Text>
          <Text style={styles.cardDate}>
            {new Date(a.publishedAt).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
          </Text>
        </View>
      ))}

      <TextInput
        style={styles.input}
        placeholder="Titre de l'annonce"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={setTitle}
      />
      <TextInput
        style={[styles.input, styles.bodyInput]}
        placeholder="Message pour l'équipe"
        placeholderTextColor={colors.textMuted}
        value={body}
        onChangeText={setBody}
        multiline
      />
      <CtaButton label={busy ? 'Envoi…' : 'Publier'} onPress={() => void onPublish()} disabled={busy} />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { marginTop: spacing.lg },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.text },
  cardBody: { marginTop: 4, fontFamily: fonts.sans, fontSize: 14, color: colors.textMuted },
  cardDate: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fonts.sans,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  bodyInput: { minHeight: 80, textAlignVertical: 'top' },
}));
