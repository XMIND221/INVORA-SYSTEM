import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import { Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { VoraxSection } from '@/components/vorax/VoraxSection';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { useVoraxIq } from '@/hooks/useVoraxIq';
import { hapticLight, hapticSelection } from '@/lib/haptics';
import { familyLabel } from '@/lib/vorax-iq/engine';
import type { VoraxBriefing, VoraxTask, VoraxTaskKind } from '@/lib/vorax-iq/types';

type Vorax = ReturnType<typeof useVoraxIq>;

const KIND_LABEL: Record<VoraxTaskKind, string> = {
  system: 'INVORA',
  playbook: 'Playbook',
  custom: 'Perso',
};

function formatDay(d: Date): string {
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function dueLabel(t: VoraxTask): string | null {
  if (t.overdue) return 'En retard';
  if (t.dueAt) return `Avant le ${formatDay(t.dueAt)}`;
  return null;
}

function railColor(t: VoraxTask): string {
  if (t.done) return colors.success;
  if (t.overdue) return colors.danger;
  if (t.blockedBy) return colors.warning;
  if (t.kind === 'system') return colors.goldSoft;
  if (t.kind === 'playbook') return colors.accent;
  return colors.textMuted;
}

export function VoraxPlanBoard({
  briefing,
  vorax,
  onOpen,
}: {
  briefing: VoraxBriefing;
  vorax: Vorax;
  onOpen: (route: string) => void;
}) {
  useTheme();
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [notes, setNotes] = useState(vorax.memory.notes);
  const [showDone, setShowDone] = useState(false);
  const [showDismissed, setShowDismissed] = useState(false);

  const tasks = briefing.tasks;
  const now = tasks.filter((t) => t.state === 'accepted' && !t.done && !t.blockedBy);
  const waiting = tasks.filter((t) => t.state === 'accepted' && !t.done && t.blockedBy);
  const done = tasks.filter((t) => t.done);
  const dismissed = tasks.filter((t) => t.state === 'dismissed');
  const titleOf = (id: string | null) => tasks.find((t) => t.id === id)?.title ?? '';
  const pct = briefing.readiness.pct;
  const openCount = now.length + waiting.length;

  function toggle(t: VoraxTask) {
    hapticSelection();
    if (t.kind === 'custom') vorax.toggleCustomTask(t.id);
    else if (t.kind === 'playbook') vorax.decide(t.id, t.done ? 'accepted' : 'done', t.title);
  }

  function commitEdit(t: VoraxTask) {
    if (editText.trim()) vorax.renameTask(t.id, editText);
    setEditing(null);
  }

  function addDraft() {
    const clean = draft.trim();
    if (!clean) return;
    hapticLight();
    vorax.addCustomTask(clean);
    setDraft('');
  }

  return (
    <View style={styles.pane}>
      <SurfaceCard elevated hairline style={styles.board}>
        <View style={styles.boardHead}>
          <View style={styles.flex}>
            <Text style={styles.kicker}>Plan d’action</Text>
            <Text style={styles.boardTitle}>{familyLabel(briefing.family)}</Text>
          </View>
          <View style={styles.pctWrap}>
            <Text style={styles.pct}>{pct == null ? '—' : `${pct}`}</Text>
            {pct != null ? <Text style={styles.pctUnit}>%</Text> : null}
          </View>
        </View>
        <View style={styles.track}>
          <LinearGradient
            colors={[colors.accent, colors.goldSoft]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.fill, { width: `${pct ?? 0}%` }]}
          />
        </View>
        <View style={styles.kpis}>
          <Kpi value={openCount} label="À corriger" accent={openCount > 0} />
          <Kpi value={done.length} label="En ordre" />
        </View>
        <Text style={styles.boardHint}>
          {briefing.countdown ? `${briefing.phaseLabel} · ${briefing.countdown}. ` : ''}
          Seulement ce que l’événement montre : lieu oublié, photo de couverture inchangée, invitations. Aucune proposition inventée.
        </Text>
      </SurfaceCard>

      <VoraxSection
        step={1}
        title="Vu dans l’événement"
        hint="Oublis réels : lieu, photo, accès, envois. Ouvrez l’écran pour corriger."
        count={now.length}
      >
        {now.length === 0 ? (
          <Text style={styles.muted}>Rien à faire pour l’instant.</Text>
        ) : (
          now.map((t, i) => (
            <TaskCard
              key={t.id}
              task={t}
              index={i + 1}
              priority={i === 0}
              due={dueLabel(t)}
              blockedLabel={null}
              editing={editing === t.id}
              editText={editText}
              onEditText={setEditText}
              onCommitEdit={() => commitEdit(t)}
              onToggle={() => toggle(t)}
              onOpen={t.route ? () => onOpen(t.route!) : undefined}
            />
          ))
        )}
      </VoraxSection>

      {waiting.length > 0 ? (
        <VoraxSection
          step={3}
          title="En attente d’une autre étape"
          hint="Ces tâches se débloquent dès que l’étape précédente est faite."
          count={waiting.length}
        >
          {waiting.map((t, i) => (
            <TaskCard
              key={t.id}
              task={t}
              index={i + 1}
              priority={false}
              due={dueLabel(t)}
              blockedLabel={`Après : ${titleOf(t.blockedBy)}`}
              editing={editing === t.id}
              editText={editText}
              onEditText={setEditText}
              onCommitEdit={() => commitEdit(t)}
              onToggle={() => toggle(t)}
              onOpen={t.route ? () => onOpen(t.route!) : undefined}
            />
          ))}
        </VoraxSection>
      ) : null}

      <View style={styles.composer}>
        <InvoraIon name="add" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.composerInput, styles.flex]}
          value={draft}
          onChangeText={setDraft}
          placeholder="Ajouter une tâche personnelle"
          placeholderTextColor={colors.textMuted}
          onSubmitEditing={addDraft}
          returnKeyType="done"
        />
        <PressableClean
          style={[styles.composerGo, !draft.trim() && styles.composerGoOff]}
          onPress={addDraft}
          disabled={!draft.trim()}
          pressedOpacity={0.9}
          accessibilityLabel="Ajouter"
        >
          <InvoraIon name="arrow-forward" size={16} color={draft.trim() ? colors.textOnAccent : colors.textMuted} />
        </PressableClean>
      </View>

      {done.length > 0 ? (
        <Fold
          title="Fait"
          hint="Déjà vérifié ou coché. Touchez pour rouvrir la liste."
          count={done.length}
          open={showDone}
          onToggle={() => {
            hapticSelection();
            setShowDone((v) => !v);
          }}
        >
          {done.map((t) => (
            <TaskCard
              key={t.id}
              task={t}
              due={null}
              blockedLabel={null}
              editing={editing === t.id}
              editText={editText}
              onEditText={setEditText}
              onCommitEdit={() => commitEdit(t)}
              onToggle={() => toggle(t)}
            />
          ))}
        </Fold>
      ) : null}

      {dismissed.length > 0 ? (
        <Fold
          title="Écartés"
          hint="Propositions refusées. Vous pouvez les reprendre."
          count={dismissed.length}
          open={showDismissed}
          onToggle={() => {
            hapticSelection();
            setShowDismissed((v) => !v);
          }}
        >
          {dismissed.map((t) => (
            <View key={t.id} style={styles.dismissedRow}>
              <Text style={[styles.dismissedTitle, styles.flex]}>{t.title}</Text>
              <PressableClean onPress={() => vorax.decide(t.id, 'accepted', t.title)} hitSlop={8}>
                <Text style={styles.link}>Reprendre</Text>
              </PressableClean>
            </View>
          ))}
        </Fold>
      ) : null}

      <VoraxSection title="Note libre" hint="Ce que VORAX IQ ne peut pas deviner.">
      <SurfaceCard style={styles.notesCard}>
        <TextInput
          style={styles.notes}
          value={notes}
          onChangeText={setNotes}
          onBlur={() => vorax.setNotes(notes)}
          placeholder="Ce que VORAX IQ ne peut pas deviner…"
          placeholderTextColor={colors.textMuted}
          multiline
        />
      </SurfaceCard>
      </VoraxSection>
    </View>
  );
}

function Kpi({ value, label, accent }: { value: number; label: string; accent?: boolean }) {
  return (
    <View style={styles.kpi}>
      <Text style={[styles.kpiValue, accent && styles.kpiAccent]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </View>
  );
}

function Fold({
  title,
  hint,
  count,
  open,
  onToggle,
  children,
}: {
  title: string;
  hint: string;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <PressableClean style={styles.sectionHead} onPress={onToggle} pressedOpacity={0.9} accessibilityRole="button">
        <View style={styles.flex}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {!open ? <Text style={styles.sectionHint}>{hint}</Text> : null}
        </View>
        <View style={styles.countPill}>
          <Text style={styles.countTxt}>{count}</Text>
        </View>
        <InvoraIon name={open ? 'chevron-up-outline' : 'chevron-down-outline'} size={18} color={colors.textPrimary} />
      </PressableClean>
      {open ? children : null}
    </View>
  );
}

function TaskCard({
  task,
  index,
  priority,
  due,
  blockedLabel,
  editing,
  editText,
  onEditText,
  onCommitEdit,
  onToggle,
  onOpen,
}: {
  task: VoraxTask;
  index?: number;
  priority?: boolean;
  due: string | null;
  blockedLabel: string | null;
  editing: boolean;
  editText: string;
  onEditText: (v: string) => void;
  onCommitEdit: () => void;
  onToggle: () => void;
  onOpen?: () => void;
}) {
  const checkable = task.kind !== 'system';
  const overdue = Boolean(due && task.overdue && !task.done);

  return (
    <View style={[styles.card, task.done && styles.cardDone, task.blockedBy && !task.done && styles.cardWait]}>
      <View style={[styles.rail, { backgroundColor: railColor(task) }]} />
      <View style={styles.cardBody}>
        {index != null || priority ? (
          <View style={styles.metaRow}>
            {index != null ? <Text style={styles.index}>{pad(index)}</Text> : null}
            {priority ? <Text style={styles.priority}>Priorité</Text> : null}
            {task.blockedBy ? <Text style={styles.waitChip}>En attente</Text> : null}
          </View>
        ) : null}

        <View style={styles.taskMain}>
          <PressableClean
            style={[styles.check, task.done && styles.checkOn]}
            onPress={() => (checkable ? onToggle() : onOpen?.())}
            pressedOpacity={0.85}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: task.done }}
          >
            {task.done ? <InvoraIon name="checkmark" size={13} color={colors.textOnAccent} /> : null}
          </PressableClean>
          <View style={styles.flex}>
            {editing ? (
              <TextInput
                style={styles.input}
                value={editText}
                onChangeText={onEditText}
                autoFocus
                onSubmitEditing={onCommitEdit}
                onBlur={onCommitEdit}
              />
            ) : (
              <Text style={[styles.taskTitle, task.done && styles.doneTxt]}>{task.title}</Text>
            )}
            <Text style={styles.why}>{blockedLabel ?? task.why}</Text>
            <View style={styles.chips}>
              <Text style={styles.kind}>{KIND_LABEL[task.kind]}</Text>
              {task.autoDone ? <Text style={styles.kind}>Vérifié</Text> : null}
              {task.kind === 'system' && !task.done ? <Text style={styles.kind}>Suivi auto</Text> : null}
              {due && !task.done ? <Text style={[styles.kind, overdue && styles.kindLate]}>{due}</Text> : null}
            </View>
          </View>
          {onOpen && !task.done ? (
            <PressableClean style={styles.openBtn} onPress={onOpen} pressedOpacity={0.85} hitSlop={6}>
              <Text style={styles.openTxt}>Ouvrir</Text>
              <InvoraIon name="chevron-forward" size={14} color={colors.accent} />
            </PressableClean>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  pane: { gap: spacing.md },
  flex: { flex: 1, minWidth: 0 },
  board: { gap: spacing.sm },
  boardHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: spacing.sm },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.accent,
  },
  boardTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: colors.textPrimary,
    marginTop: 2,
  },
  pctWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  pct: { fontFamily: fonts.displaySemiBold, fontSize: 28, lineHeight: 32, color: colors.accent },
  pctUnit: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.accent, marginBottom: 4 },
  track: { height: 4, borderRadius: 2, backgroundColor: colors.surfaceInteractive, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  kpis: { flexDirection: 'row', gap: spacing.sm },
  kpi: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceInteractive,
  },
  kpiValue: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: colors.textPrimary },
  kpiAccent: { color: colors.accent },
  kpiLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted, marginTop: 1 },
  boardHint: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted },
  section: { gap: spacing.sm },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  step: {
    marginTop: 4,
    fontFamily: fonts.monoMedium,
    fontSize: 12,
    letterSpacing: 0.8,
    color: colors.accent,
  },
  sectionTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  sectionHint: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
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
  muted: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  card: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    overflow: 'hidden',
  },
  cardDone: { backgroundColor: colors.surface, opacity: 0.78 },
  cardWait: { backgroundColor: colors.surface },
  rail: { width: 3 },
  cardBody: { flex: 1, paddingVertical: 12, paddingHorizontal: 12, gap: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  index: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  priority: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.accent,
  },
  waitChip: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.warning,
  },
  taskMain: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  check: {
    width: 22,
    height: 22,
    marginTop: 1,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  taskTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, lineHeight: 20, color: colors.textPrimary },
  doneTxt: { color: colors.textMuted, textDecorationLine: 'line-through' },
  why: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textMuted, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  kind: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textSecondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInteractive,
    overflow: 'hidden',
  },
  kindLate: { color: colors.danger, backgroundColor: colors.accentSubtle },
  openBtn: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 2 },
  openTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.accent },
  proposal: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  proposalBody: { flex: 1, padding: 14, gap: 8 },
  due: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  cta: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  ctaTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textOnAccent },
  ghost: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  ghostTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
  },
  composerInput: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
    paddingVertical: 8,
  },
  composerGo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accent,
  },
  composerGoOff: { backgroundColor: colors.surfaceInteractive },
  dismissedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  dismissedTitle: { fontFamily: fonts.sans, fontSize: 13, color: colors.textMuted },
  link: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accent },
  notesCard: { gap: spacing.sm },
  notes: {
    minHeight: 96,
    textAlignVertical: 'top',
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
    padding: 0,
  },
  input: {
    minHeight: 40,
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
}));
