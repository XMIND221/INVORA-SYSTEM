import { Link, useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { StaffScannerWorkspace } from '@/components/scanner/StaffScannerWorkspace';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PublicDigitalPassLookup } from '@/components/public/PublicDigitalPassLookup';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { MobileShell } from '@/components/invora/MobileShell';
import { ModuleScreen } from '@/components/invora/ModuleScreen';
import { PublicPassesWorkspace } from '@/components/public/PublicPassesWorkspace';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { InvoraBrandMark } from '@/components/ux/InvoraBrandMark';
import { GlassPanel, StatBadge, SurfaceCard } from '@/components/invora/Primitives';
import { InvoraCreditsPanel } from '@/components/invora/InvoraCreditsPanel';
import { CtaButton } from '@/components/ux/CtaButton';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCreateOrganizerPayout,
  useFinancialLedger,
  useOrganizerFinanceDashboard,
  useOrganizerPayouts,
} from '@/hooks/useOrganizerFinance';
import { isVendreUiEnabled } from '@/lib/invora-v1';
import { fcfa } from '@/lib/invora-mock';
import { colors, fonts, gradients, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { EmptyState } from '@/components/states/EmptyState';
import { useQuery } from '@tanstack/react-query';
import { fetchPublicProfileBySlug } from '@/services/ecosystem-identity.service';
import { LoadingState } from '@/components/invora/States';

const PAD = 20;

export function PublicLandingScreen() {
  useTheme();
  const router = useRouter();

  return (
    <MobileShell bg="hero">
      <View style={styles.publicLanding}>
        <InvoraBrandMark variant="lockup" height={48} luminous style={styles.publicBrandMark} />
        <Text style={styles.publicTitle}>Accès invités & organisateurs</Text>
        <CtaButton
          label="Connexion organisateur"
          onPress={() => router.push('/auth/enter')}
          variant="primary"
        />
        <View style={styles.publicLinks}>
          <Link href="/public/claim" asChild>
            <Pressable>
              <Text style={styles.publicLinkText}>Réclamer un accès invité</Text>
            </Pressable>
          </Link>
          {isVendreUiEnabled() ? (
            <Link href="/public/ticket" asChild>
              <Pressable>
                <Text style={styles.publicLinkText}>Retrouver mon billet</Text>
              </Pressable>
            </Link>
          ) : null}
        </View>
      </View>
    </MobileShell>
  );
}

export function PublicClaimScreen() {
  useTheme();
  const router = useRouter();
  const [phone, setPhone] = useState('+221 77 ');
  const [step, setStep] = useState<'input' | 'confirmed'>('input');

  if (step === 'confirmed') {
    return (
      <MobileShell bg="inviter" header={<ScreenHeader back="/public/claim" title="Confirmé" />}>
        <View style={styles.claimConfirmed}>
          <LinearGradient colors={[...gradients.gold]} style={styles.claimIcon}>
            <InvoraIon name="sparkles" size={32} color="#1A1028" />
          </LinearGradient>
          <Text style={styles.claimTitle}>Votre accès est confirmé</Text>
          <Text style={styles.claimSub}>Retrouvez votre pass dans votre wallet.</Text>
          <CtaButton
            label="Ouvrir mon wallet"
            onPress={() => router.push('/(tabs)/wallet')}
            variant="primary"
          />
        </View>
      </MobileShell>
    );
  }

  return (
    <MobileShell bg="inviter" header={<ScreenHeader back="/public" title="Réclamer mon accès" />}>
      <View style={styles.claimForm}>
        <Text style={styles.claimTitle}>Vous avez été invité</Text>
        <Text style={styles.claimSub}>
          Entrez votre téléphone pour récupérer votre accès.
        </Text>
        <TextInput
          style={styles.claimInput}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <CtaButton
          label="Confirmer"
          onPress={() => setStep('confirmed')}
          variant="universe"
          universe="inviter"
        />
      </View>
    </MobileShell>
  );
}

export function PublicAccessScreen() {
  useTheme();
  return (
    <PublicDigitalPassLookup
      title="Vérifier un accès"
      subtitle="Entrez la référence reçue par l'organisateur ou scannez le QR."
      backHref="/public"
      sourceKind="invitation"
    />
  );
}

export function PublicTicketScreen() {
  useTheme();
  return (
    <PublicDigitalPassLookup
      title="Retrouver mon billet"
      subtitle="Entrez la référence de votre billet ou scannez le QR."
      backHref="/public"
      sourceKind="ticket"
    />
  );
}

export function PublicPassScreen() {
  useTheme();
  return (
    <ModuleScreen
      title="Mon pass"
      back="/public"
      rows={[
        {
          icon: 'ticket',
          title: 'Afficher le QR',
          subtitle: 'Ouvrir en plein écran',
          href: '/(tabs)/wallet',
        },
      ]}
    />
  );
}

export function PublicPassesScreen() {
  useTheme();
  return (
    <MobileShell header={<ScreenHeader back="/" title="Mes passes" />}>
      <PublicPassesWorkspace />
    </MobileShell>
  );
}

export function PublicScannerScreen() {
  useTheme();
  return (
    <MobileShell header={<ScreenHeader back="/public" title="Scanner staff" />}>
      <ScrollView contentContainerStyle={styles.staffScannerBody}>
        <View style={styles.appOnlyCard}>
          <Text style={styles.appOnlyTitle}>Application INVORA requise</Text>
          <Text style={styles.appOnlyBody}>
            Le scanner staff fonctionne uniquement dans l'application mobile INVORA. Installez l'app, puis entrez le code reçu de l'organisateur.
          </Text>
        </View>
      </ScrollView>
    </MobileShell>
  );
}

export function PublicPartnerScreen() {
  useTheme();
  return (
    <ModuleScreen
      title="Programme partenaire"
      back="/public"
      rows={[
        {
          icon: 'handshake',
          title: 'Bientôt',
          subtitle: 'Grilles de commission encore en attente.',
          href: '/public',
        },
      ]}
    />
  );
}

export function PublicTeamScreen() {
  useTheme();
  return (
    <ModuleScreen
      title="Rejoindre l'équipe"
      back="/public"
      rows={[
        {
          icon: 'users',
          title: 'Activer mon invitation',
          subtitle: 'Vous avez été invité',
          href: '/public/team',
        },
        { icon: 'badge', title: 'Mon rôle', subtitle: 'Scanner', href: '/public/team' },
      ]}
    />
  );
}

export function PublicCollaborateScreen() {
  useTheme();
  return (
    <ModuleScreen
      title="Collaborer"
      back="/public"
      rows={[
        {
          icon: 'users',
          title: 'Accepter la collaboration',
          subtitle: 'Vous avez été invité',
          href: '/public/collaborate',
        },
      ]}
    />
  );
}

export function PublicProfileScreen() {
  useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const slugKey = String(slug ?? '').trim();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['public-profile', slugKey],
    queryFn: () => fetchPublicProfileBySlug(slugKey),
    enabled: !!slugKey,
  });

  return (
    <MobileShell
      bg="hero"
      header={<ScreenHeader back="/(tabs)/compte/profil-public" title={slugKey ? `@${slugKey}` : 'Profil'} />}
    >
      {isLoading ? (
        <LoadingState />
      ) : isError || !data ? (
        <View style={styles.profilePad}>
          <EmptyState
            title="Profil introuvable"
            description="Ce profil public n’existe pas ou n’est pas visible."
            actionLabel="Réessayer"
            onAction={() => void refetch()}
          />
        </View>
      ) : (
        <View style={styles.profilePad}>
          <GlassPanel>
            <View style={styles.profileRow}>
              <LinearGradient colors={[...gradients.gold]} style={styles.profileAvatar}>
                <Text style={styles.profileInitials}>
                  {(data.publicName ?? slugKey).slice(0, 2).toUpperCase()}
                </Text>
              </LinearGradient>
              <View>
                <Text style={styles.profileName}>{data.publicName ?? `@${slugKey}`}</Text>
                <Text style={styles.profileLoc}>{data.publicCity ?? 'Profil public'}</Text>
              </View>
            </View>
            {data.publicBio ? <Text style={styles.profileLoc}>{data.publicBio}</Text> : null}
            <View style={styles.profileStats}>
              <StatBadge value={data.stats.eventsCreated} label="créés" accent="inviter" />
              <StatBadge value={data.stats.eventsParticipated} label="participations" />
              <StatBadge value={data.stats.eventsStaff} label="staff" />
            </View>
          </GlassPanel>
        </View>
      )}
    </MobileShell>
  );
}

export function FinanceIndexScreen() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { data: dashboard, isLoading } = useOrganizerFinanceDashboard(user?.id);
  const { data: ledger } = useFinancialLedger('organizer');
  const balance = dashboard?.availableFcfa ?? 0;
  const recent = (ledger ?? []).slice(0, 4);

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/compte" title="Finance" />}>
      <View style={styles.profilePad}>
        <GlassPanel>
          <Text style={styles.financeLabel}>Solde disponible</Text>
          {isLoading ? (
            <ActivityIndicator color={colors.foreground} style={{ marginVertical: 12 }} />
          ) : (
            <Text style={styles.financeBalance}>{fcfa(balance)}</Text>
          )}
          <Text style={styles.financeDelta}>Solde synchronisé avec le serveur</Text>
          <View style={styles.financeActions}>
            <CtaButton
              label="Retirer"
              onPress={() => router.push('/(tabs)/finance/retraits')}
              variant="primary"
            />
            <CtaButton
              label="Transactions"
              onPress={() => router.push('/(tabs)/finance/transactions')}
              variant="glass"
            />
          </View>
        </GlassPanel>
      </View>
      <View style={styles.txHeader}>
        <Text style={styles.txTitle}>Dernières transactions</Text>
        <Link href="/(tabs)/finance/transactions" asChild>
          <Pressable>
            <Text style={styles.seeAll}>Tout voir</Text>
          </Pressable>
        </Link>
      </View>
      <View style={styles.txList}>
        {recent.length === 0 ? (
          <Text style={styles.financeDelta}>Aucune transaction récente.</Text>
        ) : (
          recent.map((t, i) => (
            <SurfaceCard key={`${t.at}-${i}`} style={styles.txCard}>
              <View style={styles.txRow}>
                <View>
                  <Text style={styles.txLabel}>{t.reference ?? 'Opération'}</Text>
                  <Text style={styles.txDate}>{new Date(t.at).toLocaleDateString('fr-FR')}</Text>
                </View>
                <Text style={[styles.txAmount, { color: colors.success }]}>
                  {t.organizerNetFcfa != null ? fcfa(t.organizerNetFcfa) : '—'}
                </Text>
              </View>
            </SurfaceCard>
          ))
        )}
      </View>
    </MobileShell>
  );
}

export function FinanceTransactionsScreen() {
  useTheme();
  const { data: ledger, isLoading } = useFinancialLedger('organizer');
  const rows = ledger ?? [];

  if (isLoading) {
    return (
      <MobileShell header={<ScreenHeader back="/(tabs)/finance" title="Transactions" />}>
        <ActivityIndicator color={colors.foreground} style={{ margin: 24 }} />
      </MobileShell>
    );
  }

  return (
    <ModuleScreen
      title="Transactions"
      back="/(tabs)/finance"
      rows={rows.slice(0, 20).map((t) => ({
        icon: 'activity' as const,
        title: t.organizerNetFcfa != null ? fcfa(t.organizerNetFcfa) : '—',
        subtitle: `${t.reference ?? 'Opération'} · ${new Date(t.at).toLocaleDateString('fr-FR')}`,
        href: '/(tabs)/finance/transactions' as Href,
      }))}
    />
  );
}

export function FinanceRetraitsScreen() {
  useTheme();
  const { data: payouts, isLoading } = useOrganizerPayouts();
  const createPayout = useCreateOrganizerPayout();
  const [amount, setAmount] = useState('');

  const requestWithdrawal = () => {
    const value = Number(amount.replace(/\D/g, ''));
    if (!value || value < 1000) return;
    createPayout.mutate(value);
    setAmount('');
  };

  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/finance" title="Retraits" />}>
      <View style={styles.claimForm}>
        <Text style={styles.claimTitle}>Demander un retrait</Text>
        <TextInput
          style={styles.claimInput}
          value={amount}
          onChangeText={setAmount}
          keyboardType="number-pad"
          placeholder="Montant FCFA"
          placeholderTextColor={colors.mutedForeground}
        />
        <CtaButton
          label={createPayout.isPending ? 'Envoi…' : 'Soumettre la demande'}
          onPress={requestWithdrawal}
          variant="primary"
          disabled={createPayout.isPending}
          loading={createPayout.isPending}
        />
      </View>
      {isLoading ? (
        <ActivityIndicator color={colors.foreground} style={{ margin: 24 }} />
      ) : (
        <View style={styles.txList}>
          {(payouts ?? []).map((p) => (
            <SurfaceCard key={p.id} style={styles.txCard}>
              <Text style={styles.txLabel}>{fcfa(p.amountFcfa)}</Text>
              <Text style={styles.txDate}>
                {p.status} · {new Date(p.requestedAt).toLocaleDateString('fr-FR')}
              </Text>
            </SurfaceCard>
          ))}
        </View>
      )}
    </MobileShell>
  );
}

export function FinancePartenaireScreen() {
  useTheme();
  return (
    <ModuleScreen
      title="Partenaire"
      back="/(tabs)/finance"
      rows={[
        {
          icon: 'handshake',
          title: 'Bientôt',
          subtitle: 'Grilles de commission encore en attente.',
          href: '/(tabs)/finance',
        },
      ]}
    />
  );
}

export function ScannerScreen() {
  useTheme();
  return (
    <MobileShell header={<ScreenHeader back="/(tabs)/accueil" title="Scanner" />}>
      <ScrollView contentContainerStyle={styles.staffScannerBody}>
        <StaffScannerWorkspace title="Scanner terrain" />
      </ScrollView>
    </MobileShell>
  );
}

export function ScannerResultValidScreen() {
  useTheme();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={['#062a14', '#000000']}
      style={[styles.resultRoot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <View style={styles.resultIconSuccess}>
        <InvoraIon name="check" size={48} color="#000" />
      </View>
      <Text style={styles.resultTitle}>Accès validé</Text>
      <Text style={styles.resultSub}>Présentez le prochain QR</Text>
      <Text style={styles.resultMeta}>Scanner INVORA</Text>
      <Link href="/(tabs)/scanner" asChild>
        <Pressable style={styles.resultBtn}>
          <Text style={styles.resultBtnText}>Scanner suivant</Text>
        </Pressable>
      </Link>
    </LinearGradient>
  );
}

export function ScannerResultDeniedScreen() {
  useTheme();
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient
      colors={['#3a0a0a', '#000000']}
      style={[styles.resultRoot, { paddingTop: insets.top, paddingBottom: insets.bottom }]}
    >
      <View style={styles.resultIconDenied}>
        <InvoraIon name="close" size={48} color="#fff" />
      </View>
      <Text style={styles.resultTitle}>Accès refusé</Text>
      <Text style={styles.resultSub}>Ce QR n’est pas valide</Text>
      <Text style={styles.resultMeta}>Scanner INVORA</Text>
      <Link href="/(tabs)/scanner" asChild>
        <Pressable style={styles.resultBtn}>
          <Text style={styles.resultBtnText}>Scanner suivant</Text>
        </Pressable>
      </Link>
    </LinearGradient>
  );
}

const styles = createThemedStyles(() => ({
  claimForm: { paddingHorizontal: PAD, paddingTop: 24, gap: 16 },
  claimConfirmed: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: PAD,
    paddingTop: 64,
  },
  claimIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimTitle: {
    marginTop: 24,
    fontFamily: fonts.serifItalic,
    fontSize: 30,
    color: colors.foreground,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  claimSub: {
    marginTop: 8,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  staffScannerBody: { paddingHorizontal: PAD, paddingTop: 16, paddingBottom: 32 },
  appOnlyCard: {
    padding: 20,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 8,
  },
  appOnlyTitle: { fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.foreground },
  appOnlyBody: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: colors.mutedForeground },
  claimInput: {
    height: 56,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    fontSize: 15,
    color: colors.foreground,
  },
  profilePad: { paddingHorizontal: PAD, paddingTop: 16 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  profileAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitials: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: '#1A1028',
    fontStyle: 'italic',
  },
  profileName: {
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  profileLoc: { fontSize: 12, color: colors.mutedForeground },
  profileStats: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  financeLabel: {
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  financeBalance: {
    marginTop: 8,
    fontFamily: fonts.serifItalic,
    fontSize: 40,
    lineHeight: 42,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  financeDelta: { marginTop: 8, fontSize: 12, color: colors.success },
  financeActions: { marginTop: 20, flexDirection: 'row', gap: 8 },
  chartLabel: {
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  chart: {
    marginTop: 12,
    height: 112,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  chartBar: { flex: 1, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  txHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: PAD,
    paddingTop: 24,
  },
  txTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    color: colors.foreground,
    fontStyle: 'italic',
  },
  seeAll: { fontSize: 12, color: colors.mutedForeground },
  txList: { paddingHorizontal: PAD, paddingTop: 12, gap: 8 },
  txCard: { paddingVertical: 12 },
  txRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  txLabel: { fontSize: 14, fontWeight: '500', color: colors.foreground },
  txDate: { fontSize: 11, color: colors.mutedForeground, marginTop: 2 },
  txAmount: { fontWeight: '600' },
  scannerRoot: { flex: 1, backgroundColor: '#000' },
  scannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: PAD,
    paddingBottom: 16,
    zIndex: 10,
  },
  scannerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerBadge: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    fontSize: 11,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.8)',
  },
  scannerSpacer: { width: 44 },
  scannerCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scannerHint: { marginTop: 12, fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  scannerStart: {
    marginTop: 24,
    borderRadius: radius.pill,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  scannerStartText: { fontSize: 14, fontWeight: '600', color: '#000' },
  scannerFrameWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scannerFrame: { width: 256, height: 256, position: 'relative' },
  corner: {
    position: 'absolute',
    width: 28,
    height: 28,
    borderColor: colors.vendre,
  },
  cornerTl: { top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 12 },
  cornerTr: { top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 12 },
  cornerBl: { bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 12 },
  cornerBr: { bottom: 0, right: 0, borderBottomWidth: 2, borderRightWidth: 2, borderBottomRightRadius: 12 },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '45%',
    height: 2,
    backgroundColor: colors.vendre,
    shadowColor: colors.vendre,
    shadowOpacity: 0.8,
    shadowRadius: 20,
  },
  scannerFooter: { paddingHorizontal: PAD, paddingTop: 24, alignItems: 'center' },
  scannerFooterHint: { fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  simRow: { marginTop: 16, flexDirection: 'row', gap: 12 },
  simValid: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(34,197,94,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  simValidText: { fontSize: 12, color: colors.success },
  simDenied: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(239,68,68,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  simDeniedText: { fontSize: 12, color: colors.destructive },
  resultRoot: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: PAD },
  resultIconSuccess: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.success,
    shadowOpacity: 0.6,
    shadowRadius: 30,
  },
  resultIconDenied: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.destructive,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.destructive,
    shadowOpacity: 0.6,
    shadowRadius: 30,
  },
  resultTitle: {
    marginTop: 24,
    fontFamily: fonts.serifItalic,
    fontSize: 36,
    color: '#fff',
    fontStyle: 'italic',
  },
  resultSub: { marginTop: 12, fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  resultMeta: { marginTop: 4, fontSize: 12, color: 'rgba(255,255,255,0.5)' },
  resultBtn: {
    marginTop: 40,
    width: '100%',
    maxWidth: 320,
    borderRadius: radius.pill,
    backgroundColor: '#fff',
    paddingVertical: 14,
    alignItems: 'center',
  },
  resultBtnText: { fontWeight: '600', color: '#000' },
  publicLanding: {
    flex: 1,
    paddingHorizontal: PAD,
    paddingTop: 80,
    gap: 16,
  },
  publicBrandMark: {
    alignSelf: 'center',
    marginBottom: 8,
  },
  publicTitle: {
    fontFamily: fonts.serifItalic,
    fontSize: 32,
    lineHeight: 38,
    color: colors.foreground,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  publicLinks: { marginTop: 24, gap: 12, alignItems: 'center' },
  publicLinkText: { fontSize: 14, color: colors.mutedForeground, textDecorationLine: 'underline' },
}));
