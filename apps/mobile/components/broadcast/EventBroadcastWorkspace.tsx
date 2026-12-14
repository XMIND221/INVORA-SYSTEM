import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SegmentedControl } from '@/components/ux/SegmentedControl';
import { TextField } from '@/components/ux/TextField';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  BROADCAST_TEMPLATES,
  previewEventBroadcast,
  sendEventBroadcast,
  type BroadcastAudience,
  type BroadcastResult,
  type BroadcastTemplate,
} from '@/services/message-wallet.service';
import { CardBrandWatermark } from '@/components/ux/CardBrandWatermark';

const AUDIENCES: { value: BroadcastAudience; label: string }[] = [
  { value: 'all', label: 'Tous les invités' },
  { value: 'not_arrived', label: 'Pas encore arrivés' },
];

const TEMPLATE_ICON: Record<BroadcastTemplate, InvoraIconName> = {
  starting_soon: 'flash',
  time_change: 'time',
  place_change: 'location',
  cancellation: 'close-circle',
  info: 'chatbubble',
};

const TEMPLATE_LABEL: Record<BroadcastTemplate, string> = Object.fromEntries(
  BROADCAST_TEMPLATES.map((t) => [t.id, t.label]),
) as Record<BroadcastTemplate, string>;

/** Même composition que le serveur (send_event_broadcast) : l'aperçu = ce que reçoit l'invité. */
function composeMessage(template: BroadcastTemplate, raw: string, placeholder: string): string {
  const clean = raw.trim().replace(/\s+/g, ' ');
  const v = clean || placeholder;
  switch (template) {
    case 'time_change':
      return `Changement d’horaire : l’événement aura lieu ${v}.`;
    case 'place_change':
      return `Changement de lieu : rendez-vous à ${v}.`;
    case 'cancellation':
      return `L’événement est annulé.${clean ? ` ${clean}` : ''}`;
    case 'starting_soon':
      return `Ça commence dans ${v}. À tout de suite !`;
    default:
      return v;
  }
}

function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  );
}

const n = (v: number) => v.toLocaleString('fr-FR');

/** « Prévenir les invités » : message → destinataires → aperçu WhatsApp → coût → confirmation. */
export function EventBroadcastWorkspace({ eventId }: { eventId: string }) {
  useTheme();
  const router = useRouter();
  const qc = useQueryClient();
  const [template, setTemplate] = useState<BroadcastTemplate>('starting_soon');
  const [audience, setAudience] = useState<BroadcastAudience>('all');
  const [value, setValue] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<BroadcastResult | null>(null);

  const preview = useQuery({
    queryKey: ['event-broadcast-preview', eventId, audience],
    queryFn: () => previewEventBroadcast(eventId, audience),
    enabled: !!eventId,
  });

  const def = BROADCAST_TEMPLATES.find((t) => t.id === template) ?? BROADCAST_TEMPLATES[0];
  const p = preview.data;
  const isFree = template === 'cancellation' && (p?.cancellationFree ?? false);
  const cost = isFree ? 0 : (p?.recipients ?? 0);
  const enough = isFree || (p ? p.balance >= cost : false);
  const needsText = template !== 'cancellation';
  const canSend = !!p && p.recipients > 0 && enough && (!needsText || value.trim().length > 0);
  const goWallet = () => router.push('/(tabs)/compte/messages' as never);

  const send = useMutation({
    mutationFn: () =>
      sendEventBroadcast({
        eventId,
        template,
        audience,
        params: def?.field ? { [def.field]: value.trim() } : {},
      }),
    onSuccess: (res) => {
      setResult(res);
      setConfirming(false);
      setValue('');
      void qc.invalidateQueries({ queryKey: ['event-broadcast-preview', eventId] });
      void qc.invalidateQueries({ queryKey: ['message-wallet'] });
    },
  });

  if (preview.isLoading) return <LoadingState variant="hub" />;
  if (preview.error || !p) {
    return (
      <ErrorState
        message={preview.error instanceof Error ? preview.error.message : 'Impossible de charger les invités.'}
        onRetry={() => void preview.refetch()}
      />
    );
  }

  const message = composeMessage(template, value, def?.placeholder ?? '');

  return (
    <View style={styles.body}>
      {/* ── En-tête : chiffres clés ─────────────────────────────── */}
      <View style={styles.hero}>
        <CardBrandWatermark />
        <View style={styles.heroTop}>
          <View style={styles.waBadge}>
            <InvoraIcon name="logo-whatsapp" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.flex1}>
            <Text style={styles.heroEyebrow} numberOfLines={1}>
              WHATSAPP · {p.eventTitle.toUpperCase()}
            </Text>
            <Text style={styles.heroTitle}>Prévenir vos invités</Text>
          </View>
        </View>
        <Text style={styles.heroSub}>
          Un message officiel, envoyé à chaque invité sur WhatsApp au nom de votre événement.
        </Text>
        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{n(p.recipients)}</Text>
            <Text style={styles.heroStatLabel}>Destinataires</Text>
          </View>
          <View style={styles.heroDivider} />
          <PressableClean style={styles.heroStat} onPress={goWallet} pressedOpacity={0.85} accessibilityRole="button">
            <Text style={styles.heroStatValue}>{n(p.balance)}</Text>
            <Text style={styles.heroStatLabel}>Messages restants ›</Text>
          </PressableClean>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={[styles.heroStatValue, p.withoutPhone > 0 && styles.heroStatWarn]}>{n(p.withoutPhone)}</Text>
            <Text style={styles.heroStatLabel}>Sans numéro</Text>
          </View>
        </View>
      </View>

      {result ? (
        <View style={styles.card}>
          <View style={styles.successIcon}>
            <InvoraIcon name="checkmark-circle" size={30} color={colors.success} />
          </View>
          <Text style={styles.successTitle}>Message envoyé</Text>
          <Text style={styles.successText}>
            {n(result.queued)} invité{result.queued > 1 ? 's' : ''} reçoivent maintenant votre message sur WhatsApp.
          </Text>
          <View style={styles.quote}>
            <Text style={styles.quoteText}>« {result.message} »</Text>
          </View>
          <View style={styles.rows}>
            <Row label="Coût" value={result.free ? 'Gratuit' : `${n(result.cost)} message${result.cost > 1 ? 's' : ''}`} />
            <Row label="Solde restant" value={`${n(result.balance)} messages`} />
          </View>
          <Text style={styles.footnote}>Un message non délivré vous est recrédité automatiquement.</Text>
          <CtaButton label="Envoyer un autre message" variant="secondary" onPress={() => setResult(null)} style={styles.mtMd} />
        </View>
      ) : (
        <>
          <Step index="01" title="Le message" />
          <View style={styles.templates}>
            {BROADCAST_TEMPLATES.map((t) => {
              const on = template === t.id;
              const free = t.id === 'cancellation' && p.cancellationFree;
              return (
                <PressableClean
                  key={t.id}
                  style={[styles.tpl, on && styles.tplOn]}
                  onPress={() => {
                    setTemplate(t.id);
                    setValue('');
                    setConfirming(false);
                  }}
                  pressedOpacity={0.9}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on }}
                >
                  <View style={[styles.tplIcon, on && styles.tplIconOn]}>
                    <InvoraIcon name={TEMPLATE_ICON[t.id]} size={18} color={on ? colors.textOnAccent : colors.textSecondary} />
                  </View>
                  <View style={styles.tplMain}>
                    <View style={styles.tplTitleRow}>
                      <Text style={styles.tplTitle}>{t.label}</Text>
                      {free ? <Text style={styles.freeTag}>GRATUIT</Text> : null}
                    </View>
                    <Text style={styles.tplHint} numberOfLines={1}>
                      {composeMessage(t.id, '', t.placeholder)}
                    </Text>
                  </View>
                  <View style={[styles.radio, on && styles.radioOn]}>{on ? <View style={styles.radioDot} /> : null}</View>
                </PressableClean>
              );
            })}
          </View>

          {def?.field ? (
            <View>
              <TextField
                label={template === 'cancellation' ? 'Précision (facultatif)' : 'Votre texte'}
                value={value}
                onChangeText={(v) => {
                  setValue(v.slice(0, def.maxLength));
                  setConfirming(false);
                }}
                placeholder={def.placeholder}
                multiline={template === 'info'}
              />
              <Text style={styles.counter}>
                {value.length} / {def.maxLength}
                {template === 'info' ? ' · sans lien' : ''}
              </Text>
            </View>
          ) : null}

          <Step index="02" title="Destinataires" />
          <SegmentedControl
            options={AUDIENCES}
            value={audience}
            onChange={(v) => {
              setAudience(v);
              setConfirming(false);
            }}
          />

          <Step index="03" title="Aperçu côté invité" />
          <View style={styles.chat}>
            <View style={styles.chatHead}>
              <View style={styles.chatAvatar}>
                <Text style={styles.chatAvatarText}>I</Text>
              </View>
              <View style={styles.flex1}>
                <Text style={styles.chatName}>INVORA</Text>
                <Text style={styles.chatMeta}>Compte professionnel</Text>
              </View>
            </View>
            <View style={styles.bubble}>
              <Text style={styles.bubbleText}>
                Bonjour <Text style={styles.bubbleVar}>Awa</Text>, information importante concernant «{' '}
                <Text style={styles.bubbleStrong}>{p.eventTitle}</Text> » : {message}
              </Text>
              <Text style={styles.bubbleTime}>maintenant ✓✓</Text>
            </View>
            <Text style={styles.chatNote}>Le prénom de chaque invité est ajouté automatiquement.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardEyebrow}>RÉCAPITULATIF</Text>
            <View style={styles.rows}>
              <Row label="Invités avec WhatsApp" value={n(p.recipients)} />
              {p.withoutPhone > 0 ? <Row label="Sans numéro (non prévenus)" value={n(p.withoutPhone)} muted /> : null}
              <Row label="Solde actuel" value={`${n(p.balance)} messages`} />
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Coût de l’envoi</Text>
              <Text style={styles.totalValue}>{isFree ? 'Gratuit' : `${n(cost)} msg`}</Text>
            </View>
            {!isFree && enough ? (
              <Text style={styles.footnote}>Après l’envoi : {n(Math.max(0, p.balance - cost))} messages restants.</Text>
            ) : null}
          </View>

          {!enough ? (
            <View style={styles.banner}>
              <InvoraIcon name="alert-circle" size={18} color={colors.warning} />
              <View style={styles.flex1}>
                <Text style={styles.bannerTitle}>Il manque {n(cost - p.balance)} messages</Text>
                <Text style={styles.bannerText}>
                  L’envoi part à tous vos invités ou à personne, jamais à une partie seulement.
                </Text>
                <PressableClean onPress={goWallet} pressedOpacity={0.8} accessibilityRole="button">
                  <Text style={styles.bannerLink}>Acheter un pack ›</Text>
                </PressableClean>
              </View>
            </View>
          ) : null}

          {send.error ? (
            <View style={[styles.banner, styles.bannerError]}>
              <InvoraIcon name="alert-circle" size={18} color={colors.error} />
              <Text style={[styles.bannerText, styles.flex1]}>
                {send.error instanceof Error ? send.error.message : 'Envoi impossible.'}
              </Text>
            </View>
          ) : null}

          {confirming ? (
            <View style={styles.confirm}>
              <Text style={styles.confirmTitle}>Envoyer maintenant ?</Text>
              <Text style={styles.confirmText}>
                {n(p.recipients)} WhatsApp vont partir tout de suite
                {isFree ? ', gratuitement.' : `, pour ${n(cost)} messages.`} Cet envoi ne peut pas être annulé.
              </Text>
              <CtaButton
                label={isFree ? 'Confirmer l’envoi gratuit' : `Confirmer · ${n(cost)} messages`}
                onPress={() => send.mutate()}
                loading={send.isPending}
                disabled={send.isPending}
                style={styles.mtMd}
              />
              <PressableClean
                onPress={() => setConfirming(false)}
                disabled={send.isPending}
                pressedOpacity={0.7}
                style={styles.cancelBtn}
                accessibilityRole="button"
              >
                <Text style={styles.cancelText}>Annuler</Text>
              </PressableClean>
            </View>
          ) : (
            <CtaButton
              label={
                p.recipients > 0 ? `Prévenir ${n(p.recipients)} invité${p.recipients > 1 ? 's' : ''}` : 'Aucun invité à prévenir'
              }
              icon={<InvoraIcon name="send" size={16} color={colors.buttonText} />}
              onPress={() => setConfirming(true)}
              disabled={!canSend}
              size="lg"
            />
          )}
        </>
      )}

      {p.history.length > 0 ? (
        <View style={styles.history}>
          <Step index="—" title="Messages envoyés" />
          {p.history.map((h) => (
            <View key={h.id} style={styles.hItem}>
              <View style={styles.hIcon}>
                <InvoraIcon name={TEMPLATE_ICON[h.template]} size={16} color={colors.textSecondary} />
              </View>
              <View style={styles.flex1}>
                <View style={styles.hHead}>
                  <Text style={styles.hTitle}>{TEMPLATE_LABEL[h.template]}</Text>
                  <Text style={styles.hDate}>{fmtDate(h.at)}</Text>
                </View>
                <Text style={styles.hMsg} numberOfLines={2}>
                  {h.message}
                </Text>
                <View style={styles.hTags}>
                  <Text style={[styles.tag, styles.tagOk]}>
                    {n(h.delivered)} délivré{h.delivered > 1 ? 's' : ''}
                  </Text>
                  {h.failed > 0 ? (
                    <Text style={[styles.tag, styles.tagErr]}>
                      {n(h.failed)} échec{h.failed > 1 ? 's' : ''} · recrédité{h.failed > 1 ? 's' : ''}
                    </Text>
                  ) : null}
                  <Text style={styles.tag}>{h.free ? 'Gratuit' : `${n(h.cost)} msg`}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Step({ index, title }: { index: string; title: string }) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepIndex}>{index}</Text>
      <Text style={styles.stepTitle}>{title}</Text>
      <View style={styles.stepRule} />
    </View>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, muted && styles.rowMuted]}>{label}</Text>
      <Text style={[styles.rowValue, muted && styles.rowMuted]}>{value}</Text>
    </View>
  );
}

const DIVIDER = 'rgba(128,128,128,0.28)';

const styles = createThemedStyles(() => ({
  body: { paddingHorizontal: spacing.screenGutter, paddingTop: spacing.md, paddingBottom: 56, gap: spacing.md },
  flex1: { flex: 1 },
  mtMd: { marginTop: spacing.md },

  hero: { overflow: 'hidden', borderRadius: radius.xl, padding: spacing.lg, backgroundColor: colors.surfaceInverse, gap: spacing.sm },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  waBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.whatsapp,
  },
  heroEyebrow: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.accent },
  heroTitle: { marginTop: 2, fontFamily: fonts.displaySemiBold, fontSize: 22, letterSpacing: -0.4, color: colors.textOnInverse },
  heroSub: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textOnInverse, opacity: 0.72 },
  heroStats: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'stretch',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: DIVIDER,
  },
  heroStat: { flex: 1, gap: 2 },
  heroStatValue: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.textOnInverse },
  heroStatWarn: { color: colors.warning },
  heroStatLabel: { fontFamily: fonts.sans, fontSize: 11, color: colors.textOnInverse, opacity: 0.6 },
  heroDivider: { width: 1, marginHorizontal: spacing.sm, backgroundColor: DIVIDER },

  step: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: spacing.sm },
  stepIndex: { fontFamily: fonts.monoSemiBold, fontSize: 11, color: colors.accentText },
  stepTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.textPrimary },
  stepRule: { flex: 1, height: 1, backgroundColor: colors.border },

  templates: { gap: 8 },
  tpl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tplOn: { borderColor: colors.accent, backgroundColor: colors.surfaceElevated },
  tplIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
  tplIconOn: { backgroundColor: colors.accent },
  tplMain: { flex: 1, gap: 2 },
  tplTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tplTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  tplHint: { fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
  freeTag: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.success,
    backgroundColor: colors.successSubtle,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: 'hidden',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  counter: { marginTop: 6, alignSelf: 'flex-end', fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted },

  chat: {
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surfaceInteractive,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chatHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chatAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInverse,
  },
  chatAvatarText: { fontFamily: fonts.displaySemiBold, fontSize: 14, color: colors.textOnInverse },
  chatName: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  chatMeta: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },
  bubble: {
    alignSelf: 'flex-start',
    maxWidth: '92%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderTopLeftRadius: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bubbleText: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  bubbleVar: { fontFamily: fonts.sansSemiBold, color: colors.accentText },
  bubbleStrong: { fontFamily: fonts.sansSemiBold },
  bubbleTime: { marginTop: 4, alignSelf: 'flex-end', fontFamily: fonts.mono, fontSize: 10, color: colors.textMuted },
  chatNote: { fontFamily: fonts.sans, fontSize: 11, color: colors.textMuted },

  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardEyebrow: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: colors.textMuted },
  rows: { marginTop: spacing.sm, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  rowLabel: { fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary },
  rowValue: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  rowMuted: { color: colors.textMuted },
  totalRow: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  totalLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  totalValue: { fontFamily: fonts.displaySemiBold, fontSize: 22, color: colors.textPrimary },
  footnote: { marginTop: 6, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },

  banner: { flexDirection: 'row', gap: 10, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.warningSubtle },
  bannerError: { backgroundColor: colors.errorSubtle },
  bannerTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  bannerText: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, lineHeight: 18, color: colors.textSecondary },
  bannerLink: { marginTop: 8, fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentText },

  confirm: {
    borderRadius: radius.lg,
    padding: spacing.md,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  confirmTitle: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: colors.textPrimary },
  confirmText: { marginTop: 4, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  cancelBtn: { alignSelf: 'center', marginTop: spacing.sm, paddingVertical: 8, paddingHorizontal: 16 },
  cancelText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textSecondary },

  successIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.successSubtle,
  },
  successTitle: { marginTop: spacing.sm, fontFamily: fonts.displaySemiBold, fontSize: 20, color: colors.textPrimary },
  successText: { marginTop: 4, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  quote: { marginTop: spacing.sm, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: colors.accent },
  quoteText: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textPrimary },

  history: { gap: spacing.sm },
  hItem: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  hIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInteractive,
  },
  hHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  hTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  hDate: { fontFamily: fonts.mono, fontSize: 11, color: colors.textMuted },
  hMsg: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textSecondary },
  hTags: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceInteractive,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  tagOk: { color: colors.success, backgroundColor: colors.successSubtle },
  tagErr: { color: colors.error, backgroundColor: colors.errorSubtle },
}));
