/**
 * Mode partenaire — pour les lieux organisateurs : l'établissement propose
 * INVORA à ceux qui viennent chez lui (QR à afficher, lien à partager).
 * S'appuie sur le code Parrainage officiel existant : mêmes conditions,
 * même grille de commissions.
 */
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon, type InvoraIonName } from '@/components/invora/IconSymbol';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { LoadingState } from '@/components/states/LoadingState';
import { LUX } from '@/components/professional/onboarding/OnboardingKit';
import { feedback } from '@/lib/feedback';
import { publicWebBase } from '@/lib/public-links';
import { formatReferralParrainageCode } from '@/lib/referral-code';
import { getMyReferralApplication, getMyReferralDashboard } from '@/services/referral.service';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SPOTS: { icon: InvoraIonName; title: string; hint: string }[] = [
  { icon: 'storefront-outline', title: 'À l’accueil et en caisse', hint: 'Affichez le QR là où vos clients attendent.' },
  { icon: 'calendar-outline', title: 'Sur vos événements', hint: 'Ajoutez le lien à vos invitations et billets.' },
  { icon: 'share-social-outline', title: 'Sur vos réseaux', hint: 'Partagez le lien dans vos publications et messages.' },
];

export function VenuePartnerWorkspace() {
  useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setFailed(false);
      const [dash, app] = await Promise.all([getMyReferralDashboard(), getMyReferralApplication()]);
      const partner = (dash?.partner ?? null) as Record<string, unknown> | null;
      const raw = partner?.code ? String(partner.code) : '';
      setCode(raw ? formatReferralParrainageCode(raw) : null);
      const application = (app?.application ?? null) as Record<string, unknown> | null;
      setPending(!raw && String(application?.status ?? '') === 'pending');
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (loading) return <LoadingState message="Chargement du mode partenaire…" />;

  const base = publicWebBase();
  const link = code && base ? `${base}/r/${encodeURIComponent(code)}` : null;

  async function copy(value: string, label: string) {
    await Clipboard.setStringAsync(value);
    feedback.success(`${label} copié.`);
  }

  async function share() {
    if (!code) return;
    await Share.share({
      message: [
        'Rejoignez-moi sur INVORA : invitations, billets et passes au même endroit.',
        link ?? '',
        `Code partenaire : ${code}`,
      ]
        .filter(Boolean)
        .join('\n'),
    });
  }

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} tintColor={LUX.goldBright} />
      }
    >
      <View style={styles.head}>
        <Text style={styles.kicker}>MODE PARTENAIRE</Text>
        <Text style={styles.title}>Faites venir vos clients sur INVORA</Text>
        <Text style={styles.sub}>
          Proposez l’application à ceux qui viennent chez vous : ils l’installent avec votre code, et
          votre lieu est reconnu comme partenaire.
        </Text>
      </View>

      {code ? (
        <>
          <View style={styles.qrCard}>
            <LinearGradient
              colors={[colors.surfaceElevated, colors.surface, colors.bgSecondary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            {link ? (
              <InvoraSealQr value={link} size={190} label={false} variant="scan" />
            ) : null}
            <Text style={styles.codeLabel}>VOTRE CODE PARTENAIRE</Text>
            <Text style={styles.code}>{code}</Text>
            {!link ? (
              <Text style={styles.qrMissing}>
                Le lien web d’INVORA n’est pas configuré sur cet appareil : partagez le code.
              </Text>
            ) : null}
          </View>

          <View style={styles.actions}>
            <PressableClean style={styles.primaryWrap} onPress={() => void share()} pressedOpacity={0.9}>
              <LinearGradient
                colors={[LUX.goldBright, LUX.goldBright]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primary}
              >
                <InvoraIon name="share-outline" size={17} color={colors.buttonText} />
                <Text style={styles.primaryTxt}>Partager l’invitation</Text>
              </LinearGradient>
            </PressableClean>
            <View style={styles.row}>
              {link ? (
                <PressableClean style={styles.secondary} onPress={() => void copy(link, 'Lien')} pressedOpacity={0.85}>
                  <InvoraIon name="link-outline" size={15} color={LUX.gold} />
                  <Text style={styles.secondaryTxt}>Copier le lien</Text>
                </PressableClean>
              ) : null}
              <PressableClean style={styles.secondary} onPress={() => void copy(code, 'Code')} pressedOpacity={0.85}>
                <InvoraIon name="copy-outline" size={15} color={LUX.gold} />
                <Text style={styles.secondaryTxt}>Copier le code</Text>
              </PressableClean>
            </View>
          </View>

          <View style={styles.spots}>
            <Text style={styles.kicker}>OÙ LE PROPOSER</Text>
            {SPOTS.map((spot) => (
              <View key={spot.title} style={styles.spot}>
                <View style={styles.spotIcon}>
                  <InvoraIon name={spot.icon} size={16} color={LUX.gold} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.spotTitle}>{spot.title}</Text>
                  <Text style={styles.spotHint}>{spot.hint}</Text>
                </View>
              </View>
            ))}
          </View>

          <PressableClean
            style={styles.linkRow}
            onPress={() => router.push('/(tabs)/compte/parrainage' as never)}
            pressedOpacity={0.85}
          >
            <Text style={styles.linkTxt}>Suivi et commissions (grille du parrainage)</Text>
            <InvoraIon name="chevron-forward" size={15} color={LUX.gold} />
          </PressableClean>
        </>
      ) : (
        <View style={styles.emptyCard}>
          <InvoraIon
            name={pending ? 'hourglass-outline' : failed ? 'alert-circle-outline' : 'sparkles-outline'}
            size={24}
            color={LUX.gold}
          />
          <Text style={styles.emptyTitle}>
            {pending
              ? 'Votre code partenaire est en vérification'
              : failed
                ? 'Impossible de charger votre code'
                : 'Activez le mode partenaire'}
          </Text>
          <Text style={styles.emptyTxt}>
            {pending
              ? 'INVORA valide votre activité avant d’émettre votre code. Il apparaîtra ici, avec votre QR à afficher.'
              : failed
                ? 'Vérifiez votre connexion puis tirez vers le bas pour réessayer.'
                : 'Le mode partenaire utilise votre code Parrainage officiel INVORA. Faites la demande une fois : vous recevrez votre QR et votre lien.'}
          </Text>
          {!pending && !failed ? (
            <PressableClean
              style={styles.primaryWrap}
              onPress={() => router.push('/(tabs)/compte/parrainage' as never)}
              pressedOpacity={0.9}
            >
              <LinearGradient
                colors={[LUX.goldBright, LUX.goldBright]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primary}
              >
                <Text style={styles.primaryTxt}>Demander mon code partenaire</Text>
                <InvoraIon name="arrow-forward" size={16} color={colors.buttonText} />
              </LinearGradient>
            </PressableClean>
          ) : null}
        </View>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: { paddingHorizontal: 18, paddingTop: 6, paddingBottom: 40, gap: 18 },
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: 10 },
  head: { gap: 6 },
  kicker: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1.6, color: LUX.gold },
  title: { fontFamily: fonts.displaySemiBold, fontSize: 25, lineHeight: 30, letterSpacing: -0.4, color: LUX.ivory },
  sub: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: LUX.muted },

  qrCard: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 22,
    paddingHorizontal: 16,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  codeLabel: { marginTop: 6, fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.6, color: LUX.muted },
  code: { fontFamily: fonts.monoSemiBold, fontSize: 19, letterSpacing: 1.5, color: LUX.gold },
  qrMissing: { fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: LUX.muted, textAlign: 'center' },

  actions: { gap: 10 },
  primaryWrap: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch' },
  primary: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  primaryTxt: { fontFamily: fonts.sansBold, fontSize: 15, color: colors.buttonText },
  secondary: {
    flex: 1,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  secondaryTxt: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: LUX.ivory },

  spots: { gap: 10 },
  spot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: LUX.border,
  },
  spotIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSubtle,
  },
  spotTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: LUX.ivory },
  spotHint: { fontFamily: fonts.sans, fontSize: 12, color: LUX.muted, marginTop: 1 },
  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 6 },
  linkTxt: { fontFamily: fonts.sansSemiBold, fontSize: 12.5, color: LUX.gold },

  emptyCard: {
    alignItems: 'center',
    gap: 10,
    padding: 20,
    borderRadius: 20,
    backgroundColor: LUX.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: { fontFamily: fonts.displaySemiBold, fontSize: 18, color: LUX.ivory, textAlign: 'center' },
  emptyTxt: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 19, color: LUX.muted, textAlign: 'center' },
}));
