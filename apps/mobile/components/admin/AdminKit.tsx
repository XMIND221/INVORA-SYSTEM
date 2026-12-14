import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ActivityIndicator, Modal, ScrollView, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { hapticSelection } from '@/lib/haptics';

/* ------------------------------------------------------------------ */
/* Formats                                                             */
/* ------------------------------------------------------------------ */

export function fmtInt(value: unknown): string {
  const v = Number(value ?? 0);
  return Number.isFinite(v) ? Math.round(v).toLocaleString('fr-FR') : '0';
}

export function fmtFcfa(value: unknown): string {
  return `${fmtInt(value)} F`;
}

export function fmtDate(value: unknown, withTime = false): string {
  if (!value) return '—';
  const d = new Date(String(value));
  if (Number.isNaN(d.getTime())) return '—';
  return withTime
    ? d.toLocaleString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function str(row: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = row[key];
    if (value != null && String(value).trim()) return String(value).trim();
  }
  return '';
}

export type Tone = 'gold' | 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const STATUS: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Actif', tone: 'success' },
  suspended: { label: 'Suspendu', tone: 'danger' },
  deleted: { label: 'Supprimé', tone: 'neutral' },
  pending: { label: 'En attente', tone: 'warning' },
  approved: { label: 'Validé', tone: 'success' },
  rejected: { label: 'Rejeté', tone: 'danger' },
  cancelled: { label: 'Annulé', tone: 'neutral' },
  completed: { label: 'Encaissé', tone: 'success' },
  processing: { label: 'En cours', tone: 'warning' },
  failed: { label: 'Échoué', tone: 'danger' },
  expired: { label: 'Expiré', tone: 'neutral' },
  paid: { label: 'Payé', tone: 'success' },
  refunded: { label: 'Remboursé', tone: 'info' },
  requested: { label: 'Demandé', tone: 'warning' },
  reviewing: { label: 'À payer', tone: 'gold' },
  open: { label: 'Ouverte', tone: 'warning' },
  in_progress: { label: 'En cours', tone: 'gold' },
  resolved: { label: 'Résolue', tone: 'success' },
  closed: { label: 'Clôturée', tone: 'neutral' },
  draft: { label: 'Brouillon', tone: 'neutral' },
  scheduled: { label: 'Programmé', tone: 'info' },
  published: { label: 'Publié', tone: 'success' },
  live: { label: 'En direct', tone: 'gold' },
  ended: { label: 'Terminé', tone: 'neutral' },
  archived: { label: 'Archivé', tone: 'neutral' },
  sent: { label: 'Envoyé', tone: 'success' },
  delivered: { label: 'Délivré', tone: 'success' },
  queued: { label: 'En file', tone: 'warning' },
  urgent: { label: 'Urgent', tone: 'danger' },
  high: { label: 'Haute', tone: 'warning' },
  normal: { label: 'Normale', tone: 'neutral' },
  low: { label: 'Basse', tone: 'neutral' },
  critical: { label: 'Critique', tone: 'danger' },
  warning: { label: 'Alerte', tone: 'warning' },
  info: { label: 'Info', tone: 'info' },
};

export function statusOf(raw: unknown): { label: string; tone: Tone } {
  const key = String(raw ?? '').toLowerCase();
  return STATUS[key] ?? { label: key ? key.replace(/_/g, ' ') : '—', tone: 'neutral' };
}

function toneColor(tone: Tone): string {
  switch (tone) {
    case 'gold':
      return colors.gold;
    case 'success':
      return colors.success;
    case 'warning':
      return colors.warning;
    case 'danger':
      return colors.error;
    case 'info':
      return colors.info;
    default:
      return colors.textSecondary;
  }
}

/* ------------------------------------------------------------------ */
/* Chargement de données                                               */
/* ------------------------------------------------------------------ */

export type AdminLoad<T> = {
  data: T | null;
  error: string | null;
  loading: boolean;
  reload: () => Promise<void>;
};

/** Charge des données serveur ; ignore les réponses obsolètes quand les dépendances changent. */
export function useAdminLoad<T>(
  loader: () => Promise<T>,
  deps: unknown[],
  options?: { keepPrevious?: boolean },
): AdminLoad<T> {
  const keepPrevious = options?.keepPrevious ?? false;
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const gen = useRef(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const reload = useCallback(async () => {
    const id = ++gen.current;
    setLoading(true);
    setError(null);
    try {
      const next = await loaderRef.current();
      if (id !== gen.current) return;
      setData(next);
    } catch (err) {
      if (id !== gen.current) return;
      setError(err instanceof Error ? err.message : 'Chargement impossible.');
    } finally {
      if (id === gen.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!keepPrevious) setData(null);
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading, reload };
}

/** Recharge après un délai de frappe (recherche). */
export function useDebounced<T>(value: T, delay = 350): T {
  const [out, setOut] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setOut(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return out;
}

/* ------------------------------------------------------------------ */
/* Confirmation et retours                                             */
/* ------------------------------------------------------------------ */

export type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  input?: {
    label: string;
    placeholder?: string;
    required?: boolean;
    minLength?: number;
    initial?: string;
  };
};

type ConfirmState = ConfirmOptions & { resolve: (value: string | null) => void };
type NoticeState = { title: string; message: string; tone: 'success' | 'danger' };

type AdminCtx = {
  /** Renvoie le texte saisi (chaîne vide sans champ) si confirmé, sinon null. */
  confirm: (opts: ConfirmOptions) => Promise<string | null>;
  notify: (notice: NoticeState) => void;
  /** Confirme, exécute, signale le résultat et rafraîchit les compteurs. */
  act: (opts: ConfirmOptions & { success: string; run: (text: string) => Promise<void> }) => Promise<boolean>;
  busy: boolean;
  countersVersion: number;
  bumpCounters: () => void;
};

const Ctx = createContext<AdminCtx | null>(null);

export function useAdmin(): AdminCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdmin doit être utilisé dans AdminProvider.');
  return ctx;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  useTheme();
  const [pending, setPending] = useState<ConfirmState | null>(null);
  const [text, setText] = useState('');
  const [notice, setNotice] = useState<NoticeState | null>(null);
  const [busy, setBusy] = useState(false);
  const [countersVersion, setCountersVersion] = useState(0);

  const confirm = useCallback(
    (opts: ConfirmOptions) =>
      new Promise<string | null>((resolve) => {
        setText(opts.input?.initial ?? '');
        setPending({ ...opts, resolve });
      }),
    [],
  );

  const notify = useCallback((next: NoticeState) => setNotice(next), []);
  const bumpCounters = useCallback(() => setCountersVersion((v) => v + 1), []);

  const act = useCallback<AdminCtx['act']>(
    async ({ success, run, ...opts }) => {
      const answer = await confirm(opts);
      if (answer == null) return false;
      setBusy(true);
      try {
        await run(answer);
        setNotice({ title: 'C’est fait', message: success, tone: 'success' });
        setCountersVersion((v) => v + 1);
        return true;
      } catch (err) {
        setNotice({
          title: 'Action impossible',
          message: err instanceof Error ? err.message : 'Erreur inconnue.',
          tone: 'danger',
        });
        return false;
      } finally {
        setBusy(false);
      }
    },
    [confirm],
  );

  const value = useMemo(
    () => ({ confirm, notify, act, busy, countersVersion, bumpCounters }),
    [confirm, notify, act, busy, countersVersion, bumpCounters],
  );

  const input = pending?.input;
  const trimmed = text.trim();
  const invalid =
    !!input &&
    ((input.required && trimmed.length === 0) || (input.minLength != null && trimmed.length < input.minLength));

  function close(result: string | null) {
    pending?.resolve(result);
    setPending(null);
  }

  return (
    <Ctx.Provider value={value}>
      {children}
      <Modal visible={pending != null} transparent animationType="fade" onRequestClose={() => close(null)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Text style={styles.dialogTitle}>{pending?.title}</Text>
            {pending?.message ? <Text style={styles.dialogCopy}>{pending.message}</Text> : null}
            {input ? (
              <View style={{ gap: 6 }}>
                <Text style={styles.inputLabel}>{input.label}</Text>
                <TextInput
                  value={text}
                  onChangeText={setText}
                  placeholder={input.placeholder}
                  placeholderTextColor={colors.textMuted}
                  multiline
                  style={[styles.input, styles.inputMulti]}
                  autoFocus
                />
                {input.minLength ? (
                  <Text style={styles.hint}>Au moins {input.minLength} caractères.</Text>
                ) : null}
              </View>
            ) : null}
            <View style={styles.dialogActions}>
              <AdminButton label="Annuler" tone="ghost" onPress={() => close(null)} />
              <AdminButton
                label={pending?.confirmLabel ?? 'Confirmer'}
                tone={pending?.tone === 'danger' ? 'danger' : 'primary'}
                disabled={invalid}
                onPress={() => close(input ? trimmed : '')}
              />
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={notice != null} transparent animationType="fade" onRequestClose={() => setNotice(null)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <View style={styles.noticeHead}>
              <InvoraIon
                name={notice?.tone === 'danger' ? 'alert-circle-outline' : 'checkmark-circle-outline'}
                size={22}
                color={notice?.tone === 'danger' ? colors.error : colors.success}
              />
              <Text style={styles.dialogTitle}>{notice?.title}</Text>
            </View>
            <Text style={styles.dialogCopy}>{notice?.message}</Text>
            <View style={styles.dialogActions}>
              <AdminButton label="Fermer" tone="primary" onPress={() => setNotice(null)} />
            </View>
          </View>
        </View>
      </Modal>
      {busy ? (
        <View style={styles.busy} pointerEvents="auto">
          <ActivityIndicator color={colors.gold} size="large" />
        </View>
      ) : null}
    </Ctx.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Éléments visuels                                                    */
/* ------------------------------------------------------------------ */

export function AdminButton({
  label,
  onPress,
  tone = 'primary',
  icon,
  disabled,
}: {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'ghost' | 'danger' | 'success';
  icon?: string;
  disabled?: boolean;
}) {
  useTheme();
  const box =
    tone === 'primary'
      ? styles.btnPrimary
      : tone === 'danger'
        ? styles.btnDanger
        : tone === 'success'
          ? styles.btnSuccess
          : styles.btnGhost;
  const textStyle =
    tone === 'primary'
      ? styles.btnPrimaryText
      : tone === 'danger'
        ? styles.btnDangerText
        : tone === 'success'
          ? styles.btnSuccessText
          : styles.btnGhostText;
  const iconColor =
    tone === 'primary'
      ? colors.background
      : tone === 'danger'
        ? colors.error
        : tone === 'success'
          ? colors.success
          : colors.textPrimary;
  return (
    <PressableClean
      style={[styles.btn, box, disabled && styles.btnDisabled]}
      pressedOpacity={0.85}
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
    >
      {icon ? <InvoraIon name={icon as never} size={15} color={iconColor} /> : null}
      <Text style={textStyle}>{label}</Text>
    </PressableClean>
  );
}

export function AdminStatus({ value, label, tone }: { value?: unknown; label?: string; tone?: Tone }) {
  useTheme();
  const resolved = value !== undefined ? statusOf(value) : { label: label ?? '—', tone: tone ?? 'neutral' };
  const color = toneColor(tone ?? resolved.tone);
  return (
    <View style={[styles.pill, { borderColor: `${color}66`, backgroundColor: `${color}1A` }]}>
      <Text style={[styles.pillText, { color }]}>{label ?? resolved.label}</Text>
    </View>
  );
}

export type Kpi = { label: string; value: string; tone?: Tone; hint?: string; onPress?: () => void };

export function AdminKpis({ items, columns = 2 }: { items: Kpi[]; columns?: 2 | 3 }) {
  useTheme();
  return (
    <View style={styles.kpis}>
      {items.map((item) => {
        const accent = item.tone ? toneColor(item.tone) : colors.textPrimary;
        const body = (
          <>
            <Text style={[styles.kpiValue, { color: accent }]} numberOfLines={1} adjustsFontSizeToFit>
              {item.value}
            </Text>
            <Text style={styles.kpiLabel}>{item.label}</Text>
            {item.hint ? <Text style={styles.kpiHint}>{item.hint}</Text> : null}
          </>
        );
        const style = [styles.kpi, columns === 3 ? styles.kpi3 : styles.kpi2];
        return item.onPress ? (
          <PressableClean
            key={item.label}
            style={[style, styles.kpiPressable]}
            pressedOpacity={0.85}
            onPress={item.onPress}
            accessibilityRole="button"
            accessibilityLabel={`${item.label} : ${item.value}`}
          >
            {body}
          </PressableClean>
        ) : (
          <View key={item.label} style={style}>
            {body}
          </View>
        );
      })}
    </View>
  );
}

export type Segment<T extends string> = { id: T; label: string; count?: number | null; alert?: boolean };

/** Filtres d’état avec compteur, sous un module. */
export function AdminSegments<T extends string>({
  items,
  value,
  onChange,
}: {
  items: Segment<T>[];
  value: T;
  onChange: (id: T) => void;
}) {
  useTheme();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.segments}
      style={{ flexGrow: 0 }}
      keyboardShouldPersistTaps="handled"
    >
      {items.map((item) => {
        const on = item.id === value;
        return (
          <PressableClean
            key={item.id}
            style={[styles.segment, on && styles.segmentOn]}
            pressedOpacity={0.85}
            onPress={() => {
              if (on) return;
              hapticSelection();
              onChange(item.id);
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={item.count != null ? `${item.label}, ${item.count}` : item.label}
          >
            <Text style={[styles.segmentLabel, on && styles.segmentLabelOn]}>{item.label}</Text>
            {item.count != null ? (
              <View style={[styles.count, item.alert && item.count > 0 && styles.countAlert]}>
                <Text style={[styles.countText, item.alert && item.count > 0 && styles.countTextAlert]}>
                  {item.count > 999 ? '999+' : item.count}
                </Text>
              </View>
            ) : null}
          </PressableClean>
        );
      })}
    </ScrollView>
  );
}

export function AdminSearch({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
}) {
  useTheme();
  return (
    <View style={styles.search}>
      <InvoraIon name="search-outline" size={16} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        style={styles.searchInput}
        autoCapitalize="none"
        autoCorrect={false}
        accessibilityLabel={placeholder}
      />
      {value ? (
        <PressableClean onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel="Effacer la recherche">
          <InvoraIon name="close-circle" size={16} color={colors.textMuted} />
        </PressableClean>
      ) : null}
    </View>
  );
}

export function AdminSectionTitle({ title, hint, right }: { title: string; hint?: string; right?: ReactNode }) {
  useTheme();
  return (
    <View style={styles.sectionHead}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function AdminLoading({ label = 'Chargement…' }: { label?: string }) {
  useTheme();
  return (
    <View style={styles.state}>
      <ActivityIndicator color={colors.gold} />
      <Text style={styles.stateCopy}>{label}</Text>
    </View>
  );
}

export function AdminError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  useTheme();
  return (
    <View style={[styles.state, styles.stateError]}>
      <InvoraIon name="cloud-offline-outline" size={22} color={colors.error} />
      <Text style={styles.stateTitle}>Impossible de charger ces données</Text>
      <Text style={styles.stateCopy}>{message}</Text>
      {onRetry ? <AdminButton label="Réessayer" tone="ghost" icon="refresh" onPress={onRetry} /> : null}
    </View>
  );
}

export function AdminEmpty({ title, hint, icon = 'file-tray-outline' }: { title: string; hint?: string; icon?: string }) {
  useTheme();
  return (
    <View style={styles.state}>
      <InvoraIon name={icon as never} size={22} color={colors.textMuted} />
      <Text style={styles.stateTitle}>{title}</Text>
      {hint ? <Text style={styles.stateCopy}>{hint}</Text> : null}
    </View>
  );
}

/** Rend l’état d’un chargement : chargement, erreur, vide ou contenu. */
export function AdminAsync<T>({
  load,
  empty,
  isEmpty,
  children,
}: {
  load: AdminLoad<T>;
  empty?: { title: string; hint?: string; icon?: string };
  isEmpty?: (data: T) => boolean;
  children: (data: T) => ReactNode;
}) {
  if (load.error) return <AdminError message={load.error} onRetry={() => void load.reload()} />;
  if (load.data == null) return <AdminLoading />;
  if (empty && isEmpty?.(load.data)) return <AdminEmpty {...empty} />;
  return <>{children(load.data)}</>;
}

export function AdminItem({
  title,
  subtitle,
  status,
  lines,
  children,
  onPress,
}: {
  title: string;
  subtitle?: string;
  status?: ReactNode;
  lines?: (string | null | undefined | false)[];
  children?: ReactNode;
  onPress?: () => void;
}) {
  useTheme();
  const content = (
    <>
      <View style={styles.itemHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.itemTitle} numberOfLines={2}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={styles.itemSub} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {status}
      </View>
      {lines?.filter(Boolean).map((line, index) => (
        <Text key={`${index}-${String(line)}`} style={styles.itemLine}>
          {line}
        </Text>
      ))}
      {children ? <View style={styles.itemActions}>{children}</View> : null}
    </>
  );
  return onPress ? (
    <PressableClean style={styles.item} pressedOpacity={0.9} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      {content}
    </PressableClean>
  ) : (
    <View style={styles.item}>{content}</View>
  );
}

export function AdminCard({ title, hint, children }: { title?: string; hint?: string; children: ReactNode }) {
  useTheme();
  return (
    <View style={styles.card}>
      {title ? <Text style={styles.cardTitle}>{title}</Text> : null}
      {hint ? <Text style={styles.sectionHint}>{hint}</Text> : null}
      {children}
    </View>
  );
}

export function AdminCountRows({ rows }: { rows: { label: string; value: number; tone?: Tone }[] }) {
  useTheme();
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (rows.length === 0) return <Text style={styles.sectionHint}>Aucune donnée enregistrée.</Text>;
  return (
    <View style={{ gap: 10 }}>
      {rows.map((row) => (
        <View key={row.label} style={{ gap: 4 }}>
          <View style={styles.countRowHead}>
            <Text style={styles.itemLine}>{row.label}</Text>
            <Text style={styles.countRowValue}>{fmtInt(row.value)}</Text>
          </View>
          <View style={styles.bar}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.max(2, (row.value / max) * 100)}%`, backgroundColor: toneColor(row.tone ?? 'gold') },
              ]}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.35)',
  },
  dialogTitle: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.textPrimary, flexShrink: 1 },
  dialogCopy: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textSecondary },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: spacing.sm },
  noticeHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  inputLabel: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  inputMulti: { minHeight: 96, textAlignVertical: 'top' },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  busy: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  btnPrimary: { backgroundColor: colors.gold, borderColor: colors.gold },
  btnPrimaryText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.background },
  btnGhost: { backgroundColor: 'transparent', borderColor: colors.borderStrong },
  btnGhostText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  btnDanger: { backgroundColor: 'rgba(239,68,68,0.08)', borderColor: 'rgba(239,68,68,0.45)' },
  btnDangerText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.error },
  btnSuccess: { backgroundColor: 'rgba(52,211,153,0.08)', borderColor: 'rgba(52,211,153,0.45)' },
  btnSuccessText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.success },
  btnDisabled: { opacity: 0.4 },
  pill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  pillText: { fontFamily: fonts.sansSemiBold, fontSize: 11, letterSpacing: 0.3 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  kpi: {
    flexGrow: 1,
    gap: 2,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  kpi2: { flexBasis: '46%' },
  kpi3: { flexBasis: '30%' },
  kpiPressable: { borderColor: 'rgba(157,136,230,0.35)' },
  kpiValue: { fontFamily: fonts.sansBold, fontSize: 22 },
  kpiLabel: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.textSecondary },
  kpiHint: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  segments: { flexDirection: 'row', gap: 6, paddingRight: spacing.sm },
  segment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  segmentOn: { borderColor: 'rgba(157,136,230,0.6)', backgroundColor: 'rgba(157,136,230,0.12)' },
  segmentLabel: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary },
  segmentLabelOn: { fontFamily: fonts.sansSemiBold, color: colors.gold },
  count: {
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceInteractive,
    alignItems: 'center',
  },
  countAlert: { backgroundColor: colors.gold },
  countText: { fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.textSecondary },
  countTextAlert: { color: colors.background },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
  },
  sectionHead: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, marginTop: spacing.sm },
  sectionTitle: { fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.textPrimary },
  sectionHint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  state: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
  },
  stateError: { borderColor: 'rgba(239,68,68,0.4)', borderStyle: 'solid' },
  stateTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary, textAlign: 'center' },
  stateCopy: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary, textAlign: 'center' },
  item: {
    gap: 6,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  itemTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  itemSub: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  itemLine: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  itemActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  card: {
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  countRowHead: { flexDirection: 'row', justifyContent: 'space-between' },
  countRowValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceInteractive, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: 3 },
}));
