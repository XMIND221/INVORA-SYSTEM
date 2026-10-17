import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { supabase } from '@/lib/supabase';
import {
  createMySupportTicket,
  getMySupportTicket,
  listMySupportTickets,
  replyMySupportTicket,
  type MySupportTicket,
  type MySupportTicketDetail,
  type SupportCategory,
} from '@/services/user-support.service';

const CATEGORIES: { id: SupportCategory; title: string; hint: string }[] = [
  { id: 'contact', title: 'Contacter', hint: 'Écrire au service client' },
  { id: 'demande', title: 'Demande', hint: 'Envoyer une demande' },
  { id: 'probleme', title: 'Problème', hint: 'Signaler un dysfonctionnement' },
];

const STATUS_LABEL: Record<string, string> = {
  open: 'Ouvert',
  in_progress: 'En cours',
  resolved: 'Répondu',
  closed: 'Fermé',
};

export function SupportWorkspace() {
  useTheme();
  const [tickets, setTickets] = useState<MySupportTicket[]>([]);
  const [detail, setDetail] = useState<MySupportTicketDetail | null>(null);
  const [category, setCategory] = useState<SupportCategory>('contact');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const rows = await listMySupportTickets();
      setTickets(rows);
      setError(null);
      if (detail?.id) {
        setDetail(await getMySupportTicket(detail.id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Support indisponible.');
    } finally {
      setLoading(false);
    }
  }, [detail?.id]);

  useEffect(() => {
    void refresh();
    const channel = supabase
      .channel('invora-my-support')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'platform_support_ticket_messages' },
        () => void refresh(),
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'platform_support_tickets' },
        () => void refresh(),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refresh]);

  async function sendTicket() {
    if (!subject.trim() || !message.trim()) {
      Alert.alert('Support', 'Indiquez un sujet et un message.');
      return;
    }
    setBusy(true);
    try {
      const created = await createMySupportTicket(subject.trim(), message.trim(), category);
      setSubject('');
      setMessage('');
      await refresh();
      if (created.ticketId) setDetail(await getMySupportTicket(created.ticketId));
    } catch (err) {
      Alert.alert('Envoi impossible', err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setBusy(false);
    }
  }

  async function sendReply() {
    if (!detail || !reply.trim()) return;
    setBusy(true);
    try {
      await replyMySupportTicket(detail.id, reply.trim());
      setReply('');
      setDetail(await getMySupportTicket(detail.id));
      await refresh();
    } catch (err) {
      Alert.alert('Réponse impossible', err instanceof Error ? err.message : 'Erreur.');
    } finally {
      setBusy(false);
    }
  }

  if (detail) {
    return (
      <ScrollView
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
      >
        <PressableClean onPress={() => setDetail(null)} pressedOpacity={0.8}>
          <Text style={styles.back}>Toutes les demandes</Text>
        </PressableClean>
        <Text style={styles.title}>{detail.subject}</Text>
        <Text style={styles.copy}>
          {detail.reference ?? 'Demande'} · {STATUS_LABEL[detail.status] ?? detail.status}
        </Text>
        {detail.messages.map((item) => (
          <View key={item.id} style={styles.card}>
            <Text style={styles.cardTitle}>
              {item.authorRole === 'admin' ? 'Support INVORA' : item.authorName ?? 'Vous'}
            </Text>
            <Text style={styles.copy}>{item.body}</Text>
          </View>
        ))}
        {detail.status !== 'closed' ? (
          <View style={styles.card}>
            <TextInput
              value={reply}
              onChangeText={setReply}
              placeholder="Votre message"
              placeholderTextColor={colors.textMuted}
              multiline
              style={[styles.input, styles.inputMulti]}
            />
            <PressableClean style={styles.action} pressedOpacity={0.85} onPress={() => void sendReply()}>
              <Text style={styles.actionText}>{busy ? 'Envoi…' : 'Envoyer'}</Text>
            </PressableClean>
          </View>
        ) : null}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void refresh()} />}
    >
      <Text style={styles.kicker}>Profil</Text>
      <Text style={styles.title}>Support</Text>
      <Text style={styles.copy}>
        Contactez le service client, envoyez une demande ou signalez un problème. Les réponses arrivent dans cette liste.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <View style={styles.categories}>
        {CATEGORIES.map((item) => (
          <PressableClean
            key={item.id}
            style={category === item.id ? styles.chipOn : styles.chip}
            pressedOpacity={0.85}
            onPress={() => setCategory(item.id)}
          >
            <Text style={category === item.id ? styles.chipOnText : styles.chipText}>{item.title}</Text>
          </PressableClean>
        ))}
      </View>
      <Text style={styles.copy}>{CATEGORIES.find((item) => item.id === category)?.hint}</Text>
      <TextInput
        value={subject}
        onChangeText={setSubject}
        placeholder="Sujet"
        placeholderTextColor={colors.textMuted}
        style={styles.input}
      />
      <TextInput
        value={message}
        onChangeText={setMessage}
        placeholder="Message"
        placeholderTextColor={colors.textMuted}
        multiline
        style={[styles.input, styles.inputMulti]}
      />
      <PressableClean style={styles.action} pressedOpacity={0.85} onPress={() => void sendTicket()}>
        <Text style={styles.actionText}>{busy ? 'Envoi…' : 'Envoyer'}</Text>
      </PressableClean>

      <Text style={styles.heading}>Mes demandes</Text>
      {loading && tickets.length === 0 ? <ActivityIndicator color={colors.accent} /> : null}
      {tickets.length === 0 && !loading ? <Text style={styles.copy}>Aucune demande pour le moment.</Text> : null}
      {tickets.map((ticket) => (
        <PressableClean
          key={ticket.id}
          style={styles.card}
          pressedOpacity={0.85}
          onPress={() => void getMySupportTicket(ticket.id).then(setDetail).catch((err: unknown) => {
            Alert.alert('Demande', err instanceof Error ? err.message : 'Ouverture impossible.');
          })}
        >
          <Text style={styles.cardTitle}>{ticket.subject}</Text>
          <Text style={styles.copy}>
            {STATUS_LABEL[ticket.status] ?? ticket.status}
            {ticket.lastAuthorRole === 'admin' ? ' · réponse du support' : ''}
          </Text>
        </PressableClean>
      ))}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  list: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  kicker: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 28, color: colors.textPrimary },
  heading: {
    marginTop: spacing.md,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  copy: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  error: { fontFamily: fonts.sans, fontSize: 14, color: colors.error },
  back: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.accentText },
  categories: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: colors.borderStrong },
  chipOn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.textPrimary },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textPrimary },
  chipOnText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.background },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputMulti: { minHeight: 96, textAlignVertical: 'top' },
  action: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: colors.textPrimary,
  },
  actionText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.background },
  card: {
    paddingVertical: 12,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  cardTitle: { fontFamily: fonts.sansMedium, fontSize: 15, color: colors.textPrimary },
}));
