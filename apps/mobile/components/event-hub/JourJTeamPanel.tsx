import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import {
  formatCredits,
  formatFcfa,
  scannerSeatTariff,
  SECURITY_SCANNER_SEAT_FCFA,
} from '@/lib/invora-credits';
import { formatTeamInviteError } from '@/lib/format-team-invite-error';
import { normalizePhone } from '@/lib/inviter-engine';
import { loadParticipantRolesFromEvent, type AccessTypeItem } from '@/lib/access-types';
import { securityScannerWhatsAppMessage } from '@/lib/security-scanner-share';
import { FALCON_POST_COUNT, SCANNER_BRAND, type ScannerTerrainVariant } from '@/lib/scanner-post-branding';
import {
  falconTerrainOptions,
  mergeSecurityOptionsWithQuotas,
  securityTerrainOptionsFromAccessTypes,
  type SecurityTerrainOption,
} from '@/lib/team-presets';
import { openWhatsAppToPhone, openWhatsAppWithMessage } from '@/lib/whatsapp-share';
import { fetchCreditWalletSummary } from '@/services/credit-purchase.service';
import {
  fetchSecurityMemberScans,
  listSecurityPostQuotas,
  listSecurityScannerRoster,
  registerSecurityMember,
  setSecurityPostQuota,
  setSecurityScannerEnabled,
  type SecurityMemberScanRow,
  type SecurityPostQuota,
  type SecurityScannerRosterRow,
} from '@/services/event-team.service';
import type { TeamInviteResult } from '@/types/event-team';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  eventId: string;
  eventTitle?: string;
  onRefresh?: () => void;
  readOnly?: boolean;
  /** établissement = FALCON · événement = Sécurité */
  variant?: ScannerTerrainVariant;
};

function quotaFor(map: Map<string, SecurityPostQuota>, code: string): SecurityPostQuota {
  return (
    map.get(code) ?? {
      accessTypeCode: code,
      accessTypeLabel: code,
      quota: 0,
      filled: 0,
      remaining: 0,
    }
  );
}

/**
 * Liste agents + actions en modal (ajout / fiche).
 * Rien d’encombrant sur l’écran principal.
 */
export function JourJTeamPanel({
  eventId,
  eventTitle,
  onRefresh,
  readOnly = false,
  variant = 'event',
}: Props) {
  useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const brand = SCANNER_BRAND[variant];
  const isVenue = variant === 'venue';

  const [roles, setRoles] = useState<AccessTypeItem[]>([]);
  const [quotas, setQuotas] = useState<SecurityPostQuota[]>([]);
  const [roster, setRoster] = useState<SecurityScannerRosterRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [creditsRemaining, setCreditsRemaining] = useState<number | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [optionIndex, setOptionIndex] = useState(0);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [quotaBusy, setQuotaBusy] = useState(false);
  const [latest, setLatest] = useState<TeamInviteResult | null>(null);
  const [latestAgentName, setLatestAgentName] = useState<string | undefined>();
  const [latestAgentPhone, setLatestAgentPhone] = useState<string | null>(null);

  const [selectedMember, setSelectedMember] = useState<SecurityScannerRosterRow | null>(null);
  const [memberScans, setMemberScans] = useState<SecurityMemberScanRow[]>([]);
  const [memberBusy, setMemberBusy] = useState(false);
  const [toggleBusy, setToggleBusy] = useState(false);

  const options = useMemo(() => {
    const base = isVenue
      ? falconTerrainOptions(FALCON_POST_COUNT)
      : securityTerrainOptionsFromAccessTypes(roles);
    return mergeSecurityOptionsWithQuotas(base, quotas);
  }, [roles, quotas, isVenue]);
  const selected: SecurityTerrainOption = options[optionIndex] ?? options[0]!;
  const quotaMap = useMemo(() => {
    const map = new Map<string, SecurityPostQuota>();
    for (const q of quotas) map.set(q.accessTypeCode, q);
    return map;
  }, [quotas]);
  const selectedQuota = quotaFor(quotaMap, selected?.accessTypeCode ?? (isVenue ? 'fal-01' : 'standard'));
  const seat = scannerSeatTariff(isVenue);
  const canPay = creditsRemaining == null || creditsRemaining >= seat.credits;
  const canAdd = selectedQuota.quota > 0 && selectedQuota.remaining > 0 && canPay;

  const loadWallet = useCallback(async () => {
    try {
      const summary = await fetchCreditWalletSummary();
      setCreditsRemaining(summary?.remaining ?? null);
    } catch {
      setCreditsRemaining(null);
    }
  }, []);

  const loadQuotas = useCallback(async () => {
    try {
      setQuotas(await listSecurityPostQuotas(eventId));
    } catch {
      setQuotas([]);
    }
  }, [eventId]);

  const loadRoster = useCallback(async () => {
    try {
      setError(null);
      setRoster(await listSecurityScannerRoster(eventId));
    } catch (e) {
      setError(formatTeamInviteError(e));
      setRoster([]);
    }
  }, [eventId]);

  useEffect(() => {
    void loadParticipantRolesFromEvent(eventId)
      .then(setRoles)
      .catch(() => setRoles([]));
  }, [eventId]);

  useEffect(() => {
    void loadRoster();
    void loadWallet();
    void loadQuotas();
  }, [loadRoster, loadWallet, loadQuotas]);

  useEffect(() => {
    setOptionIndex(0);
  }, [options.length]);

  async function bumpSelectedQuota(delta: number) {
    if (!selected) return;
    const current = selectedQuota;
    const next = Math.max(current.filled, Math.min(500, current.quota + delta));
    if (next === current.quota) return;
    setQuotaBusy(true);
    try {
      const row = await setSecurityPostQuota({
        eventId,
        accessTypeCode: selected.accessTypeCode,
        accessTypeLabel: selected.accessTypeLabel,
        quota: next,
      });
      setQuotas((prev) => {
        const others = prev.filter((q) => q.accessTypeCode !== row.accessTypeCode);
        return [...others, row];
      });
      onRefresh?.();
    } catch (e) {
      Alert.alert('Effectif', formatTeamInviteError(e));
    } finally {
      setQuotaBusy(false);
    }
  }

  function openAdd() {
    setLatest(null);
    setName('');
    setPhone('');
    setError(null);
    setAddOpen(true);
    void loadWallet();
    void loadQuotas();
  }

  async function onRegister() {
    const fullName = name.trim();
    if (!fullName && !phone.trim()) {
      Alert.alert('Agent', 'Indiquez au moins un nom ou un téléphone.');
      return;
    }
    if (selectedQuota.quota <= 0) {
      Alert.alert('Effectif', 'Augmentez d’abord l’effectif du poste (+).');
      return;
    }
    if (selectedQuota.remaining <= 0) {
      Alert.alert('Effectif plein', `« ${selected.label} » est complet.`);
      return;
    }
    if (!canPay) {
      Alert.alert(
        'Crédits',
        `Il faut ${formatFcfa(SECURITY_SCANNER_SEAT_FCFA)} (1 crédit).`,
        [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Recharger',
            onPress: () => router.push('/(tabs)/compte/credits' as never),
          },
        ],
      );
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const result = await registerSecurityMember({
        eventId,
        accessTypeCode: selected.accessTypeCode,
        accessTypeLabel: selected.accessTypeLabel,
        displayName: fullName || undefined,
        phone: phone.trim() ? normalizePhone(phone) : undefined,
      });
      setLatest(result);
      setLatestAgentName(fullName || undefined);
      setLatestAgentPhone(phone.trim() ? normalizePhone(phone) : null);
      setName('');
      setPhone('');
      await Promise.all([loadRoster(), loadWallet(), loadQuotas()]);
      onRefresh?.();
    } catch (e) {
      setError(formatTeamInviteError(e));
    } finally {
      setBusy(false);
    }
  }

  function guideMessage(input: {
    agentName?: string;
    missionLabel: string;
    jourJCode: string;
  }) {
    return securityScannerWhatsAppMessage({ ...input, eventTitle });
  }

  async function shareAgent(input: {
    agentName?: string;
    missionLabel: string;
    jourJCode: string;
    phone?: string | null;
  }) {
    const message = guideMessage(input);
    if (input.phone) {
      const ok = await openWhatsAppToPhone(input.phone, message);
      if (ok) return;
    }
    const shared = await openWhatsAppWithMessage(message);
    if (!shared) {
      await Share.share({ title: `Sécurité · ${input.missionLabel}`, message });
    }
  }

  async function onShareLatest() {
    if (!latest?.jourJCode) return;
    await shareAgent({
      agentName: latestAgentName,
      missionLabel: latest.missionLabel,
      jourJCode: latest.jourJCode,
      phone: latestAgentPhone,
    });
  }

  async function onToggle(member: SecurityScannerRosterRow, enabled: boolean) {
    setToggleBusy(true);
    try {
      await setSecurityScannerEnabled(member.memberId, enabled);
      setRoster((prev) =>
        prev.map((row) =>
          row.memberId === member.memberId ? { ...row, scannerEnabled: enabled } : row,
        ),
      );
      if (selectedMember?.memberId === member.memberId) {
        setSelectedMember({ ...member, scannerEnabled: enabled });
      }
      onRefresh?.();
    } catch (e) {
      Alert.alert('Scanner', formatTeamInviteError(e));
    } finally {
      setToggleBusy(false);
    }
  }

  async function openMember(member: SecurityScannerRosterRow) {
    setSelectedMember(member);
    setMemberBusy(true);
    setMemberScans([]);
    try {
      setMemberScans(await fetchSecurityMemberScans(member.memberId));
    } catch (e) {
      Alert.alert('Scans', formatTeamInviteError(e));
    } finally {
      setMemberBusy(false);
    }
  }

  const sheetPad = { paddingBottom: Math.max(insets.bottom, spacing.md) };

  return (
    <View style={styles.wrap}>
      <View style={styles.listHead}>
        <Text style={styles.listTitle}>{isVenue ? 'Agents FALCON' : 'Agents'}</Text>
        {!readOnly ? (
          <PressableClean onPress={openAdd} pressedOpacity={0.85} style={styles.addChip}>
            <Text style={styles.addChipTxt}>+ Agent</Text>
          </PressableClean>
        ) : null}
      </View>

      {error && !addOpen ? <Text style={styles.error}>{error}</Text> : null}

      {roster.length === 0 ? (
        <Text style={styles.empty}>
          {readOnly
            ? 'Aucun agent.'
            : isVenue
              ? 'Ajoutez le premier agent FALCON (INV-FAL).'
              : 'Ajoutez le premier agent Sécurité (INV-SEC).'}
        </Text>
      ) : (
        roster.map((member) => (
          <PressableClean
            key={member.memberId}
            style={[
              styles.row,
              member.scannerEnabled ? styles.rowOn : styles.rowOff,
            ]}
            onPress={() => void openMember(member)}
            pressedOpacity={0.9}
          >
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: member.scannerEnabled
                    ? colors.success
                    : colors.warning,
                },
              ]}
            />
            <View style={styles.rowCopy}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {member.displayName}
              </Text>
              <Text style={styles.rowMeta} numberOfLines={1}>
                {member.missionLabel}
                {member.deviceLinked ? '' : ' · code non saisi'}
              </Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.rowStat}>{member.validCount}</Text>
              <Text style={styles.rowStatMuted}>OK</Text>
            </View>
          </PressableClean>
        ))
      )}

      {/* —— Ajouter —— */}
      <Modal
        visible={addOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setAddOpen(false)}
      >
        <View style={styles.sheetRoot}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setAddOpen(false)}
            accessibilityLabel="Fermer"
          />
          <View style={[styles.sheet, sheetPad]}>
            <View style={styles.handle} />
            <Text style={styles.sheetTitle}>
              {latest?.jourJCode ? 'Code prêt' : 'Nouvel agent'}
            </Text>

            {latest?.jourJCode ? (
              <View style={styles.codeBlock}>
                <View style={styles.codeCard}>
                  <Text style={styles.codeEyebrow}>Code scanner</Text>
                  <Text style={styles.code}>{latest.jourJCode}</Text>
                  <Text style={styles.hint}>Envoyez ce code — pas de compte requis.</Text>
                </View>
                <View style={styles.rowActions}>
                  <CtaButton
                    label="WhatsApp"
                    variant="whatsapp"
                    onPress={() => void onShareLatest()}
                    style={styles.flex}
                  />
                  <CtaButton
                    label="Copier"
                    variant="secondary"
                    onPress={() => {
                      void Clipboard.setStringAsync(latest.jourJCode!);
                      Alert.alert('Copié', 'Code copié.');
                    }}
                    style={styles.flex}
                  />
                </View>
                <CtaButton
                  label="Terminé"
                  variant="ghost"
                  onPress={() => {
                    setLatest(null);
                    setAddOpen(false);
                  }}
                />
              </View>
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.form}
              >
                <InvoraFieldLabel>Poste</InvoraFieldLabel>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chips}
                >
                  {options.map((opt, idx) => {
                    const q = quotaFor(quotaMap, opt.accessTypeCode);
                    const on = idx === optionIndex;
                    return (
                      <PressableClean
                        key={opt.accessTypeCode}
                        style={[styles.chip, on && styles.chipOn]}
                        onPress={() => setOptionIndex(idx)}
                        pressedOpacity={0.9}
                      >
                        <Text style={[styles.chipTxt, on && styles.chipTxtOn]}>
                          {opt.label}
                          {q.quota > 0 ? ` · ${q.filled}/${q.quota}` : ''}
                        </Text>
                      </PressableClean>
                    );
                  })}
                </ScrollView>

                <View style={styles.quotaBar}>
                  <Text style={styles.hint}>
                    Effectif {selectedQuota.filled}/{selectedQuota.quota || 0}
                  </Text>
                  <View style={styles.stepper}>
                    <PressableClean
                      style={styles.stepBtn}
                      onPress={() => void bumpSelectedQuota(-1)}
                      disabled={quotaBusy || selectedQuota.quota <= selectedQuota.filled}
                      pressedOpacity={0.85}
                    >
                      <Text style={styles.stepBtnTxt}>−</Text>
                    </PressableClean>
                    <PressableClean
                      style={styles.stepBtn}
                      onPress={() => void bumpSelectedQuota(1)}
                      disabled={quotaBusy}
                      pressedOpacity={0.85}
                    >
                      <Text style={styles.stepBtnTxt}>+</Text>
                    </PressableClean>
                  </View>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Nom"
                  placeholderTextColor={colors.textMuted}
                  value={name}
                  onChangeText={setName}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Téléphone WhatsApp"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />

                {creditsRemaining != null ? (
                  <Text style={[styles.hint, !canPay && styles.hintWarn]}>
                    {formatCredits(creditsRemaining)} crédit
                    {creditsRemaining !== 1 ? 's' : ''} · {formatFcfa(seat.fcfa)}
                  </Text>
                ) : null}

                {error ? <Text style={styles.error}>{error}</Text> : null}

                <CtaButton
                  label={
                    busy
                      ? '…'
                      : !canPay
                        ? 'Recharger les crédits'
                        : selectedQuota.quota <= 0
                          ? 'Définir l’effectif (+)'
                          : selectedQuota.remaining <= 0
                            ? 'Effectif plein'
                            : `Ajouter · ${formatFcfa(seat.fcfa)}`
                  }
                  onPress={() => {
                    if (!canPay) {
                      router.push('/(tabs)/compte/credits' as never);
                      return;
                    }
                    void onRegister();
                  }}
                  disabled={busy || (!canAdd && canPay)}
                />
                <CtaButton label="Annuler" variant="ghost" onPress={() => setAddOpen(false)} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* —— Fiche agent —— */}
      <Modal
        visible={!!selectedMember}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedMember(null)}
      >
        <View style={styles.sheetRoot}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setSelectedMember(null)}
            accessibilityLabel="Fermer"
          />
          <View style={[styles.sheet, sheetPad]}>
            <View style={styles.handle} />
            {selectedMember ? (
              <>
                <Text style={styles.sheetTitle}>{selectedMember.displayName}</Text>
                <Text style={styles.hint}>{selectedMember.missionLabel}</Text>

                <View style={styles.toggleRow}>
                  <Text style={styles.toggleLabel}>Scanner</Text>
                  <Switch
                    value={selectedMember.scannerEnabled}
                    onValueChange={(v) => void onToggle(selectedMember, v)}
                    disabled={readOnly || toggleBusy}
                    trackColor={{ false: colors.border, true: 'rgba(34, 197, 94, 0.45)' }}
                    thumbColor={
                      selectedMember.scannerEnabled ? colors.success : colors.mutedForeground
                    }
                  />
                </View>

                {selectedMember.jourJCode ? (
                  <View style={styles.codeBlock}>
                    <View style={styles.codeCard}>
                      <Text style={styles.codeEyebrow}>Code scanner</Text>
                      <Text style={styles.codeMini}>{selectedMember.jourJCode}</Text>
                    </View>
                    <View style={styles.rowActions}>
                      <CtaButton
                        label="WhatsApp"
                        variant="whatsapp"
                        onPress={() =>
                          void shareAgent({
                            agentName: selectedMember.displayName,
                            missionLabel: selectedMember.missionLabel,
                            jourJCode: selectedMember.jourJCode!,
                            phone: selectedMember.phone,
                          })
                        }
                        style={styles.flex}
                      />
                      <CtaButton
                        label="Copier"
                        variant="secondary"
                        onPress={() => {
                          void Clipboard.setStringAsync(selectedMember.jourJCode!);
                          Alert.alert('Copié', 'Code copié.');
                        }}
                        style={styles.flex}
                      />
                    </View>
                  </View>
                ) : null}

                <InvoraFieldLabel>Scans</InvoraFieldLabel>
                {memberBusy ? (
                  <ActivityIndicator color={colors.accent} />
                ) : memberScans.length === 0 ? (
                  <Text style={styles.empty}>Aucun scan.</Text>
                ) : (
                  <ScrollView style={styles.scanList} showsVerticalScrollIndicator={false}>
                    {memberScans.map((scan) => (
                      <View key={scan.id} style={styles.scanRow}>
                        <Text style={styles.rowTitle} numberOfLines={1}>
                          {scan.guestName}
                        </Text>
                        <Text style={styles.rowMeta} numberOfLines={1}>
                          {scan.accessTypeLabel}
                          {' · '}
                          {new Date(scan.at).toLocaleTimeString('fr-FR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                          {scan.status === 'denied' ? ' · refus' : ''}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                )}

                <CtaButton
                  label="Fermer"
                  variant="ghost"
                  onPress={() => setSelectedMember(null)}
                />
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.xs },
  listHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  listTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  addChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.button,
  },
  addChipTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.buttonText,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    paddingVertical: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.xs,
  },
  rowOn: {
    borderColor: 'rgba(76, 195, 138, 0.35)',
    backgroundColor: colors.successSubtle,
  },
  rowOff: {
    borderColor: 'rgba(136, 110, 196, 0.35)',
    backgroundColor: colors.warningSubtle,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  rowCopy: { flex: 1, gap: 1, minWidth: 0 },
  rowTitle: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  rowMeta: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  statPill: {
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    backgroundColor: 'rgba(124, 104, 156, 0.12)',
  },
  rowStat: { fontFamily: fonts.monoSemiBold, fontSize: 14, color: colors.accent },
  rowStatMuted: {
    fontFamily: fonts.sans,
    fontSize: 9,
    letterSpacing: 0.4,
    color: colors.accentText,
  },
  error: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.destructive },
  hint: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, textAlign: 'center' },
  hintWarn: { color: colors.destructive },
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  sheet: {
    maxHeight: '88%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.sm,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.card,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: spacing.xs,
  },
  sheetTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 20,
    color: colors.foreground,
  },
  form: { gap: spacing.sm, paddingBottom: spacing.md },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  chips: { gap: spacing.xs, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  chipOn: {
    borderColor: colors.button,
    backgroundColor: colors.button,
  },
  chipTxt: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.foreground },
  chipTxtOn: { color: colors.buttonText },
  quotaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: { flexDirection: 'row', gap: 8 },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(78, 86, 66, 0.55)',
    backgroundColor: 'rgba(78, 86, 66, 0.16)',
  },
  stepBtnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.accent,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.foreground,
    backgroundColor: colors.background,
  },
  codeBlock: { gap: spacing.sm, alignItems: 'stretch' },
  codeCard: {
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(42, 160, 150, 0.4)',
    backgroundColor: colors.accent2Subtle,
    alignItems: 'center',
  },
  codeEyebrow: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.accent2Text,
  },
  code: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 20,
    letterSpacing: 1,
    color: colors.accentSecondary,
    textAlign: 'center',
  },
  codeMini: {
    fontFamily: fonts.monoMedium,
    fontSize: 14,
    letterSpacing: 0.6,
    color: colors.accentSecondary,
    textAlign: 'center',
  },
  rowActions: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.successSubtle,
    borderWidth: 1,
    borderColor: 'rgba(76, 195, 138, 0.3)',
  },
  toggleLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  scanList: { maxHeight: 240 },
  scanRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 2,
  },
}));
