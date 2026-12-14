import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import {
  AdminAsync,
  AdminButton,
  AdminCard,
  AdminItem,
  AdminSearch,
  AdminSegments,
  AdminStatus,
  fmtDate,
  fmtInt,
  str,
  useAdmin,
  useAdminLoad,
  useDebounced,
} from '@/components/admin/AdminKit';
import { colors, fonts, radius, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  closeTicket,
  listTickets,
  loadTicketDetail,
  reopenTicket,
  replyTicket,
  type ConsoleCounters,
  type Row,
  type TicketBucket,
} from '@/services/platform-admin.service';

const CATEGORY: Record<string, string> = {
  reclamation: 'Réclamation',
  contact: 'Contact',
  demande: 'Demande',
  probleme: 'Problème',
  paiement: 'Paiement',
  compte: 'Compte',
};

export function AdminSupportSection({
  counters,
  onChanged,
}: {
  counters: ConsoleCounters | null;
  onChanged: () => void;
}) {
  useTheme();
  const [bucket, setBucket] = useState<TicketBucket>('open');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const search = useDebounced(query);
  const load = useAdminLoad(() => listTickets(bucket, search), [bucket, search]);

  if (selected) {
    return (
      <TicketDetail
        id={selected}
        onBack={() => {
          setSelected(null);
          void load.reload();
        }}
        onChanged={onChanged}
      />
    );
  }

  return (
    <View style={styles.wrap}>
      <AdminSegments
        value={bucket}
        onChange={setBucket}
        items={[
          { id: 'open', label: 'Ouvertes', count: counters?.support.open, alert: true },
          { id: 'in_progress', label: 'En cours', count: counters?.support.inProgress },
          { id: 'closed', label: 'Clôturées', count: counters?.support.closed },
        ]}
      />
      <AdminSearch value={query} onChange={setQuery} placeholder="Objet de la réclamation" />
      <AdminAsync
        load={load}
        isEmpty={(page) => page.rows.length === 0}
        empty={{
          title: bucket === 'open' ? 'Aucune réclamation ouverte' : bucket === 'in_progress' ? 'Aucune réclamation en cours' : 'Aucune réclamation clôturée',
          icon: 'chatbubbles-outline',
        }}
      >
        {(page) => (
          <View style={styles.list}>
            {page.rows.map((row) => (
              <AdminItem
                key={String(row.id)}
                title={str(row, 'subject') || 'Sans objet'}
                subtitle={[str(row, 'reference'), str(row, 'userName', 'userEmail')].filter(Boolean).join(' · ')}
                status={
                  <View style={styles.pills}>
                    <AdminStatus value={row.status} />
                    {String(row.priority) === 'urgent' || String(row.priority) === 'high' ? <AdminStatus value={row.priority} /> : null}
                  </View>
                }
                lines={[
                  str(row, 'preview') || null,
                  `${CATEGORY[String(row.category)] ?? str(row, 'category')} · ${fmtInt(row.messageCount)} message(s) · dernier le ${fmtDate(row.lastMessageAt, true)}`,
                ]}
                onPress={() => setSelected(String(row.id))}
              >
                <AdminButton label="Ouvrir" tone="ghost" icon="chevron-forward" onPress={() => setSelected(String(row.id))} />
              </AdminItem>
            ))}
          </View>
        )}
      </AdminAsync>
    </View>
  );
}

function TicketDetail({ id, onBack, onChanged }: { id: string; onBack: () => void; onChanged: () => void }) {
  useTheme();
  const { act } = useAdmin();
  const [reply, setReply] = useState('');
  const load = useAdminLoad(() => loadTicketDetail(id), [id]);

  return (
    <View style={styles.wrap}>
      <View>
        <AdminButton label="Retour aux réclamations" tone="ghost" icon="arrow-back" onPress={onBack} />
      </View>
      <AdminAsync load={load}>
        {(t) => {
          const status = String(t.status ?? '');
          const closed = status === 'closed' || status === 'resolved';
          const messages = (Array.isArray(t.messages) ? t.messages : []) as Row[];
          const user = (t.user && typeof t.user === 'object' ? t.user : null) as Row | null;
          return (
            <>
              <AdminItem
                title={str(t, 'subject') || 'Sans objet'}
                subtitle={[str(t, 'reference'), CATEGORY[String(t.category)] ?? str(t, 'category')].filter(Boolean).join(' · ')}
                status={
                  <View style={styles.pills}>
                    <AdminStatus value={t.status} />
                    <AdminStatus value={t.priority} />
                  </View>
                }
                lines={[
                  `De : ${[str(t, 'userName'), str(t, 'userEmail')].filter(Boolean).join(' · ') || 'inconnu'}`,
                  user ? `Compte : ${[str(user, 'fullName'), str(user, 'phone')].filter(Boolean).join(' · ')} (${str(user, 'accountStatus')})` : null,
                  `Ouverte le ${fmtDate(t.createdAt, true)}`,
                  t.resolutionNote ? `Note de clôture : ${str(t, 'resolutionNote')}` : null,
                ]}
              />

              <View style={styles.thread}>
                {messages.map((m, index) => {
                  const admin = String(m.authorRole) === 'admin';
                  return (
                    <View
                      key={`${String(m.id ?? index)}-${index}`}
                      style={[styles.bubble, admin ? styles.bubbleAdmin : styles.bubbleUser, m.isInternal ? styles.bubbleInternal : null]}
                    >
                      <Text style={styles.bubbleMeta}>
                        {str(m, 'authorName') || (admin ? 'Équipe INVORA' : 'Utilisateur')}
                        {m.isInternal ? ' · note interne' : ''} · {fmtDate(m.createdAt, true)}
                      </Text>
                      <Text style={styles.bubbleBody}>{str(m, 'body')}</Text>
                    </View>
                  );
                })}
              </View>

              {closed ? (
                <AdminCard title="Réclamation clôturée">
                  <AdminButton
                    label="Rouvrir"
                    tone="ghost"
                    icon="refresh"
                    onPress={() =>
                      void act({
                        title: 'Rouvrir cette réclamation ?',
                        confirmLabel: 'Rouvrir',
                        success: 'Réclamation rouverte.',
                        run: () => reopenTicket(id),
                      }).then((ok) => {
                        if (!ok) return;
                        void load.reload();
                        onChanged();
                      })
                    }
                  />
                </AdminCard>
              ) : (
                <AdminCard title="Répondre" hint="La réponse est visible par l’utilisateur. Une réclamation ouverte passe « en cours ».">
                  <TextInput
                    value={reply}
                    onChangeText={setReply}
                    placeholder="Votre réponse"
                    placeholderTextColor={colors.textMuted}
                    multiline
                    style={styles.input}
                  />
                  <View style={styles.actions}>
                    <AdminButton
                      label="Envoyer la réponse"
                      icon="send"
                      disabled={reply.trim().length === 0}
                      onPress={() =>
                        void act({
                          title: 'Envoyer cette réponse ?',
                          message: reply.trim().slice(0, 240),
                          confirmLabel: 'Envoyer',
                          success: 'Réponse envoyée.',
                          run: () => replyTicket(id, reply.trim(), status),
                        }).then((ok) => {
                          if (!ok) return;
                          setReply('');
                          void load.reload();
                          onChanged();
                        })
                      }
                    />
                    <AdminButton
                      label="Clôturer"
                      tone="danger"
                      icon="lock-closed-outline"
                      onPress={() =>
                        void act({
                          title: 'Clôturer cette réclamation ?',
                          message: 'Elle passera dans « Clôturées ». Vous pourrez la rouvrir.',
                          confirmLabel: 'Clôturer',
                          tone: 'danger',
                          input: { label: 'Note de clôture (facultative)', placeholder: 'Ex. : remboursement effectué le 11/12.' },
                          success: 'Réclamation clôturée.',
                          run: (text) => closeTicket(id, text),
                        }).then((ok) => {
                          if (!ok) return;
                          void load.reload();
                          onChanged();
                        })
                      }
                    />
                  </View>
                </AdminCard>
              )}
            </>
          );
        }}
      </AdminAsync>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 12 },
  list: { gap: 8 },
  pills: { alignItems: 'flex-end', gap: 4 },
  thread: { gap: 8 },
  bubble: { gap: 4, padding: 12, borderRadius: radius.md, borderWidth: 1, maxWidth: '92%' },
  bubbleUser: { alignSelf: 'flex-start', backgroundColor: colors.surface, borderColor: colors.border },
  bubbleAdmin: { alignSelf: 'flex-end', backgroundColor: 'rgba(157,136,230,0.10)', borderColor: 'rgba(157,136,230,0.35)' },
  bubbleInternal: { borderStyle: 'dashed' },
  bubbleMeta: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textMuted },
  bubbleBody: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  input: {
    minHeight: 96,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
}));
