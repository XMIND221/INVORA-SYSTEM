import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { AddGuestPanel } from '@/components/invitations/AddGuestPanel';
import { GuestCapacityPanel } from '@/components/invitations/GuestCapacityPanel';
import { GuestListPanel } from '@/components/invitations/GuestListPanel';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SectionHeader } from '@/components/ux/SectionHeader';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';
import type { MesAccesRow } from '@/lib/mes-acces-hub';
import { hapticLight, hapticSelection, hapticSuccess } from '@/lib/haptics';
import { listEventGuests } from '@/services/inviter-guest.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type ActionMode = 'add' | 'list';

type Props = {
  eventId: string;
  eventTitle: string;
  rows: MesAccesRow[];
  categorySlug?: string;
  onRefresh: () => void;
};

/**
 * Hub Accès interactif — flux unique :
 * 1. Toucher un type  →  2. Enregistrer / voir la liste  →  3. Distribuer
 */
export function AccesIntelligentHub({
  eventId,
  eventTitle: _eventTitle,
  rows,
  categorySlug,
  onRefresh,
}: Props) {
  const router = useRouter();
  const [selectedCode, setSelectedCode] = useState<string | null>(rows[0]?.code ?? null);
  const [mode, setMode] = useState<ActionMode>('add');
  const [showQuotas, setShowQuotas] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (rows.length === 0) {
      setSelectedCode(null);
      return;
    }
    if (!selectedCode || !rows.some((r) => r.code === selectedCode)) {
      setSelectedCode(rows[0].code);
    }
  }, [rows, selectedCode]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const selected = useMemo(
    () => rows.find((r) => r.code === selectedCode) ?? null,
    [rows, selectedCode],
  );

  const guestsQuery = useQuery({
    queryKey: ['event-guests', eventId],
    queryFn: () => listEventGuests(eventId),
    enabled: !!eventId,
  });

  const guests = guestsQuery.data ?? [];
  const guestsForType = useMemo(() => {
    if (!selected) return [];
    const code = selected.code.toLowerCase();
    return guests.filter((g) => g.accessTypeCode.toLowerCase() === code);
  }, [guests, selected]);

  const totals = useMemo(() => {
    const issued = rows.reduce((s, r) => s + r.issued, 0);
    const sent = rows.reduce((s, r) => s + r.sent, 0);
    const configured = rows.reduce((s, r) => s + r.configured, 0);
    return {
      issued,
      toSend: Math.max(0, issued - sent),
      remaining: Math.max(0, configured - issued),
    };
  }, [rows]);

  const coach = useMemo(() => {
    if (rows.length === 0) {
      return {
        step: '1 · Types',
        title: 'Activez vos types d’accès',
        body: 'VIP, Presse, Staff, Famille… sans type, impossible d’enregistrer.',
        cta: 'Configurer maintenant',
        action: 'quotas' as const,
      };
    }
    if (!selected) {
      return {
        step: '1 · Choisir',
        title: 'Touchez un type ci-dessous',
        body: 'Chaque type = un rôle (VIP, Presse…). Vous enregistrez ensuite des personnes dedans.',
        cta: null,
        action: null,
      };
    }
    if (selected.issued === 0) {
      return {
        step: '2 · Personnes',
        title: `Ajoutez quelqu’un en ${selected.label}`,
        body: 'Nom + contact. L’envoi se fera plus tard dans Distribution.',
        cta: null,
        action: null,
      };
    }
    if (totals.toSend > 0) {
      return {
        step: '3 · Distribuer',
        title: `${totals.toSend} accès prêts`,
        body: `Continuez à enregistrer, ou envoyez les ${selected.label} déjà inscrits.`,
        cta: 'Ouvrir Distribution',
        action: 'distribute' as const,
      };
    }
    return {
      step: '2 · Personnes',
      title: `${selected.label} · ${selected.issued} inscrit${selected.issued > 1 ? 's' : ''}`,
      body:
        selected.configured > 0
          ? `${Math.max(0, selected.configured - selected.issued)} place${selected.configured - selected.issued !== 1 ? 's' : ''} restante${selected.configured - selected.issued !== 1 ? 's' : ''}.`
          : 'Ajoutez encore des personnes ou passez à la distribution.',
      cta: null,
      action: null,
    };
  }, [rows.length, selected, totals.toSend]);

  function selectType(code: string) {
    hapticSelection();
    setSelectedCode(code);
    setMode('add');
    setJustAdded(false);
  }

  function refreshAll() {
    onRefresh();
    void guestsQuery.refetch();
  }

  function onGuestAdded() {
    hapticSuccess();
    setJustAdded(true);
    refreshAll();
  }

  function runCoachAction() {
    if (coach.action === 'quotas') {
      hapticLight();
      setShowQuotas(true);
      return;
    }
    if (coach.action === 'distribute') {
      hapticLight();
      router.push(`/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}` as never);
    }
  }

  const ctaScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.03],
  });

  const remaining = selected
    ? selected.configured > 0
      ? Math.max(0, selected.configured - selected.issued)
      : null
    : null;
  const fill =
    selected && selected.configured > 0
      ? Math.min(1, selected.issued / selected.configured)
      : selected && selected.issued > 0
        ? 1
        : 0;

  return (
    <View style={styles.wrap}>
      {/* Coach — une seule chose à comprendre */}
      <LinearGradient
        colors={
          selected
            ? [`${selected.accent}22`, 'rgba(255,255,255,0.03)']
            : [`${colors.accent}29`, 'rgba(255,255,255,0.03)']
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.coach,
          { borderColor: selected ? `${selected.accent}55` : `${colors.accent}4D` },
        ]}
      >
        <SectionEyebrow style={selected ? { color: selected.accent } : undefined}>
          {coach.step}
        </SectionEyebrow>
        <Text style={styles.coachTitle}>{coach.title}</Text>
        <Text style={styles.coachBody}>{coach.body}</Text>
        {coach.cta ? (
          <CtaButton
            label={coach.cta}
            onPress={runCoachAction}
            style={styles.coachCta}
          />
        ) : null}
      </LinearGradient>

      {/* Étapes visuelles */}
      <View style={styles.steps}>
        <StepDot n={1} label="Type" active done={rows.length > 0} />
        <View style={styles.stepLine} />
        <StepDot n={2} label="Personnes" active={!!selected} done={(selected?.issued ?? 0) > 0} />
        <View style={styles.stepLine} />
        <StepDot n={3} label="Envoyer" active={totals.issued > 0} done={totals.toSend === 0 && totals.issued > 0} />
      </View>

      {/* Types — rail interactif */}
      <View style={styles.block}>
        <SectionHeader eyebrow="Accès" title="1 · Touchez un type" />
        {rows.length === 0 ? (
          <PressableClean
            style={styles.emptyType}
            onPress={() => {
              hapticLight();
              setShowQuotas(true);
            }}
            pressedOpacity={0.92}
          >
            <InvoraIcon name="add" size={22} color={colors.mutedForeground} />
            <Text style={styles.emptyTypeTitle}>Créer VIP, Presse, Staff…</Text>
            <Text style={styles.emptyTypeHint}>Ouvrir la configuration</Text>
          </PressableClean>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.typeRail}
          >
            {rows.map((row) => {
              const on = selected?.code === row.code;
              return (
                <PressableClean
                  key={row.code}
                  style={[
                    styles.typeTile,
                    { borderColor: on ? row.accent : `${row.accent}28` },
                    on && { backgroundColor: `${row.accent}18`, transform: [{ scale: 1.02 }] },
                  ]}
                  onPress={() => selectType(row.code)}
                  pressedOpacity={0.92}
                >
                  <View style={[styles.typeDot, { backgroundColor: row.accent }]} />
                  <Text style={[styles.typeLabel, on && { color: row.accent }]} numberOfLines={1}>
                    {row.label}
                  </Text>
                  <Text style={styles.typeCount}>
                    {row.issued}
                    <Text style={styles.typeCountMuted}>
                      /{row.configured > 0 ? row.configured : '∞'}
                    </Text>
                  </Text>
                  {on ? (
                    <View style={[styles.typeSelected, { backgroundColor: row.accent }]}>
                      <Text style={styles.typeSelectedTxt}>Actif</Text>
                    </View>
                  ) : (
                    <Text style={styles.typeTap}>Toucher</Text>
                  )}
                </PressableClean>
              );
            })}
            <PressableClean
              style={styles.typeAdd}
              onPress={() => {
                hapticLight();
                setShowQuotas(true);
              }}
              pressedOpacity={0.9}
            >
              <InvoraIcon name="settings" size={18} color={colors.mutedForeground} />
              <Text style={styles.typeAddTxt}>Quotas</Text>
            </PressableClean>
          </ScrollView>
        )}
      </View>

      {/* Zone d’action liée au type sélectionné */}
      {selected ? (
        <View
          style={[
            styles.actionStage,
            { borderColor: `${selected.accent}44`, backgroundColor: `${selected.accent}0A` },
          ]}
        >
          <View style={styles.actionHead}>
            <View style={styles.actionHeadText}>
              <SectionHeader eyebrow="Vous gérez maintenant" title={selected.label} />
            </View>
            <View style={styles.ringWrap}>
              <View style={[styles.ringTrack, { borderColor: `${selected.accent}33` }]}>
                <View
                  style={[
                    styles.ringFill,
                    {
                      borderColor: selected.accent,
                      // approx visual fill via opacity + inner count
                      opacity: 0.35 + fill * 0.65,
                    },
                  ]}
                />
                <View style={styles.ringInner}>
                  <Text style={[styles.ringValue, { color: selected.accent }]}>{selected.issued}</Text>
                  <Text style={styles.ringLabel}>inscrits</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                { width: `${Math.round(fill * 100)}%`, backgroundColor: selected.accent },
              ]}
            />
          </View>
          <Text style={styles.barMeta}>
            {remaining === null
              ? 'Quota libre'
              : remaining === 0
                ? 'Quota plein — augmentez si besoin'
                : `${remaining} place${remaining > 1 ? 's' : ''} restante${remaining > 1 ? 's' : ''}`}
          </Text>

          {/* Toggle interactif Ajouter / Liste */}
          <View style={styles.modeSwitch}>
            <PressableClean
              style={[
                styles.modeBtn,
                mode === 'add' && { backgroundColor: selected.accent },
              ]}
              onPress={() => {
                hapticLight();
                setMode('add');
              }}
              pressedOpacity={0.9}
            >
              <InvoraIcon
                name="person-add"
                size={15}
                color={mode === 'add' ? colors.textOnAccent : colors.mutedForeground}
              />
              <Text style={[styles.modeBtnTxt, mode === 'add' && styles.modeBtnTxtOn]}>
                Ajouter
              </Text>
            </PressableClean>
            <PressableClean
              style={[
                styles.modeBtn,
                mode === 'list' && { backgroundColor: selected.accent },
              ]}
              onPress={() => {
                hapticLight();
                setMode('list');
                setJustAdded(false);
              }}
              pressedOpacity={0.9}
            >
              <InvoraIcon
                name="people"
                size={15}
                color={mode === 'list' ? colors.textOnAccent : colors.mutedForeground}
              />
              <Text style={[styles.modeBtnTxt, mode === 'list' && styles.modeBtnTxtOn]}>
                Liste ({selected.issued})
              </Text>
            </PressableClean>
          </View>

          {mode === 'add' ? (
            <View style={styles.formWrap}>
              {justAdded ? (
                <Animated.View style={[styles.successBanner, { transform: [{ scale: ctaScale }] }]}>
                  <InvoraIcon name="checkmark-circle" size={18} color={colors.success} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.successTitle}>Enregistré en {selected.label}</Text>
                    <Text style={styles.successHint}>Ajoutez le suivant, ou ouvrez la liste.</Text>
                  </View>
                  <PressableClean
                    onPress={() => {
                      hapticLight();
                      setMode('list');
                      setJustAdded(false);
                    }}
                    pressedOpacity={0.85}
                  >
                    <Text style={[styles.successLink, { color: selected.accent }]}>Voir</Text>
                  </PressableClean>
                </Animated.View>
              ) : (
                <Text style={styles.formPrompt}>
                  Qui entre en <Text style={{ color: selected.accent }}>{selected.label}</Text> ?
                </Text>
              )}
              <AddGuestPanel
                eventId={eventId}
                defaultAccessCode={selected.code}
                registerOnly
                compact
                embedded
                hideTitle
                hideTypeChips
                onAdded={onGuestAdded}
              />
            </View>
          ) : (
            <View style={styles.listWrap}>
              {guestsQuery.isLoading ? (
                <Text style={styles.emptyHint}>Chargement…</Text>
              ) : guestsForType.length === 0 ? (
                <View style={styles.emptyList}>
                  <Text style={styles.emptyHint}>Personne en {selected.label} pour l’instant.</Text>
                  <CtaButton label="Ajouter la première" onPress={() => setMode('add')} />
                </View>
              ) : (
                <GuestListPanel guests={guestsForType} />
              )}
            </View>
          )}
        </View>
      ) : null}

      {showQuotas ? (
        <View style={styles.quotaBlock}>
          <View style={styles.quotaHead}>
            <SectionHeader
              eyebrow="Accès"
              title="Quotas & types"
              style={{ flex: 1 }}
              action={
                <PressableClean onPress={() => setShowQuotas(false)} pressedOpacity={0.85}>
                  <Text style={styles.quotaClose}>Fermer</Text>
                </PressableClean>
              }
            />
          </View>
          <GuestCapacityPanel
            eventId={eventId}
            categorySlug={categorySlug}
            compact
            onSaved={refreshAll}
          />
        </View>
      ) : (
        <PressableClean
          style={styles.quotaLink}
          onPress={() => {
            hapticLight();
            setShowQuotas(true);
          }}
          pressedOpacity={0.88}
        >
          <InvoraIcon name="settings" size={14} color={colors.mutedForeground} />
          <Text style={styles.quotaLinkTxt}>Ajuster quotas & activer d’autres types</Text>
        </PressableClean>
      )}

      {totals.issued > 0 ? (
        <PressableClean
          style={styles.distributeDoor}
          onPress={() => {
            hapticLight();
            router.push(`/(tabs)/evenements/${eventId}/${INVITER_DISTRIBUTION_ROUTE}` as never);
          }}
          pressedOpacity={0.92}
        >
          <InvoraIcon name="megaphone" size={16} color={colors.mutedForeground} />
          <View style={styles.distributeBody}>
            <Text style={styles.distributeTitle}>3 · Distribution</Text>
            <Text style={styles.distributeHint}>
              {totals.toSend > 0
                ? `${totals.toSend} accès à envoyer`
                : 'Partager Mother Card & codes'}
            </Text>
          </View>
          <InvoraIcon name="chevron-forward" size={16} color={colors.mutedForeground} />
        </PressableClean>
      ) : null}
    </View>
  );
}

function StepDot({
  n,
  label,
  active,
  done,
}: {
  n: number;
  label: string;
  active: boolean;
  done: boolean;
}) {
  return (
    <View style={styles.stepItem}>
      <View
        style={[
          styles.stepBubble,
          active && styles.stepBubbleOn,
          done && styles.stepBubbleDone,
        ]}
      >
        {done ? (
          <InvoraIcon name="checkmark" size={11} color={colors.textOnAccent} />
        ) : (
          <Text style={[styles.stepNum, active && styles.stepNumOn]}>{n}</Text>
        )}
      </View>
      <Text style={[styles.stepLabel, (active || done) && styles.stepLabelOn]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  coach: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
    gap: 6,
  },
  coachTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    letterSpacing: -0.25,
    color: colors.textPrimary,
  },
  coachBody: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  coachCta: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  steps: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  stepItem: { alignItems: 'center', gap: 4, minWidth: 64 },
  stepBubble: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  stepBubbleOn: {
    borderColor: `${colors.accent}99`,
    backgroundColor: colors.accentSubtle,
  },
  stepBubbleDone: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  stepNum: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.textMuted,
  },
  stepNumOn: { color: colors.accentText },
  stepLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.textMuted,
  },
  stepLabelOn: { color: colors.textPrimary },
  stepLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 14,
  },
  block: { gap: spacing.sm },
  typeRail: {
    gap: spacing.sm,
    paddingVertical: 2,
    paddingRight: spacing.md,
  },
  typeTile: {
    width: 112,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    backgroundColor: colors.card,
    padding: spacing.sm,
    gap: 6,
  },
  typeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  typeLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  typeCount: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
  },
  typeCountMuted: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  typeSelected: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  typeSelectedTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    color: colors.textOnAccent,
  },
  typeTap: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  typeAdd: {
    width: 80,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.card,
  },
  typeAddTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  emptyType: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
  },
  emptyTypeTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  emptyTypeHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  actionStage: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
  },
  actionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionHeadText: { flex: 1, gap: 2 },
  ringWrap: { width: 64, height: 64 },
  ringTrack: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringFill: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 32,
    borderWidth: 3,
  },
  ringInner: { alignItems: 'center' },
  ringValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
  },
  ringLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    color: colors.mutedForeground,
    marginTop: -2,
  },
  barTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 3 },
  barMeta: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginTop: -2,
  },
  modeSwitch: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(0,0,0,0.25)',
    gap: 2,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: radius.pill,
  },
  modeBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  modeBtnTxtOn: { color: colors.textOnAccent },
  formWrap: { gap: spacing.sm },
  formPrompt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: `${colors.success}44`,
    backgroundColor: `${colors.success}14`,
  },
  successTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
  },
  successHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  successLink: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
  },
  listWrap: { gap: spacing.sm },
  emptyList: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  emptyHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  quotaBlock: { gap: spacing.sm },
  quotaHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quotaClose: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  quotaLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
  },
  quotaLinkTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.mutedForeground,
  },
  distributeDoor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  distributeBody: { flex: 1, gap: 2 },
  distributeTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.foreground,
  },
  distributeHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
});
