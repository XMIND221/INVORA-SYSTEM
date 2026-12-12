import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { ErrorState, LoadingState } from '@/components/invora/States';
import { CtaButton } from '@/components/ux/CtaButton';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { TextField } from '@/components/ux/TextField';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  BROADCAST_TEMPLATES,
  previewEventBroadcast,
  sendEventBroadcast,
  type BroadcastAudience,
  type BroadcastResult,
  type BroadcastTemplate,
} from '@/services/message-wallet.service';

const AUDIENCES: { id: BroadcastAudience; label: string }[] = [
  { id: 'all', label: 'Tous les invités' },
  { id: 'not_arrived', label: 'Pas encore arrivés' },
];

const TEMPLATE_LABEL: Record<BroadcastTemplate, string> = Object.fromEntries(
  BROADCAST_TEMPLATES.map((t) => [t.id, t.label]),
) as Record<BroadcastTemplate, string>;

function fmtDate(iso: string): string {
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));
}

/** « Prévenir les invités » : modèle → destinataires → coût → confirmation → envoi WhatsApp. */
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

  return (
    <View style={styles.body}>
      {/* Solde */}
      <PressableClean
        style={styles.wallet}
        onPress={() => router.push('/(tabs)/compte/messages' as never)}
        pressedOpacity={0.92}
        accessibilityRole="button"
      >
        <View>
          <Text style={styles.label}>Messages WhatsApp</Text>
          <Text style={styles.walletValue}>{p.balance.toLocaleString('fr-FR')} restants</Text>
        </View>
        <Text style={styles.walletCta}>Recharger</Text>
      </PressableClean>

      {result ? (
        <SurfaceCard elevated>
          <Text style={styles.okTitle}>Message envoyé</Text>
          <Text style={styles.hint}>
            {result.queued.toLocaleString('fr-FR')} invité(s) vont recevoir : « {result.message} »
          </Text>
          <Text style={styles.hint}>
            {result.free
              ? 'Envoi gratuit (annulation).'
              : `${result.cost.toLocaleString('fr-FR')} message(s) utilisé(s). Il vous en reste ${result.balance.toLocaleString('fr-FR')}.`}
          </Text>
          <Text style={styles.hint}>Un message non délivré vous est recrédité automatiquement.</Text>
          <CtaButton label="Envoyer un autre message" variant="secondary" onPress={() => { setResult(null); }} style={styles.mt} />
        </SurfaceCard>
      ) : (
        <>
          {/* 1. Type de message */}
          <Text style={styles.step}>1 · Type de message</Text>
          <View style={styles.chips}>
            {BROADCAST_TEMPLATES.map((t) => (
              <PressableClean
                key={t.id}
                style={[styles.chip, template === t.id && styles.chipOn]}
                onPress={() => {
                  setTemplate(t.id);
                  setValue('');
                  setConfirming(false);
                }}
                pressedOpacity={0.9}
                accessibilityRole="button"
                accessibilityState={{ selected: template === t.id }}
              >
                <Text style={[styles.chipText, template === t.id && styles.chipTextOn]}>{t.label}</Text>
              </PressableClean>
            ))}
          </View>
          {def ? <Text style={styles.hint}>{def.hint}</Text> : null}
          {def?.field ? (
            <TextField
              label={template === 'cancellation' ? 'Précision (facultatif)' : 'Contenu'}
              value={value}
              onChangeText={(v) => {
                setValue(v.slice(0, def.maxLength));
                setConfirming(false);
              }}
              placeholder={def.placeholder}
              multiline={template === 'info'}
            />
          ) : null}

          {/* 2. Destinataires */}
          <Text style={styles.step}>2 · Qui prévenir</Text>
          <View style={styles.chips}>
            {AUDIENCES.map((a) => (
              <PressableClean
                key={a.id}
                style={[styles.chip, audience === a.id && styles.chipOn]}
                onPress={() => {
                  setAudience(a.id);
                  setConfirming(false);
                }}
                pressedOpacity={0.9}
                accessibilityRole="button"
              >
                <Text style={[styles.chipText, audience === a.id && styles.chipTextOn]}>{a.label}</Text>
              </PressableClean>
            ))}
          </View>

          {/* 3. Récapitulatif */}
          <SurfaceCard elevated>
            <Text style={styles.label}>Récapitulatif</Text>
            <Text style={styles.big}>{p.recipients.toLocaleString('fr-FR')} invité(s) avec WhatsApp</Text>
            {p.withoutPhone > 0 ? (
              <Text style={styles.warn}>
                {p.withoutPhone.toLocaleString('fr-FR')} invité(s) sans numéro ne recevront rien.
              </Text>
            ) : null}
            <Text style={styles.hint}>
              {isFree
                ? 'Coût : gratuit (message d’annulation, une fois par événement).'
                : `Coût : ${cost.toLocaleString('fr-FR')} message(s). Après l’envoi : ${Math.max(0, p.balance - cost).toLocaleString('fr-FR')} restant(s).`}
            </Text>
            {!enough ? (
              <>
                <Text style={styles.warn}>
                  Il vous manque {(cost - p.balance).toLocaleString('fr-FR')} message(s). L’envoi ne part jamais à une partie des invités seulement.
                </Text>
                <CtaButton
                  label="Acheter un pack"
                  onPress={() => router.push('/(tabs)/compte/messages' as never)}
                  style={styles.mt}
                />
              </>
            ) : null}
          </SurfaceCard>

          {send.error ? (
            <Text style={styles.error}>{send.error instanceof Error ? send.error.message : 'Envoi impossible.'}</Text>
          ) : null}

          {confirming ? (
            <SurfaceCard elevated>
              <Text style={styles.okTitle}>Confirmer l’envoi ?</Text>
              <Text style={styles.hint}>
                {p.recipients.toLocaleString('fr-FR')} WhatsApp vont partir maintenant. Cette action ne peut pas être annulée.
              </Text>
              <CtaButton
                label={isFree ? 'Oui, envoyer (gratuit)' : `Oui, envoyer (${cost.toLocaleString('fr-FR')} messages)`}
                onPress={() => { send.mutate(); }}
                loading={send.isPending}
                disabled={send.isPending}
                style={styles.mt}
              />
              <CtaButton label="Annuler" variant="secondary" onPress={() => { setConfirming(false); }} disabled={send.isPending} style={styles.mt} />
            </SurfaceCard>
          ) : (
            <CtaButton
              label="Prévenir les invités"
              onPress={() => { setConfirming(true); }}
              disabled={!canSend}
            />
          )}
        </>
      )}

      {/* Historique */}
      {p.history.length > 0 ? (
        <View style={styles.historyBlock}>
          <Text style={styles.step}>Messages déjà envoyés</Text>
          {p.history.map((h) => (
            <View key={h.id} style={styles.historyRow}>
              <Text style={styles.historyTitle}>
                {TEMPLATE_LABEL[h.template]} · {fmtDate(h.at)}
              </Text>
              <Text style={styles.hint} numberOfLines={2}>{h.message}</Text>
              <Text style={styles.historyMeta}>
                {h.delivered} délivré(s) · {h.failed} échec(s) sur {h.queued}
                {h.free ? ' · gratuit' : ` · ${String(h.cost)} message(s)`}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  body: { paddingHorizontal: spacing.screenGutter, paddingTop: spacing.md, paddingBottom: 48, gap: spacing.md },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  walletValue: { marginTop: 2, fontFamily: fonts.displaySemiBold, fontSize: 18, color: colors.textPrimary },
  walletCta: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.accentText },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  step: { marginTop: spacing.sm, fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.textPrimary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  chipOn: { borderColor: colors.accentText, backgroundColor: colors.surfaceElevated },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.textSecondary },
  chipTextOn: { color: colors.textPrimary },
  big: { marginTop: 4, fontFamily: fonts.displaySemiBold, fontSize: 18, color: colors.textPrimary },
  hint: { marginTop: 4, fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: colors.textSecondary },
  warn: { marginTop: 6, fontFamily: fonts.sansMedium, fontSize: 13, lineHeight: 19, color: colors.accentText },
  error: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.error },
  okTitle: { fontFamily: fonts.displaySemiBold, fontSize: 17, color: colors.textPrimary },
  mt: { marginTop: spacing.sm },
  historyBlock: { gap: spacing.sm },
  historyRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.textPrimary },
  historyMeta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.textMuted },
}));
