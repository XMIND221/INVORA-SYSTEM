import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { Image, RefreshControl, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { PressableClean } from '@/components/PressableClean';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { Badge, type BadgeTone } from '@/components/ux/Badge';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { VenueDiscoveryCodeChip } from '@/components/visitor/VenueDiscoveryCodeChip';
import { VenueLogoMedallion } from '@/components/visitor/VenueLogoMedallion';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { feedback } from '@/lib/feedback';
import { publicUrlLabel } from '@/lib/venue-social-constellations';
import { venueDiscoveryHandle, venueDiscoveryKey } from '@/lib/venue-discovery-key';
import { buildVisitorDiscoveryUrl } from '@/lib/visitor-share-messages';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { ESTABLISHMENT_TYPE_LABEL } from '@/types/professional-application';
import { colors, fonts, gradients, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const BASE = '/(tabs)/compte/professionnel/etablissement';

function publishTone(isPublished: boolean): { label: string; tone: BadgeTone } {
  return isPublished
    ? { label: 'Publié', tone: 'success' }
    : { label: 'Brouillon', tone: 'warning' };
}

/** Identité publique de l’établissement — distincte du compte personnel. */
export function VenueEstablishmentProfileWorkspace() {
  useTheme();
  const router = useRouter();
  const dash = useOrganizerDashboard();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (dash.authenticated) void dash.refetch();
    }, [dash.authenticated]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await dash.refetch();
    setRefreshing(false);
  }

  const venue = dash.venue;
  const application = dash.application;
  const isPublished = venue?.status === 'published' || venue?.status === 'live';
  const publish = publishTone(!!isPublished);

  if (!dash.authenticated) {
    return (
      <EmptyState
        icon="person"
        title="Connexion requise"
        description="Connectez-vous pour voir le profil de votre établissement."
      />
    );
  }

  if (dash.loading && !venue) {
    return <LoadingState message="Chargement du profil établissement…" />;
  }

  if (dash.error && !venue) {
    return (
      <ErrorState
        message={dash.error instanceof Error ? dash.error.message : 'Impossible de charger le profil.'}
        onRetry={() => void dash.refetch()}
      />
    );
  }

  if (!venue?.id) {
    return (
      <EmptyState
        icon="business"
        title="Aucun établissement"
        description="Créez votre lieu pour obtenir une identité publique INVORA."
        actionLabel="Créer mon établissement"
        onAction={() => router.push(`${BASE}/creer` as never)}
      />
    );
  }

  const profile = venue;
  const logoUri = application?.logoUrl ? resolveEventCoverUri(application.logoUrl) : null;
  const coverUri = resolveEventCoverUri(profile.coverUrl);
  const typeLabel = application
    ? ESTABLISHMENT_TYPE_LABEL[application.establishmentType]
    : null;
  const city = application?.city?.trim() || null;
  const lieuCode = profile.venueDiscoveryCode?.trim() || null;
  const handle = venueDiscoveryHandle({
    eventId: profile.id,
    slug: profile.slug,
    discoveryCode: lieuCode,
  });
  const discoveryKey = venueDiscoveryKey({
    eventId: profile.id,
    slug: profile.slug,
    discoveryCode: lieuCode,
  });
  const discoveryUrl = buildVisitorDiscoveryUrl(profile.id, {
    slug: profile.slug,
    discoveryCode: lieuCode,
  });
  const linkLabel = publicUrlLabel(discoveryUrl);
  const slugHandle = profile.slug?.trim() || null;
  const showSlug = Boolean(slugHandle && slugHandle !== handle);

  async function copyHandle() {
    await Clipboard.setStringAsync(handle);
    feedback.success(lieuCode ? 'Code LIEU copié.' : 'Identifiant copié.');
  }

  async function copyLink() {
    await Clipboard.setStringAsync(discoveryUrl);
    feedback.success('Lien vitrine copié.');
  }

  async function shareVenue() {
    const lines = [profile.title, handle, discoveryUrl].filter(Boolean);
    await Share.share({ message: lines.join('\n'), title: profile.title });
  }

  function openPreview() {
    router.push({
      pathname: '/(tabs)/explorer/etablissement/[eventId]' as never,
      params: { eventId: discoveryKey, title: profile.title },
    } as never);
  }

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void onRefresh()} />}
    >
      <View style={styles.hero}>
        {coverUri ? (
          <Image
            source={{ uri: coverUri }}
            style={styles.cover}
            resizeMode="cover"
            accessibilityLabel={`Couverture ${profile.title}`}
          />
        ) : (
          <View style={styles.coverFallback} />
        )}
        <LinearGradient
          colors={[...gradients.heroScrim]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <View style={styles.heroContent}>
          <VenueLogoMedallion
            uri={logoUri}
            size={72}
            label={`Logo ${profile.title}`}
          />
          <Text style={styles.kicker}>Profil lieu</Text>
          <Text style={styles.title} numberOfLines={2}>
            {profile.title}
          </Text>
          {typeLabel || city ? (
            <Text style={styles.meta} numberOfLines={1}>
              {[typeLabel, city].filter(Boolean).join(' · ')}
            </Text>
          ) : null}
          <View style={styles.heroMetaRow}>
            <Badge label={publish.label} tone={publish.tone} />
            {lieuCode ? <VenueDiscoveryCodeChip code={lieuCode} variant="vitrine" /> : null}
          </View>
        </View>
      </View>

      <SurfaceCard style={styles.card}>
        <SectionEyebrow mono>Identité lieu</SectionEyebrow>
        <Text style={styles.cardHint}>Votre établissement sur INVORA — distinct de votre compte personnel.</Text>

        <PressableClean onPress={() => void copyHandle()} style={styles.copyRow} accessibilityRole="button">
          <Text style={styles.copyLabel}>{lieuCode ? 'Code LIEU' : 'Identifiant'}</Text>
          <Text style={styles.handle} numberOfLines={1}>
            {handle}
          </Text>
          <InvoraIcon name="copy-link" size={16} color={colors.gold} />
        </PressableClean>

        {showSlug ? (
          <View style={styles.copyRowStatic}>
            <Text style={styles.copyLabel}>Handle</Text>
            <Text style={styles.slug} numberOfLines={1}>
              {slugHandle}
            </Text>
          </View>
        ) : null}

        <PressableClean onPress={() => void copyLink()} style={styles.copyRow} accessibilityRole="button">
          <Text style={styles.copyLabel}>Lien vitrine</Text>
          <Text style={styles.link} numberOfLines={2}>
            {linkLabel}
          </Text>
          <InvoraIcon name="copy-link" size={16} color={colors.gold} />
        </PressableClean>

        <View style={styles.qrWrap}>
          <InvoraSealQr value={discoveryUrl} size={156} variant="pass" label={false} />
        </View>
        <Text style={styles.qrHint}>QR vitrine · scan pour ouvrir la fiche publique</Text>

        <CtaButton label="Partager la vitrine" variant="pro" onPress={() => void shareVenue()} />
      </SurfaceCard>

      <View style={styles.actions}>
        <ActionRow
          icon="pencil"
          title="Modifier la vitrine"
          subtitle="Photos, horaires, description"
          onPress={() => router.push(`${BASE}/modifier` as never)}
        />
        <ActionRow
          icon="eye"
          title="Aperçu visiteur"
          subtitle="Voir comme le public"
          onPress={openPreview}
        />
        <ActionRow
          icon="share"
          title="Cartes sociales"
          subtitle="Invitation · offre à poster"
          onPress={() => router.push(`${BASE}/partager` as never)}
        />
        <ActionRow
          icon="person"
          title="Mon compte personnel"
          subtitle="Identité, réglages, wallet"
          onPress={() => router.push('/(tabs)/compte' as never)}
        />
      </View>
    </ScrollView>
  );
}

function ActionRow({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: Parameters<typeof InvoraIcon>[0]['name'];
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <PressableClean style={styles.actionRow} onPress={onPress} pressedOpacity={0.92} accessibilityRole="button">
      <View style={styles.actionIcon}>
        <InvoraIcon name={icon} size={18} color={colors.accent2Text} />
      </View>
      <View style={styles.actionCopy}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSub} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <InvoraIcon name="chevron-forward" size={14} color={colors.textMuted} />
    </PressableClean>
  );
}

const styles = createThemedStyles(() => ({
  scroll: { flex: 1 },
  body: {
    paddingBottom: 128,
    gap: spacing.md,
  },
  hero: {
    height: 280,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  cover: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  coverFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surfaceElevated,
  },
  heroContent: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.gold,
    marginTop: spacing.sm,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.3,
    color: colors.warmForeground,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: 'rgba(255,248,238,0.82)',
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  card: {
    marginHorizontal: spacing.md,
    gap: spacing.sm,
    borderColor: 'rgba(212,175,55,0.22)',
  },
  cardHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  copyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  copyRowStatic: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  copyLabel: {
    width: 78,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  handle: {
    flex: 1,
    fontFamily: fonts.monoMedium,
    fontSize: 15,
    color: colors.gold,
  },
  slug: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 13,
    color: colors.textSecondary,
  },
  link: {
    flex: 1,
    fontFamily: fonts.mono,
    fontSize: 12,
    lineHeight: 16,
    color: colors.textPrimary,
  },
  qrWrap: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  qrHint: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textMuted,
    marginBottom: spacing.sm,
  },
  actions: {
    marginHorizontal: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  actionCopy: { flex: 1, minWidth: 0 },
  actionTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  actionSub: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
}));
