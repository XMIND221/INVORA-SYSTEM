import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { BackHandler, Image, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { LoadingState } from '@/components/states/LoadingState';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import {
  VenueSocialConstellationCard,
  type VenueSocialCardHandle,
} from '@/components/professional/VenueSocialConstellationCard';
import { VenueSocialExportDeck } from '@/components/professional/VenueSocialExportDeck';
import { VenueSocialNetworkMark } from '@/components/professional/VenueSocialNetworkMark';
import { VenueSocialNetworkSheet } from '@/components/professional/VenueSocialNetworkSheet';
import { SocialPalettePicker } from '@/components/glass/SocialPalettePicker';
import type { SocialPaletteId } from '@/lib/glass/social-palette';
import { useOrganizerDashboard } from '@/hooks/useOrganizerDashboard';
import { feedback } from '@/lib/feedback';
import { hapticSelection } from '@/lib/haptics';
import { pickCoverImageFromDevice } from '@/lib/pick-cover-image';
import { resolveEventCoverUri } from '@/lib/resolve-event-cover';
import { motherCardImageSource } from '@/lib/mother-cards/resolve-asset-uri';
import { venueSocialDefaultCovers } from '@/lib/venue-social-default-covers';
import {
  venueSocialLookAt,
  venueSocialVariantCount,
} from '@/lib/venue-social-copy-variants';
import {
  buildVenueSocialLive,
  isVenueSocialCaptionSafe,
  isVenueSocialMultiPlan,
  venueSocialCaption,
  venueSocialNetworkById,
  venueSocialPages,
  venueSocialStudioLabel,
  uniqueVenueSocialExportPages,
  type VenueSocialNetworkId,
  type VenueSocialPage,
} from '@/lib/venue-social-constellations';
import { shareVenueSocialCards } from '@/lib/venue-social-share';
import { colors, fonts, radius, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type StudioPhase = 'compose' | 'export';

export type VenueSocialAtelierHandle = {
  handleBack: () => boolean;
};

const COMPOSE_NETWORK_ID: VenueSocialNetworkId = 'instagram-post';

/** Studio auto — données établissement, variantes de texte, couverture seule action manuelle. */
export const VenueSocialAtelierWorkspace = forwardRef<VenueSocialAtelierHandle>(
  function VenueSocialAtelierWorkspace(_props, ref) {
  useTheme();
  const dash = useOrganizerDashboard();
  const cardRef = useRef<VenueSocialCardHandle>(null);
  const [phase, setPhase] = useState<StudioPhase>('compose');
  const [networkSheet, setNetworkSheet] = useState(false);
  const [deckEpoch, setDeckEpoch] = useState(0);
  const [networkId, setNetworkId] = useState<VenueSocialNetworkId>(COMPOSE_NETWORK_ID);
  const [pageIndex, setPageIndex] = useState(0);
  const [uploadUri, setUploadUri] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);
  const [paletteId, setPaletteId] = useState<SocialPaletteId>('auto');
  const [posted, setPosted] = useState<number[]>([]);
  const [exportPage, setExportPage] = useState<VenueSocialPage | null>(null);
  const venueSeed = useRef<string | null>(null);

  const venue = dash.venue;
  const application = dash.application;
  const offer = dash.offers.find((o) => o.isActive) ?? dash.offers[0];
  const activeOffers = useMemo(
    () => dash.offers.filter((o) => o.isActive),
    [dash.offers],
  );
  const studioCovers = useMemo(() => venueSocialDefaultCovers(), []);
  const defaultCovers = useMemo(() => studioCovers.map((row) => row.uri), [studioCovers]);
  const cardCover = uploadUri ?? defaultCovers[0] ?? null;
  const studioGallery = useMemo(
    () => (uploadUri ? [uploadUri] : defaultCovers),
    [uploadUri, defaultCovers],
  );
  const studioModules = useMemo(
    () => (uploadUri ? undefined : studioCovers.map((row) => row.module)),
    [uploadUri, studioCovers],
  );

  const live = useMemo(() => {
    if (!venue?.id) return null;
    return buildVenueSocialLive({
      eventId: venue.id,
      slug: venue.slug,
      discoveryCode: venue.venueDiscoveryCode,
      title: venue.title,
      city: application?.city,
      address: venue.locationAddress,
      coverUri: cardCover,
      galleryUris: studioGallery,
      galleryModules: studioModules,
      offerName: offer?.name ?? null,
      offerPriceFcfa: offer?.priceFcfa ?? null,
      accessOffers: activeOffers.map((o) => ({
        name: o.name,
        priceFcfa: o.priceFcfa,
        isActive: o.isActive,
      })),
      venueLogoUri: application?.logoUrl
        ? resolveEventCoverUri(application.logoUrl)
        : null,
      phone: application?.phone ?? null,
      email: application?.email ?? null,
      website: application?.website ?? null,
    });
  }, [
    venue?.id,
    venue?.slug,
    venue?.venueDiscoveryCode,
    venue?.title,
    venue?.locationAddress,
    application?.city,
    application?.logoUrl,
    application?.phone,
    application?.email,
    application?.website,
    cardCover,
    studioGallery,
    studioModules,
    offer?.name,
    offer?.priceFcfa,
    activeOffers,
  ]);

  useEffect(() => {
    if (!live?.eventId) return;
    if (venueSeed.current === live.eventId) return;
    venueSeed.current = live.eventId;
    setVariantIndex(0);
  }, [live?.eventId]);

  const variantTotal = live ? venueSocialVariantCount(live) : 0;
  const look = useMemo(
    () => (live ? venueSocialLookAt(live, variantIndex) : null),
    [live, variantIndex],
  );
  const copy = look?.copy ?? null;
  const caption = useMemo(
    () => (live && copy ? venueSocialCaption(live, copy) : ''),
    [live, copy],
  );

  const previewId = phase === 'compose' ? COMPOSE_NETWORK_ID : networkId;
  const network = venueSocialNetworkById(previewId);
  const multi = isVenueSocialMultiPlan(network);
  const pages = live ? venueSocialPages(network, live, look?.coverShift ?? 0) : [];
  const safePageIndex = Math.min(pageIndex, Math.max(pages.length - 1, 0));
  const currentPage = pages[safePageIndex] ?? null;
  const restants = pages.filter((_, i) => !posted.includes(i)).length;
  const networkLabel = venueSocialStudioLabel(network.id);
  const variantLabel =
    variantTotal > 1 ? `Variante ${(variantIndex % variantTotal) + 1}/${variantTotal}` : null;

  function openNetworkList() {
    setNetworkSheet(true);
  }

  function pickNetwork(id: VenueSocialNetworkId) {
    setNetworkId(id);
    setPageIndex(0);
    setPosted([]);
    setDeckEpoch((n) => n + 1);
    setNetworkSheet(false);
    setPhase('export');
  }

  function backToCompose() {
    setNetworkId(COMPOSE_NETWORK_ID);
    setNetworkSheet(false);
    setPhase('compose');
  }

  const handleBack = useCallback(() => {
    if (networkSheet) {
      setNetworkSheet(false);
      return true;
    }
    if (phase === 'export') {
      setNetworkId(COMPOSE_NETWORK_ID);
      setNetworkSheet(false);
      setPhase('compose');
      return true;
    }
    return false;
  }, [networkSheet, phase]);

  useImperativeHandle(ref, () => ({ handleBack }), [handleBack]);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => handleBack());
      return () => sub.remove();
    }, [handleBack]),
  );

  function chooseCoverSource() {
    void importCover();
  }

  async function importCover() {
    const uri = await pickCoverImageFromDevice('library');
    if (!uri) return;
    setUploadUri(uri);
    feedback.success('Couverture mise à jour.');
  }

  function cycleVariant() {
    if (!live || variantTotal < 2) return;
    hapticSelection();
    setVariantIndex((prev) => (prev + 1) % variantTotal);
  }

  async function poster() {
    if (!live || !copy || capturing) return;
    const queue = uniqueVenueSocialExportPages(pages);
    if (queue.length === 0) return;
    const text = caption.trim() || venueSocialCaption(live, copy);
    if (!isVenueSocialCaptionSafe(text)) {
      feedback.error('Légende invalide.');
      return;
    }
    setCapturing(true);
    const uris: string[] = [];
    try {
      for (const page of queue) {
        setExportPage(page);
        await new Promise((resolve) => setTimeout(resolve, 280));
        const uri = await cardRef.current?.capture();
        if (!uri) throw new Error('Capture impossible.');
        if (!uris.includes(uri)) uris.push(uri);
      }
      const result = await shareVenueSocialCards({
        imageUris: uris,
        title: copy.nom || live.title,
        caption: text,
        networkId: network.id,
      });
      const n = uris.length;
      setPosted(queue.map((_, i) => i));
      if (result === 'saved') {
        feedback.success(
          n > 1
            ? `${n} cartes enregistrées. Lien copié dans la légende.`
            : 'Carte enregistrée. Lien copié dans la légende.',
        );
      } else if (result === 'shared') {
        feedback.success(
          n > 1
            ? `${n} cartes prêtes. Lien copié dans la légende.`
            : 'Légende avec lien copiée. Enregistrez l’image depuis le partage.',
        );
      } else if (result === 'unavailable') {
        feedback.error('Partage indisponible sur cet appareil.');
      }
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Export impossible.');
    } finally {
      setCapturing(false);
      setExportPage(null);
    }
  }

  if (dash.loading && !live) {
    return <LoadingState message="Chargement de la vitrine…" />;
  }

  if (dash.error && !venue?.id) {
    return (
      <ErrorState
        message={dash.error instanceof Error ? dash.error.message : 'Impossible de charger la vitrine.'}
        onRetry={() => void dash.refetch()}
      />
    );
  }

  if (!venue?.id || !live || !look || !copy) {
    return (
      <EmptyState
        title="Aucun établissement"
        description="Publiez d’abord votre lieu pour composer une carte sociale."
      />
    );
  }

  const ctaHint = !multi
    ? `${networkLabel} · ${network.formatLabel}`
    : restants === 0
      ? `${pages.length} cartes exportées — Invitation puis Offre`
      : `${pages.length} cartes · ${network.formatLabel}`;
  const coverThumb = cardCover ? motherCardImageSource(cardCover) : undefined;
  const capturePage = exportPage ?? currentPage;

  return (
    <View style={styles.root}>
      {capturing && capturePage ? (
        <View style={styles.hiddenCapture} pointerEvents="none" collapsable={false}>
          <VenueSocialConstellationCard
            key={`${network.id}-${capturePage.role}-${capturePage.index}-${variantIndex}`}
            ref={cardRef}
            network={network}
            live={live}
            page={capturePage}
            copy={copy}
            atmosphere={look.atmosphere}
            paletteId={paletteId}
            width={network.width}
            height={network.height}
            capture
          />
        </View>
      ) : null}

      {phase === 'export' ? (
        <View style={styles.exportHead}>
          <PressableClean onPress={backToCompose} accessibilityRole="button" style={styles.headLink}>
            <Text style={styles.headLinkTxt}>Retour</Text>
          </PressableClean>
          <PressableClean onPress={openNetworkList} accessibilityRole="button" style={styles.headLink}>
            <Text style={styles.headLinkTxt}>Changer de réseau</Text>
          </PressableClean>
        </View>
      ) : null}

      {phase === 'export' ? (
        <View style={styles.exportCopy}>
          <View style={styles.exportTitleRow}>
            <VenueSocialNetworkMark id={network.id} size={22} />
            <Text style={styles.exportTitle}>{networkLabel}</Text>
            <Text style={styles.exportFormat}>{network.formatLabel}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.composeHead}>
          <Text style={styles.composeHint}>
            Balayez Invitation · Offre · chaque variante change photo et texte
          </Text>
          <SocialPalettePicker familyId={live.familyId} value={paletteId} onChange={setPaletteId} />
        </View>
      )}

      <View style={styles.deckWrap}>
        <VenueSocialExportDeck
          key={`${phase === 'export' ? `${network.id}-${deckEpoch}` : 'compose'}-${variantIndex}`}
          network={network}
          live={live}
          copy={copy}
          atmosphere={look.atmosphere}
          paletteId={paletteId}
          pages={pages}
          posted={phase === 'export' ? posted : []}
          onIndexChange={setPageIndex}
          compact={phase === 'compose'}
        />
      </View>

      <View style={styles.dock}>
        {phase === 'compose' ? (
          <View style={styles.toolbar}>
            <PressableClean
              onPress={cycleVariant}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="Actualiser la variante"
              style={[styles.toolBtn, variantTotal < 2 && styles.toolBtnDisabled]}
              disabled={variantTotal < 2}
            >
              <InvoraIcon name="refresh" size={16} color={colors.accentText} />
              <Text style={styles.toolLabel} numberOfLines={1}>
                {variantLabel ?? 'Variante'}
              </Text>
            </PressableClean>
            <PressableClean
              onPress={chooseCoverSource}
              pressedOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel="Changer de couverture"
              style={styles.toolBtn}
            >
              {coverThumb ? (
                <Image source={coverThumb} style={styles.coverThumb} />
              ) : (
                <InvoraIcon name="camera" size={16} color={colors.accentText} />
              )}
              <Text style={styles.toolLabel} numberOfLines={1}>
                Couverture
              </Text>
            </PressableClean>
          </View>
        ) : null}
        {phase === 'export' && ctaHint ? <Text style={styles.dockHint}>{ctaHint}</Text> : null}
        <CtaButton
          label={
            capturing
              ? 'Export…'
              : phase === 'compose'
                ? 'Aperçu social'
                : `Exporter · ${uniqueVenueSocialExportPages(pages).length} carte${uniqueVenueSocialExportPages(pages).length > 1 ? 's' : ''}`
          }
          variant="pro"
          size="lg"
          loading={capturing}
          onPress={() => (phase === 'compose' ? openNetworkList() : void poster())}
          icon={
            <InvoraIcon
              name={phase === 'compose' ? 'share' : 'download'}
              size={18}
              color={colors.textOnAccent}
            />
          }
          style={styles.cta}
        />
      </View>

      <VenueSocialNetworkSheet
        visible={networkSheet}
        selectedId={phase === 'export' ? networkId : null}
        onClose={() => setNetworkSheet(false)}
        onPick={pickNetwork}
      />
    </View>
  );
  },
);

const styles = createThemedStyles(() => ({
  root: { flex: 1 },
  deckWrap: { flex: 1, minHeight: 0 },
  hiddenCapture: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0.02,
    left: 0,
    top: 0,
    zIndex: -1,
  },
  exportHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 2,
  },
  headLink: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  headLinkTxt: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.accentText,
  },
  exportCopy: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 2,
  },
  exportTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  exportTitle: {
    flex: 1,
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.2,
    color: colors.textPrimary,
  },
  exportFormat: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
  composeHead: {
    paddingHorizontal: 16,
    paddingBottom: 6,
    gap: 8,
  },
  composeHint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  dock: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 8,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  toolbar: {
    flexDirection: 'row',
    gap: 8,
  },
  toolBtn: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  toolBtnDisabled: {
    opacity: 0.45,
  },
  toolLabel: {
    flexShrink: 1,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.textPrimary,
  },
  coverThumb: {
    width: 22,
    height: 22,
    borderRadius: 6,
    backgroundColor: colors.surfaceElevated,
  },
  dockHint: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.accentText,
  },
  cta: { alignSelf: 'stretch' },
}));
