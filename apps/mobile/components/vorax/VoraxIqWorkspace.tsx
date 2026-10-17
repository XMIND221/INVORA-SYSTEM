import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Linking, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { CtaButton } from '@/components/ux/CtaButton';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { VoraxPlanBoard } from '@/components/vorax/VoraxPlanBoard';
import { VoraxSection } from '@/components/vorax/VoraxSection';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { useVoraxIq } from '@/hooks/useVoraxIq';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import {
  answerVoraxQuestion,
  rankVoraxQuestions,
  type RankedVoraxQuestion,
  type VoraxAnswer,
  type VoraxQuestionAlert,
} from '@/lib/vorax-iq/advisor';
import { familyLabel } from '@/lib/vorax-iq/engine';
import { contactGroups, contactRole, suggestedContactGroupIds } from '@/lib/vorax-iq/playbooks';
import type {
  VoraxAction,
  VoraxBriefing,
  VoraxContact,
  VoraxRisk,
  VoraxRiskLevel,
} from '@/lib/vorax-iq/types';
import { newVoraxId } from '@/lib/vorax-iq/store';
import { cancelVoraxReminder, scheduleVoraxReminder } from '@/services/vorax-reminders.service';
import type { ActivityFeedItem } from '@/types/experience-hub';

type Vorax = ReturnType<typeof useVoraxIq>;
type TabId = 'pilotage' | 'plan' | 'contacts' | 'rappels' | 'conseiller';

const TABS: { id: TabId; label: string }[] = [
  { id: 'pilotage', label: 'Pilotage' },
  { id: 'plan', label: 'Plan' },
  { id: 'contacts', label: 'Contacts' },
  { id: 'rappels', label: 'Rappels' },
  { id: 'conseiller', label: 'Conseiller' },
];

const RISK_LABEL: Record<VoraxRiskLevel, string> = {
  critique: 'Critique',
  eleve: 'Élevé',
  moyen: 'À surveiller',
  info: 'Info',
};

const ASK_ALERT: Record<VoraxQuestionAlert, string> = {
  critique: 'Urgent',
  eleve: 'Important',
  moyen: 'À surveiller',
};

function riskColor(level: VoraxRiskLevel): string {
  if (level === 'critique') return colors.danger;
  if (level === 'eleve') return colors.accent;
  if (level === 'moyen') return colors.warning;
  return colors.textMuted;
}

function formatDay(d: Date): string {
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function formatWhen(d: Date): string {
  const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${formatDay(d)} · ${time}`;
}

export function VoraxIqWorkspace({ eventId, vorax }: { eventId: string; vorax: Vorax }) {
  useTheme();
  const router = useRouter();
  const [tab, setTab] = useState<TabId>('pilotage');
  const { briefing } = vorax;

  function open(route: string) {
    const [path, query] = route.split('?');
    if (query) {
      router.push({
        pathname: `/(tabs)/evenements/${eventId}/${path}` as never,
        params: Object.fromEntries(new URLSearchParams(query).entries()),
      });
      return;
    }
    router.push(`/(tabs)/evenements/${eventId}/${path}` as never);
  }

  function runAction(action: VoraxAction) {
    hapticLight();
    if (action.route) {
      open(action.route);
      return;
    }
    if (action.id === 'review' || action.taskId) {
      setTab('plan');
      return;
    }
    if (action.id === 'bilan') {
      setTab('pilotage');
      return;
    }
    if (action.id === 'rappels') {
      setTab('rappels');
      return;
    }
    if (action.id === 'contacts' || action.contactRole) {
      setTab('contacts');
      return;
    }
  }

  if (!briefing || !vorax.ready) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.muted}>VORAX IQ analyse votre événement…</Text>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.head}>
        <View style={styles.headRow}>
          <Text style={styles.kicker}>{briefing.phaseLabel}</Text>
          {briefing.countdown ? <Text style={styles.countdown}>{briefing.countdown}</Text> : null}
        </View>
        <Text style={styles.title}>VORAX IQ</Text>
        <Text style={styles.sub}>
          Il lit cet événement et signale les oublis. Il ne propose pas de plan.
        </Text>
      </View>

      <View style={styles.tabs} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <PressableClean
              key={t.id}
              style={[styles.tab, on && styles.tabOn]}
              onPress={() => {
                hapticSelection();
                setTab(t.id);
              }}
              pressedOpacity={0.92}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
            >
              <Text style={[styles.tabTxt, on && styles.tabTxtOn]} numberOfLines={1}>
                {t.label}
              </Text>
            </PressableClean>
          );
        })}
      </View>

      {tab === 'pilotage' ? (
        <PilotagePane briefing={briefing} vorax={vorax} onAction={runAction} onRisk={(r) => {
          if (r.route) open(r.route);
          else if (r.id.startsWith('no-contact')) setTab('contacts');
          else setTab('plan');
        }} />
      ) : null}
      {tab === 'plan' ? <VoraxPlanBoard briefing={briefing} vorax={vorax} onOpen={open} /> : null}
      {tab === 'contacts' ? <ContactsPane briefing={briefing} vorax={vorax} /> : null}
      {tab === 'rappels' ? <RemindersPane briefing={briefing} vorax={vorax} eventId={eventId} /> : null}
      {tab === 'conseiller' ? (
        <AdvisorPane briefing={briefing} contactsCount={vorax.memory.contacts.length} onAction={runAction} />
      ) : null}
    </View>
  );
}

function PilotagePane({
  briefing,
  vorax,
  onAction,
  onRisk,
}: {
  briefing: VoraxBriefing;
  vorax: Vorax;
  onAction: (a: VoraxAction) => void;
  onRisk: (r: VoraxRisk) => void;
}) {
  const r = briefing.readiness;
  const s = briefing.signals;
  return (
    <View style={styles.pane}>
      <VoraxSection
        step={1}
        title="Prochaine action"
        hint="Faites ceci en premier. VORAX IQ s’appuie sur les données de l’événement."
      >
        {briefing.next ? (
          <SurfaceCard elevated hairline style={styles.nextCard}>
            <Text style={styles.nextTitle}>{briefing.next.title}</Text>
            <Text style={styles.body}>{briefing.next.why}</Text>
            {briefing.next.consequence ? (
              <Text style={styles.consequence}>{briefing.next.consequence}</Text>
            ) : null}
            <CtaButton label={briefing.next.ctaLabel} variant="braise" onPress={() => onAction(briefing.next!)} />
          </SurfaceCard>
        ) : (
          <SurfaceCard elevated style={styles.nextCard}>
            <Text style={styles.nextTitle}>Tout est en ordre</Text>
            <Text style={styles.body}>Rien d’urgent dans ce que VORAX IQ peut vérifier.</Text>
          </SurfaceCard>
        )}
      </VoraxSection>

      {briefing.phase === 'jour-j' ? (
        <VoraxSection
          step={2}
          title="Pilotage du jour J"
          hint="Entrées, refus et présence d’équipe, en direct."
        >
          <SurfaceCard style={styles.block}>
            <View style={styles.kpis}>
              <Kpi label="Entrées" value={String(s.validated)} />
              <Kpi label="Refusées" value={String(s.denied)} tone={s.denied > 0 ? 'warn' : undefined} />
              <Kpi label="Équipe" value={s.teamTotal > 0 ? `${s.teamPresent}/${s.teamTotal}` : '—'} />
            </View>
            {s.lastScanAt ? (
              <Text style={styles.muted}>Dernier scan · {formatWhen(new Date(s.lastScanAt))}</Text>
            ) : (
              <Text style={styles.muted}>Aucun scan pour l’instant.</Text>
            )}
          </SurfaceCard>
        </VoraxSection>
      ) : null}

      {briefing.phase === 'bilan' ? (
        <VoraxSection step={2} title="Bilan" hint="Ce que l’événement a produit, et ce que vous voulez retenir.">
          <BilanBlock briefing={briefing} vorax={vorax} />
        </VoraxSection>
      ) : briefing.phase !== 'jour-j' ? (
        <VoraxSection
          step={2}
          title="Préparation"
          hint="Mesuré seulement sur ce qu’INVORA peut vérifier."
        >
          <SurfaceCard style={styles.block}>
            <View style={styles.rowBetween}>
              <Text style={styles.body}>Avancement</Text>
              <Text style={styles.readyPct}>{r.pct == null ? '—' : `${r.pct} %`}</Text>
            </View>
            <View style={styles.bar}>
              <View style={[styles.barFill, { width: `${r.pct ?? 0}%` }]} />
            </View>
            <Text style={styles.muted}>
              {r.total > 0
                ? `${r.done} étape${r.done > 1 ? 's' : ''} faite${r.done > 1 ? 's' : ''} sur ${r.total} vérifiée${r.total > 1 ? 's' : ''} dans INVORA.`
                : 'Pas encore assez de données pour mesurer la préparation.'}
            </Text>
            {r.missing.length > 0 ? (
              <View style={styles.missing}>
                {r.missing.map((m) => (
                  <Text key={m} style={styles.missingItem}>
                    · {m}
                  </Text>
                ))}
              </View>
            ) : null}
          </SurfaceCard>
        </VoraxSection>
      ) : null}

      <VoraxSection
        step={3}
        title="Radar des risques"
        hint="Touchez un risque pour aller le traiter."
        count={briefing.risks.length}
      >
        {briefing.risks.length === 0 ? (
          <Text style={styles.muted}>Aucun risque détecté dans les données de l’événement.</Text>
        ) : (
          briefing.risks.map((risk) => (
            <PressableClean key={risk.id} style={styles.riskRow} onPress={() => onRisk(risk)} pressedOpacity={0.92}>
              <View style={[styles.riskDot, { backgroundColor: riskColor(risk.level) }]} />
              <View style={styles.flex}>
                <Text style={[styles.riskLevel, { color: riskColor(risk.level) }]}>{RISK_LABEL[risk.level]}</Text>
                <Text style={styles.rowTitle}>{risk.title}</Text>
                <Text style={styles.rowSub}>{risk.consequence}</Text>
              </View>
              <Text style={styles.link}>{risk.fixLabel}</Text>
            </PressableClean>
          ))
        )}
      </VoraxSection>

      {briefing.lessons.length > 0 && briefing.phase !== 'bilan' ? (
        <VoraxSection title="Enseignements passés" hint="Ce que vous aviez retenu d’événements similaires.">
          {briefing.lessons.map((l) => (
            <View key={l.eventId} style={styles.lesson}>
              <Text style={styles.rowSub}>{l.eventTitle}</Text>
              <Text style={styles.body}>{l.text}</Text>
            </View>
          ))}
        </VoraxSection>
      ) : null}

      <Timeline activity={vorax.activity} log={vorax.memory.log} />
    </View>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: 'warn' }) {
  return (
    <View style={styles.kpi}>
      <Text style={[styles.kpiValue, tone === 'warn' && { color: colors.warning }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function BilanBlock({ briefing, vorax }: { briefing: VoraxBriefing; vorax: Vorax }) {
  const s = briefing.signals;
  const [lesson, setLesson] = useState(vorax.memory.lesson);
  const [saved, setSaved] = useState(false);
  const presence = s.registered > 0 && s.validated > 0 ? Math.round((s.validated / s.registered) * 100) : null;
  return (
    <SurfaceCard style={styles.block}>
      <View style={styles.kpis}>
        <Kpi label="Invités" value={String(s.registered)} />
        <Kpi label="Ouvertes" value={`${s.claimed}/${s.sent}`} />
        <Kpi label="Présence" value={presence == null ? '—' : `${presence} %`} />
      </View>
      {presence == null ? (
        <Text style={styles.muted}>Le taux de présence demande des invités enregistrés et des scans.</Text>
      ) : null}
      <Text style={styles.label}>À retenir pour la prochaine fois</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        value={lesson}
        onChangeText={(t) => {
          setLesson(t);
          setSaved(false);
        }}
        placeholder="Ce qui a bien marché, ce qui a manqué…"
        placeholderTextColor={colors.textMuted}
        multiline
      />
      <CtaButton
        label={saved ? 'Enregistré' : 'Garder cet enseignement'}
        variant="secondary"
        size="sm"
        disabled={!lesson.trim()}
        onPress={() => {
          void vorax.saveLesson(lesson).then(() => setSaved(true));
        }}
      />
    </SurfaceCard>
  );
}

function Timeline({ activity, log }: { activity: ActivityFeedItem[]; log: { at: string; label: string }[] }) {
  const items = useMemo(() => {
    const merged = [
      ...activity.map((a) => ({ id: a.id, at: a.at, label: a.label, detail: a.detail, source: 'INVORA' })),
      ...log.map((l, i) => ({ id: `log-${i}-${l.at}`, at: l.at, label: l.label, detail: undefined, source: 'VORAX IQ' })),
    ];
    return merged
      .filter((x) => !Number.isNaN(new Date(x.at).getTime()))
      .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
      .slice(0, 10);
  }, [activity, log]);

  return (
    <VoraxSection title="Chronologie" hint="L’activité de l’événement et vos décisions VORAX IQ.">
      {items.length === 0 ? (
        <Text style={styles.muted}>Aucune activité pour l’instant.</Text>
      ) : (
        items.map((it) => (
          <View key={it.id} style={styles.timelineRow}>
            <View style={styles.timelineDot} />
            <View style={styles.flex}>
              <Text style={styles.rowTitle}>{it.label}</Text>
              <Text style={styles.rowSub}>
                {formatWhen(new Date(it.at))} · {it.source}
                {it.detail ? ` · ${it.detail}` : ''}
              </Text>
            </View>
          </View>
        ))
      )}
    </VoraxSection>
  );
}

function ContactsPane({ briefing, vorax }: { briefing: VoraxBriefing; vorax: Vorax }) {
  const groups = contactGroups();
  const knownIds = useMemo(() => new Set(groups.flatMap((g) => g.roles.map((r) => r.id))), [groups]);
  const suggested = useMemo(() => new Set(suggestedContactGroupIds(briefing.family)), [briefing.family]);
  const [form, setForm] = useState<{ role: string; id?: string; name: string; phone: string } | null>(null);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});
  const contacts = vorax.memory.contacts;
  const otherContacts = contacts.filter((c) => !knownIds.has(c.role));

  function groupCount(groupId: string): number {
    const ids = new Set(groups.find((g) => g.id === groupId)?.roles.map((r) => r.id) ?? []);
    return contacts.filter((c) => ids.has(c.role)).length;
  }

  function isOpen(groupId: string): boolean {
    if (openIds[groupId] != null) return openIds[groupId];
    if (groupCount(groupId) > 0) return true;
    return suggested.has(groupId);
  }

  function toggleGroup(groupId: string) {
    hapticSelection();
    setOpenIds((prev) => ({ ...prev, [groupId]: !isOpen(groupId) }));
  }

  function call(c: VoraxContact) {
    const phone = c.phone.replace(/[^\d+]/g, '');
    if (!phone) return;
    hapticLight();
    void Linking.openURL(`tel:${phone}`);
  }

  function renderForm() {
    if (!form) return null;
    return (
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          value={form.name}
          onChangeText={(name) => setForm({ ...form, name })}
          placeholder="Nom ou société"
          placeholderTextColor={colors.textMuted}
          autoFocus
        />
        <TextInput
          style={styles.input}
          value={form.phone}
          onChangeText={(phone) => setForm({ ...form, phone })}
          placeholder="Téléphone"
          placeholderTextColor={colors.textMuted}
          keyboardType="phone-pad"
        />
        <View style={styles.actions}>
          <PressableClean
            style={styles.pillOn}
            onPress={() => {
              if (!form.name.trim() && !form.phone.trim()) return;
              vorax.saveContact({ id: form.id, role: form.role, name: form.name, phone: form.phone });
              setForm(null);
            }}
            pressedOpacity={0.9}
          >
            <Text style={styles.pillOnTxt}>Enregistrer</Text>
          </PressableClean>
          <PressableClean style={styles.pill} onPress={() => setForm(null)} pressedOpacity={0.9}>
            <Text style={styles.pillTxt}>Annuler</Text>
          </PressableClean>
        </View>
      </View>
    );
  }

  function contactRow(c: VoraxContact) {
    return (
      <View key={c.id} style={styles.contactRow}>
        <View style={styles.flex}>
          <Text style={styles.rowTitle}>{c.name || contactRole(c.role)?.label || 'Contact'}</Text>
          <Text style={styles.rowSub}>{c.phone || 'Pas de numéro'}</Text>
        </View>
        {c.phone ? (
          <PressableClean style={styles.iconBtn} onPress={() => call(c)} pressedOpacity={0.85} accessibilityLabel="Appeler">
            <InvoraIon name="call-outline" size={16} color={colors.accent} />
          </PressableClean>
        ) : null}
        <PressableClean
          style={styles.iconBtn}
          onPress={() => setForm({ role: c.role, id: c.id, name: c.name, phone: c.phone })}
          pressedOpacity={0.85}
          accessibilityLabel="Modifier"
        >
          <InvoraIon name="create-outline" size={16} color={colors.textMuted} />
        </PressableClean>
        <PressableClean
          style={styles.iconBtn}
          onPress={() => vorax.removeContact(c.id)}
          pressedOpacity={0.85}
          accessibilityLabel="Supprimer"
        >
          <InvoraIon name="trash-outline" size={16} color={colors.textMuted} />
        </PressableClean>
      </View>
    );
  }

  return (
    <View style={styles.pane}>
      <VoraxSection
        step={1}
        title="Contacts utiles"
        hint="Les prestataires d’un événement. Ouvrez une famille, ajoutez seulement ceux que vous devez appeler."
        count={contacts.length}
      >
        {groups.map((group, i) => {
          const open = isOpen(group.id);
          const n = groupCount(group.id);
          const recommended = suggested.has(group.id);
          return (
            <SurfaceCard key={group.id} style={styles.roleCard}>
              <PressableClean style={styles.groupHead} onPress={() => toggleGroup(group.id)} pressedOpacity={0.92}>
                <Text style={styles.groupIndex}>{String(i + 1).padStart(2, '0')}</Text>
                <View style={styles.flex}>
                  <Text style={styles.roleTitle}>{group.label}</Text>
                  <Text style={styles.rowSub}>{group.hint}</Text>
                  {recommended && n === 0 && !open ? (
                    <Text style={styles.groupReco}>Souvent utile pour un {familyLabel(briefing.family)}</Text>
                  ) : null}
                </View>
                {n > 0 ? (
                  <View style={styles.countPill}>
                    <Text style={styles.countTxt}>{n}</Text>
                  </View>
                ) : null}
                <InvoraIon
                  name={open ? 'chevron-up-outline' : 'chevron-down-outline'}
                  size={18}
                  color={colors.textMuted}
                />
              </PressableClean>
              {open
                ? group.roles.map((role) => {
                    const list = contacts.filter((c) => c.role === role.id);
                    const editingHere = form?.role === role.id;
                    return (
                      <View key={role.id} style={styles.typeBlock}>
                        <View style={styles.rowBetween}>
                          <View style={styles.flex}>
                            <Text style={styles.rowTitle}>{role.label}</Text>
                            <Text style={styles.rowSub}>{role.hint}</Text>
                          </View>
                          {!editingHere ? (
                            <PressableClean
                              onPress={() => setForm({ role: role.id, name: '', phone: '' })}
                              hitSlop={8}
                            >
                              <Text style={styles.link}>{list.length ? 'Ajouter' : 'Ajouter'}</Text>
                            </PressableClean>
                          ) : null}
                        </View>
                        {list.map(contactRow)}
                        {editingHere ? renderForm() : null}
                      </View>
                    );
                  })
                : null}
            </SurfaceCard>
          );
        })}
        <SurfaceCard style={styles.roleCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.roleTitle}>Autres contacts</Text>
            {form?.role !== 'autre' ? (
              <PressableClean onPress={() => setForm({ role: 'autre', name: '', phone: '' })} hitSlop={8}>
                <Text style={styles.link}>Ajouter</Text>
              </PressableClean>
            ) : null}
          </View>
          {otherContacts.map(contactRow)}
          {form?.role === 'autre' ? renderForm() : null}
        </SurfaceCard>
      </VoraxSection>
    </View>
  );
}

function defaultReminderAt(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  return d;
}

function tonightAt(): Date {
  const d = new Date();
  d.setHours(18, 0, 0, 0);
  if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
  return d;
}

function inOneHour(): Date {
  return new Date(Date.now() + 60 * 60 * 1000);
}

function ReminderCard({
  kind,
  title,
  when,
  actionLabel,
  onAction,
  busy,
}: {
  kind: 'proposal' | 'yours' | 'confirmed';
  title: string;
  when: Date;
  actionLabel: string;
  onAction: () => void;
  busy?: boolean;
}) {
  const rail =
    kind === 'proposal' ? colors.goldSoft : kind === 'yours' ? colors.accent : colors.textMuted;
  const tag = kind === 'proposal' ? 'Proposition VORAX' : kind === 'yours' ? 'Créé par vous' : 'Programmé';
  return (
    <View style={styles.remindCard}>
      <View style={[styles.remindRail, { backgroundColor: rail }]} />
      <View style={styles.remindBody}>
        <InvoraIon
          name={kind === 'proposal' ? 'notifications-outline' : 'notifications'}
          size={18}
          color={rail}
        />
        <View style={styles.flex}>
          <Text style={styles.remindTag}>{tag}</Text>
          <Text style={styles.rowTitle}>{title}</Text>
          <Text style={styles.rowSub}>{formatWhen(when)}</Text>
        </View>
        <PressableClean
          style={kind === 'proposal' ? styles.pillOn : styles.pill}
          onPress={onAction}
          disabled={busy}
          pressedOpacity={0.9}
          hitSlop={6}
        >
          <Text style={kind === 'proposal' ? styles.pillOnTxt : styles.pillTxt}>
            {busy ? '…' : actionLabel}
          </Text>
        </PressableClean>
      </View>
    </View>
  );
}

function RemindersPane({ briefing, vorax, eventId }: { briefing: VoraxBriefing; vorax: Vorax; eventId: string }) {
  const [busy, setBusy] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [note, setNote] = useState('');
  const [fireAt, setFireAt] = useState(defaultReminderAt);
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);
  const [tempDate, setTempDate] = useState(fireAt);
  const scheduled = Object.entries(vorax.memory.reminders)
    .filter(([, r]) => new Date(r.fireAt).getTime() > Date.now())
    .sort(([, a], [, b]) => new Date(a.fireAt).getTime() - new Date(b.fireAt).getTime());
  const ownScheduled = scheduled.filter(([id]) => id.startsWith('custom-'));
  const confirmedScheduled = scheduled.filter(([id]) => !id.startsWith('custom-'));
  const suggestions = briefing.reminders.filter((r) => !vorax.memory.reminders[r.id]);

  function openPicker(mode: 'date' | 'time') {
    if (Platform.OS === 'web') {
      Alert.alert('Choisir l’heure', 'Utilisez un raccourci ci-dessous, ou créez le rappel depuis l’application mobile.');
      return;
    }
    setTempDate(fireAt);
    setPicker(mode);
  }

  function onPickerChange(event: DateTimePickerEvent, value?: Date) {
    if (Platform.OS === 'android') setPicker(null);
    if (event.type === 'dismissed' || !value) return;
    setTempDate(value);
    if (Platform.OS === 'android') applyPicker(value);
  }

  function applyPicker(value: Date) {
    const next = new Date(fireAt);
    if (picker === 'date') {
      next.setFullYear(value.getFullYear(), value.getMonth(), value.getDate());
    } else {
      next.setHours(value.getHours(), value.getMinutes(), 0, 0);
    }
    setFireAt(next);
    setPicker(null);
  }

  function program(id: string, title: string, body: string, when: Date, onOk?: () => void) {
    if (Platform.OS === 'web') {
      Alert.alert('Rappels', 'Les rappels fonctionnent sur l’application mobile.');
      return;
    }
    Alert.alert(
      'Programmer ce rappel ?',
      `VORAX IQ vous enverra une notification sur ce téléphone le ${formatWhen(when)}. Personne d’autre ne la reçoit.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Programmer',
          onPress: () => {
            setBusy(id);
            void scheduleVoraxReminder({ eventId, reminderId: id, title, body, fireAt: when }).then((res) => {
              setBusy(null);
              if (res.ok) {
                vorax.setReminder(id, { notificationId: res.notificationId, fireAt: when.toISOString(), label: title });
                onOk?.();
              } else if (res.reason === 'permission') {
                Alert.alert('Notifications désactivées', 'Autorisez les notifications d’INVORA dans les réglages du téléphone.');
              } else if (res.reason === 'past') {
                Alert.alert('Date passée', 'Choisissez un moment dans le futur.');
              } else {
                Alert.alert('Rappel non programmé', 'Réessayez dans un instant.');
              }
            });
          },
        },
      ],
    );
  }

  function createOwn() {
    const title = label.trim();
    if (!title) return;
    hapticLight();
    const body = note.trim() || `Rappel pour ${briefing.phaseLabel.toLowerCase()}.`;
    program(newVoraxId('custom'), title, body, fireAt, () => {
      setLabel('');
      setNote('');
      setFireAt(defaultReminderAt());
    });
  }

  return (
    <View style={styles.pane}>
      <VoraxSection
        step={1}
        title="Créer un rappel"
        hint="Notification uniquement sur votre téléphone. Rien n’est envoyé aux invités."
      >
      <SurfaceCard style={styles.block}>
        <TextInput
          style={styles.input}
          value={label}
          onChangeText={setLabel}
          placeholder="Quoi rappeler"
          placeholderTextColor={colors.textMuted}
          returnKeyType="next"
        />
        <TextInput
          style={styles.input}
          value={note}
          onChangeText={setNote}
          placeholder="Détail (optionnel)"
          placeholderTextColor={colors.textMuted}
        />
        <View style={styles.whenRow}>
          <PressableClean style={styles.whenField} onPress={() => openPicker('date')} pressedOpacity={0.92}>
            <InvoraIon name="calendar-outline" size={16} color={colors.textMuted} />
            <View style={styles.flex}>
              <Text style={styles.fieldLabel}>Date</Text>
              <Text style={styles.fieldValue}>{formatDay(fireAt)}</Text>
            </View>
          </PressableClean>
          <PressableClean style={styles.whenField} onPress={() => openPicker('time')} pressedOpacity={0.92}>
            <InvoraIon name="time-outline" size={16} color={colors.textMuted} />
            <View style={styles.flex}>
              <Text style={styles.fieldLabel}>Heure</Text>
              <Text style={styles.fieldValue}>
                {fireAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </Text>
            </View>
          </PressableClean>
        </View>
        <View style={styles.chips}>
          {[
            { id: '1h', label: 'Dans 1 h', at: inOneHour },
            { id: 'soir', label: 'Ce soir 18 h', at: tonightAt },
            { id: 'demain', label: 'Demain 10 h', at: defaultReminderAt },
          ].map((p) => (
            <PressableClean
              key={p.id}
              style={styles.pill}
              onPress={() => {
                hapticSelection();
                setFireAt(p.at());
              }}
              pressedOpacity={0.9}
            >
              <Text style={styles.pillTxt}>{p.label}</Text>
            </PressableClean>
          ))}
        </View>
        <CtaButton label="Programmer" variant="braise" size="sm" disabled={!label.trim()} onPress={createOwn} />
      </SurfaceCard>
      </VoraxSection>

      {picker && Platform.OS === 'ios' ? (
        <Modal transparent animationType="slide" onRequestClose={() => setPicker(null)}>
          <View style={styles.modalBackdrop}>
            <PressableClean style={StyleSheet.absoluteFill} onPress={() => setPicker(null)} pressedOpacity={1} />
            <View style={styles.modalSheet}>
              <DateTimePicker
                value={tempDate}
                mode={picker}
                display="spinner"
                minimumDate={picker === 'date' ? new Date() : undefined}
                onChange={onPickerChange}
              />
              <View style={styles.actions}>
                <PressableClean style={styles.pill} onPress={() => setPicker(null)} pressedOpacity={0.9}>
                  <Text style={styles.pillTxt}>Annuler</Text>
                </PressableClean>
                <PressableClean style={styles.pillOn} onPress={() => applyPicker(tempDate)} pressedOpacity={0.9}>
                  <Text style={styles.pillOnTxt}>OK</Text>
                </PressableClean>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {picker && Platform.OS === 'android' ? (
        <DateTimePicker
          value={tempDate}
          mode={picker}
          display="default"
          minimumDate={picker === 'date' ? new Date() : undefined}
          onChange={onPickerChange}
        />
      ) : null}

      <View style={styles.remindSplit}>
        <VoraxSection
          step={2}
          title="Proposés par VORAX IQ"
          hint={
            briefing.daysLeft == null
              ? 'Ajoutez la date de l’événement pour recevoir des propositions.'
              : 'Suggestions selon le calendrier. Confirmez avant d’envoyer la notification.'
          }
          count={suggestions.length}
        >
          {suggestions.length === 0 ? (
            <Text style={styles.muted}>Aucune proposition pour l’instant.</Text>
          ) : (
            suggestions.map((r) => (
              <ReminderCard
                key={r.id}
                kind="proposal"
                title={r.label}
                when={r.fireAt}
                actionLabel="Programmer"
                busy={busy === r.id}
                onAction={() => program(r.id, r.label, r.body, r.fireAt)}
              />
            ))
          )}
        </VoraxSection>
      </View>

      <View style={styles.remindSplit}>
        <VoraxSection
          step={3}
          title="Déjà programmés"
          hint="Séparé : vos rappels, puis ceux confirmés depuis une proposition."
          count={scheduled.length}
        >
          {scheduled.length === 0 ? (
            <Text style={styles.muted}>Aucun rappel programmé.</Text>
          ) : (
            <View style={styles.remindList}>
              {ownScheduled.length > 0 ? (
                <View style={styles.remindGroup}>
                  <Text style={styles.remindGroupTitle}>Créés par vous</Text>
                  {ownScheduled.map(([id, r]) => (
                    <ReminderCard
                      key={id}
                      kind="yours"
                      title={r.label}
                      when={new Date(r.fireAt)}
                      actionLabel="Annuler"
                      onAction={() => {
                        void cancelVoraxReminder(r.notificationId);
                        vorax.setReminder(id, null);
                      }}
                    />
                  ))}
                </View>
              ) : null}
              {confirmedScheduled.length > 0 ? (
                <View style={styles.remindGroup}>
                  <Text style={styles.remindGroupTitle}>Confirmés depuis VORAX IQ</Text>
                  {confirmedScheduled.map(([id, r]) => (
                    <ReminderCard
                      key={id}
                      kind="confirmed"
                      title={r.label}
                      when={new Date(r.fireAt)}
                      actionLabel="Annuler"
                      onAction={() => {
                        void cancelVoraxReminder(r.notificationId);
                        vorax.setReminder(id, null);
                      }}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          )}
        </VoraxSection>
      </View>
    </View>
  );
}

function AdvisorPane({
  briefing,
  contactsCount,
  onAction,
}: {
  briefing: VoraxBriefing;
  contactsCount: number;
  onAction: (a: VoraxAction) => void;
}) {
  const [open, setOpen] = useState<{ question: RankedVoraxQuestion; answer: VoraxAnswer } | null>(null);
  const ranked = useMemo(() => rankVoraxQuestions(briefing, contactsCount), [briefing, contactsCount]);
  const urgent = ranked.filter((q) => q.alert);
  const rest = ranked.filter((q) => !q.alert);

  function ask(q: RankedVoraxQuestion) {
    hapticSelection();
    setOpen({ question: q, answer: answerVoraxQuestion(q.id, briefing, contactsCount) });
  }

  function close() {
    setOpen(null);
  }

  function list(items: RankedVoraxQuestion[]) {
    return (
      <View style={styles.askList}>
        {items.map((q) => (
          <PressableClean key={q.id} style={styles.askRow} onPress={() => ask(q)} pressedOpacity={0.92}>
            <View style={[styles.askDot, { backgroundColor: q.alert ? riskColor(q.alert) : colors.border }]} />
            <View style={styles.flex}>
              <Text style={styles.askTxt}>{q.label}</Text>
              {q.why ? <Text style={styles.askWhy}>{q.why}</Text> : null}
            </View>
            {q.alert ? (
              <Text style={[styles.askAlert, { color: riskColor(q.alert) }]}>{ASK_ALERT[q.alert]}</Text>
            ) : (
              <InvoraIon name="chevron-forward" size={16} color={colors.textMuted} />
            )}
          </PressableClean>
        ))}
      </View>
    );
  }

  return (
    <View style={styles.pane}>
      {urgent.length > 0 ? (
        <VoraxSection
          step={1}
          title="En premier"
          hint={`Selon votre ${briefing.phaseLabel.toLowerCase()}. Les points d’alerte viennent des données de l’événement.`}
          count={urgent.length}
        >
          {list(urgent)}
        </VoraxSection>
      ) : null}

      {rest.length > 0 ? (
        <VoraxSection
          step={urgent.length > 0 ? 2 : 1}
          title={urgent.length > 0 ? 'Autres questions' : 'Questions'}
          hint="Touchez une question. La réponse s’ouvre ici, à partir des données de l’événement."
        >
          {list(rest)}
        </VoraxSection>
      ) : urgent.length === 0 ? (
        <VoraxSection
          step={1}
          title="Questions"
          hint="Touchez une question. La réponse s’ouvre ici, à partir des données de l’événement."
        >
          {list(ranked)}
        </VoraxSection>
      ) : null}

      <Modal visible={open != null} transparent animationType="slide" onRequestClose={close} statusBarTranslucent>
        <View style={styles.softBackdrop}>
          <PressableClean style={StyleSheet.absoluteFill} onPress={close} pressedOpacity={1} accessibilityLabel="Fermer" />
          {open ? (
            <SurfaceCard elevated hairline style={styles.softSheet}>
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.softBody}>
                <View style={styles.rowBetween}>
                  <Text style={styles.softKicker}>Conseiller</Text>
                  {open.question.alert ? (
                    <Text style={[styles.askAlert, { color: riskColor(open.question.alert) }]}>
                      {ASK_ALERT[open.question.alert]}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.softQ}>{open.question.label}</Text>
                <Text style={styles.softLead}>{open.answer.text}</Text>
                {(open.answer.sections ?? []).map((section) => (
                  <View key={section.label} style={styles.softSection}>
                    <Text style={styles.softSectionLabel}>{section.label}</Text>
                    <Text style={styles.body}>{section.body}</Text>
                  </View>
                ))}
                {open.answer.action ? (
                  <CtaButton
                    label={open.answer.action.ctaLabel}
                    variant="braise"
                    onPress={() => {
                      const action = open.answer.action;
                      close();
                      if (action) onAction(action);
                    }}
                  />
                ) : null}
                <PressableClean style={styles.softClose} onPress={close} pressedOpacity={0.9}>
                  <Text style={styles.softCloseTxt}>Fermer</Text>
                </PressableClean>
              </ScrollView>
            </SurfaceCard>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  head: { gap: 4 },
  headRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  countdown: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accent },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  sub: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  tabs: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInteractive,
  },
  tab: {
    flex: 1,
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    borderRadius: radius.pill,
  },
  tabOn: { backgroundColor: colors.surfaceElevated },
  tabTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textPrimary },
  tabTxtOn: { fontFamily: fonts.sansSemiBold, color: colors.accent },
  pane: { gap: spacing.md },
  nextCard: { gap: spacing.sm },
  nextTitle: { fontFamily: fonts.displaySemiBold, fontSize: 20, lineHeight: 25, color: colors.textPrimary },
  body: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  consequence: { fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 18, color: colors.warning },
  block: { gap: spacing.sm },
  roleTitle: { fontFamily: fonts.displaySemiBold, fontSize: 17, lineHeight: 22, color: colors.textPrimary },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  readyPct: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.accent },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceInteractive, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
  missing: { gap: 2 },
  missingItem: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  muted: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  riskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  riskDot: { width: 8, height: 8, borderRadius: 4 },
  riskLevel: { fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase' },
  flex: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  rowSub: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accent },
  kpis: { flexDirection: 'row', gap: spacing.sm },
  kpi: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceInteractive,
  },
  kpiValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: colors.textPrimary },
  kpiLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  lesson: { gap: 2, paddingLeft: spacing.sm, borderLeftWidth: 2, borderLeftColor: colors.accent },
  timelineRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  timelineDot: { width: 6, height: 6, borderRadius: 3, marginTop: 6, backgroundColor: colors.goldSoft },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pillTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  pillOn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  pillOnTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textOnAccent },
  input: {
    minHeight: 42,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 8,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  roleCard: { gap: spacing.sm },
  groupHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  groupIndex: {
    marginTop: 4,
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    color: colors.accent,
  },
  groupReco: {
    marginTop: 4,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.accent,
  },
  countPill: {
    minWidth: 26,
    height: 26,
    marginTop: 2,
    paddingHorizontal: 8,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
  countTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  typeBlock: {
    gap: 8,
    padding: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  remindSplit: {
    paddingTop: spacing.lg,
    marginTop: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.sm,
  },
  remindList: { gap: spacing.md },
  remindGroup: { gap: spacing.sm },
  remindGroupTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  remindCard: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  remindRail: { width: 3 },
  remindBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  remindTag: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textMuted,
    marginBottom: 2,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
  form: { gap: spacing.sm },
  whenRow: { flexDirection: 'row', gap: spacing.sm },
  whenField: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fieldLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.textMuted,
  },
  fieldValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  modalSheet: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
    gap: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  askList: { gap: 8 },
  askRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    minHeight: 48,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  askTxt: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  askWhy: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 16, color: colors.textMuted, marginTop: 2 },
  askDot: { width: 8, height: 8, borderRadius: 4, marginTop: 6 },
  askAlert: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  softBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(12, 10, 9, 0.45)',
  },
  softSheet: {
    maxHeight: '88%',
    width: '100%',
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    padding: 0,
  },
  softBody: {
    gap: spacing.md,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  softLead: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  softSection: {
    gap: 4,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  softSectionLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  softKicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.accent,
  },
  softQ: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  softClose: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  softCloseTxt: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.textSecondary },
}));
