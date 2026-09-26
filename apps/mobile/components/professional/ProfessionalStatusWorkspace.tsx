import { useCallback, useState } from 'react';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EmptyState } from '@/components/states/EmptyState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge, type BadgeTone } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { professionalApplicationService } from '@/services/professional-application.service';
import { getMyVenue } from '@/services/professional-venue.service';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import type { ProfessionalApplication } from '@/types/professional-application';
import type { OrganizerEventListItem } from '@/services/events.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const STATUS_META: Record<
  ProfessionalApplication['status'],
  { label: string; tone: BadgeTone; hint: string }
> = {
  pending: {
    label: 'En vérification',
    tone: 'warning',
    hint: 'L’équipe INVORA examine votre dossier. Aucune action de votre côté pour l’instant.',
  },
  approved: {
    label: 'Validé',
    tone: 'pro',
    hint: '',
  },
  rejected: {
    label: 'À corriger',
    tone: 'error',
    hint: 'Modifiez votre demande puis renvoyez-la.',
  },
  suspended: {
    label: 'Suspendu',
    tone: 'error',
    hint: 'Contactez le support INVORA pour la suite.',
  },
};

/**
 * Porte d’entrée pro — statut clair + une seule action.
 */
export function ProfessionalStatusWorkspace() {
  useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const [app, setApp] = useState<ProfessionalApplication | null | undefined>(undefined);
  const [venue, setVenue] = useState<OrganizerEventListItem | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const result = await professionalApplicationService.myApplication();
      setApp(result);

      if (result?.status === 'approved' && result.venueEventId && user?.id) {
        const v = await getMyVenue(user.id, result.venueEventId);
        setVenue(v);
      } else {
        setVenue(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Impossible de charger votre dossier professionnel.');
    }
  }, [user?.id]);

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

  if (app === undefined && !error) {
    return <LoadingState message="Chargement de votre dossier professionnel…" />;
  }

  if (error) {
    return (
      <EmptyState
        icon="alert-circle"
        title="Impossible de charger votre dossier"
        description={error}
        actionLabel="Réessayer"
        onAction={() => void load()}
      />
    );
  }

  const approvedHint =
    app?.status === 'approved'
      ? app.venueEventId
        ? venue?.status === 'published'
          ? 'Publié — visible des visiteurs. Pilotez offres, ventes et scanner.'
          : 'Brouillon — complétez puis publiez pour apparaître dans Explorer.'
        : 'Dossier approuvé — créez votre établissement pour continuer.'
      : null;

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.head}>
        <SectionEyebrow mono>Espace établissement</SectionEyebrow>
        <Text style={styles.title}>Votre lieu sur INVORA</Text>
        <Text style={styles.sub}>
          {app
            ? 'Statut du dossier · profil · publications · scans · ventes.'
            : 'Publiez votre établissement, proposez billets ou pass, et contrôlez les entrées.'}
        </Text>
      </View>

      {app === null ? (
        <SurfaceCard elevated hairline style={styles.card}>
          <Text style={styles.cardTitle}>Publier un établissement</Text>
          <Text style={styles.cardHint}>
            Musée, site culturel, parc, galerie… Une demande, puis le pilotage de votre lieu.
          </Text>
          <CtaButton
            label="Faire une demande"
            variant="pro"
            onPress={() => router.push('/(tabs)/compte/professionnel/demande' as never)}
            style={styles.cta}
          />
        </SurfaceCard>
      ) : null}

      {app ? (
        <SurfaceCard elevated hairline style={styles.card}>
          <Badge label={STATUS_META[app.status].label} tone={STATUS_META[app.status].tone} />
          <Text style={styles.cardTitle}>
            {app.establishmentPublicName || app.establishmentName}
          </Text>
          <Text style={styles.meta}>
            {ESTABLISHMENT_TYPE_LABEL[app.establishmentType]} · {app.city}
          </Text>
          <Text style={styles.cardHint}>
            {approvedHint || STATUS_META[app.status].hint}
          </Text>

          {app.status === 'approved' ? (
            <CtaButton
              label={app.venueEventId ? 'Gérer mon établissement' : 'Créer mon établissement'}
              variant="pro"
              onPress={() =>
                router.push(
                  (app.venueEventId
                    ? '/(tabs)/compte/professionnel/etablissement'
                    : '/(tabs)/compte/professionnel/etablissement/creer') as never,
                )
              }
              style={styles.cta}
            />
          ) : null}

          {app.status === 'rejected' ? (
            <>
              {app.rejectionReason ? (
                <View style={styles.reasonBox}>
                  <Text style={styles.reasonLabel}>Motif</Text>
                  <Text style={styles.reasonText}>{app.rejectionReason}</Text>
                </View>
              ) : null}
              <CtaButton
                label="Modifier et renvoyer"
                variant="pro"
                onPress={() => router.push('/(tabs)/compte/professionnel/demande' as never)}
                style={styles.cta}
              />
            </>
          ) : null}
        </SurfaceCard>
      ) : null}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: 64,
    gap: spacing.md,
  },
  head: { gap: spacing.xs },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  sub: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  card: { gap: spacing.sm },
  cardTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 20,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.textPrimary,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
  cardHint: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  cta: { marginTop: spacing.xs },
  reasonBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    gap: 4,
  },
  reasonLabel: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  reasonText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textPrimary,
  },
}));
