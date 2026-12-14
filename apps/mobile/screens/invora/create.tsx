import { useRouter, Redirect } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { ACCESS_PANES, CreateAccessWorkspace, type AccessPaneId } from '@/components/create/CreateAccessWorkspace';
import { CreateAccessPreviewWorkspace } from '@/components/create/CreateAccessPreviewWorkspace';
import { CreateGlassInvitationPreview } from '@/components/create/CreateGlassInvitationPreview';
import { AfficheStepWorkspace } from '@/components/create/AfficheStepWorkspace';
import { inviterOrder, inviterOrderFromRoles } from '@/lib/inviter-order';
import { AfficheConfirmSheet } from '@/components/create/AfficheConfirmSheet';
import { isPosterStyleId } from '@/components/glass/AfficheTemplates';
import { CreateEssentielWorkspace } from '@/components/create/CreateEssentielWorkspace';
import { CtaButton } from '@/components/ux/CtaButton';
import { CreateStudioShell } from '@/components/invora/CreateStudioShell';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { IconWell } from '@/components/invora/Primitives';
import { InvoraFieldLabel } from '@/components/ux/InvoraFieldLabel';
import { SurfaceCard } from '@/components/ux/SurfaceCard';
import { useAuth } from '@/contexts/AuthContext';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import {
  syncTitleFromCategoryIdentity,
} from '@/lib/create-category-identity';
import { isEssentielComplete } from '@/lib/create-essentiel-smart';
import {
  buildAccessItemsFromDraft,
  hasConfiguredGuestAccess,
  rolesFromAccessItems,
  teamRolesFromDraft,
  type CreateAccessItem,
} from '@/lib/create-access-flow';
import { subcategoryImageForSlug } from '@/lib/event-subcategory-families';
import { invoraCardDraftIdentity } from '@/lib/invora-card/default-variant';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { createMotherCard } from '@/services/mother-card.service';
import { defaultCreateUniverse, INVORA_V1 } from '@/lib/invora-v1';
import { pickCoverImageFromDevice } from '@/lib/pick-cover-image';
import { createFlowStepNumber } from '@/lib/create-flow-steps';
import {
  formatCredits,
  formatFcfa,
} from '@/lib/invora-credits';
import { glassTypePhotoUri, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import { createVariantCoverUriForLabel } from '@/lib/create-variant-covers';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type AccessItem = CreateAccessItem;

function draftCoverUrl(draft: ExperienceCreateDraft): string {
  const custom = draft.coverUri?.trim();
  if (custom) return custom;
  // La couverture du type choisi (étape 1) est le fond par défaut de l'affiche.
  const glassUri =
    createVariantCoverUriForLabel(draft.categoryLabel) ||
    glassTypePhotoUri(resolveGlassTypeId(draft.categorySlug, draft.categoryLabel));
  if (draft.photoSkipped && glassUri) return glassUri;
  return (
    draft.coverUrl?.trim() ||
    glassUri ||
    (draft.categorySlug && draft.universe
      ? subcategoryImageForSlug(draft.categorySlug, draft.universe, draft.categoryLabel) ?? ''
      : '')
  );
}

function ensurePublishDefaults(draft: ExperienceCreateDraft): ExperienceCreateDraft {
  const slug = draft.categorySlug;
  if (!slug) throw new Error('Catégorie requise');
  const universe = draft.universe ?? 'inviter';
  return {
    ...draft,
    universe,
    categorySlug: slug,
    categoryLabel: draft.categoryLabel || slug,
    ...invoraCardDraftIdentity(),
  };
}

export function CreateIntentScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const { session, loading: authLoading } = useAuth();
  const [sel, setSel] = useState<'inviter' | 'vendre' | null>(draft.universe ?? null);

  useEffect(() => {
    if (INVORA_V1.inviterOnly) {
      updateDraft({ universe: defaultCreateUniverse() });
      router.replace('/(tabs)/evenements/create/category');
    }
  }, [router, updateDraft]);

  useEffect(() => {
    if (draft.universe) setSel(draft.universe);
  }, [draft.universe]);

  if (INVORA_V1.inviterOnly) {
    return null;
  }

  if (!authLoading && !session) {
    void savePostAuthParams({ intent: 'create' });
    return <Redirect href="/auth/enter" />;
  }

  return (
    <CreateStudioShell
      step={1}
      close="/(tabs)/evenements"
      footer={
        <CtaButton
          label="Continuer"
          variant="primary"
          disabled={!sel}
          onPress={() => {
            if (!sel) return;
            updateDraft({ universe: sel });
            router.push('/(tabs)/evenements/create/category');
          }}
        />
      }
    >
      <Text style={styles.title}>Quel univers ?</Text>
      <Text style={styles.sub}>
        Vous connaissez vos invités, ou vous ouvrez au public.
      </Text>
      <View style={styles.universeList}>
        <Pressable
          onPress={() => setSel('inviter')}
          style={[styles.universeCard, sel === 'inviter' && styles.universeSelectedInviter]}
        >
          <LinearGradient colors={[...gradients.inviter]} style={StyleSheet.absoluteFill} />
          <IconWell icon="crown" universe="inviter" size="lg" />
          <Text style={styles.universeTitle}>Inviter</Text>
          <Text style={styles.universeDesc}>Distribution privée à vos invités.</Text>
        </Pressable>
      </View>
    </CreateStudioShell>
  );
}

export function CreatePhotoScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const universe = draft.universe ?? 'inviter';
  const [picking, setPicking] = useState(false);
  const [panningPhoto, setPanningPhoto] = useState(false);
  const [confirmAffiche, setConfirmAffiche] = useState(false);
  const going = useRef(false);

  const categoryVisual = useMemo(
    () =>
      draft.categorySlug && draft.universe
        ? subcategoryImageForSlug(draft.categorySlug, draft.universe, draft.categoryLabel)
        : undefined,
    [draft.categoryLabel, draft.categorySlug, draft.universe],
  );

  const packCoverUri = useMemo(
    () =>
      createVariantCoverUriForLabel(draft.categoryLabel) ||
      glassTypePhotoUri(resolveGlassTypeId(draft.categorySlug, draft.categoryLabel)) ||
      '',
    [draft.categorySlug, draft.categoryLabel],
  );

  useEffect(() => {
    const visual = packCoverUri || categoryVisual;
    if (!visual) return;
    const hasCustom = Boolean(draft.coverUri?.trim());
    const hasPack = Boolean(draft.coverUrl?.trim()) && draft.photoSkipped;
    if (hasCustom || hasPack) return;
    updateDraft({
      coverUrl: visual,
      coverUri: null,
      photoSkipped: true,
    });
  }, [categoryVisual, packCoverUri, draft.coverUri, draft.coverUrl, draft.photoSkipped, updateDraft]);

  const customCover = draft.coverUri?.trim() || '';
  const usingPackVisual = Boolean(draft.photoSkipped && !customCover);
  const cardCoverUri =
    customCover ||
    (usingPackVisual ? packCoverUri || categoryVisual || draft.coverUrl?.trim() || '' : '') ||
    draft.coverUrl?.trim() ||
    packCoverUri ||
    categoryVisual ||
    '';

  const previewDraft = useMemo(
    () => ({
      ...draft,
      coverUri: cardCoverUri || null,
      coverUrl: cardCoverUri || null,
    }),
    [draft, cardCoverUri],
  );

  if (!universe || !draft.categorySlug) {
    return <Redirect href="/(tabs)/evenements/create/category" />;
  }

  async function onPick(source: 'library' | 'camera') {
    if (picking) return;
    setPicking(true);
    try {
      const uri = await pickCoverImageFromDevice(source);
      if (!uri) return;
      updateDraft({ coverUri: uri, coverUrl: uri, coverOffsetX: 0, coverOffsetY: 0, photoSkipped: false });
    } finally {
      setPicking(false);
    }
  }

  function onRestorePackVisual() {
    const visual = packCoverUri || categoryVisual;
    if (!visual) return;
    updateDraft({
      coverUri: null,
      coverUrl: visual,
      coverOffsetX: 0,
      coverOffsetY: 0,
      photoSkipped: true,
    });
  }

  const hasPhoto = Boolean(cardCoverUri);

  const goNext = () => {
    if (going.current) return;
    going.current = true;
    setTimeout(() => {
      going.current = false;
    }, 700);
    router.push('/(tabs)/evenements/create/participants');
  };

  return (
    <CreateStudioShell
      step={createFlowStepNumber('photo')}
      back="/(tabs)/evenements/create/essentiel"
      scroll={!panningPhoto}
      footer={
        <View style={styles.photoFooter}>
          <CtaButton
            label="Continuer"
            variant="primary"
            disabled={!hasPhoto || picking}
            onPress={() => {
              if (going.current) return;
              // Ni photo importée ni affiche choisie : on rappelle ce qui sera gardé.
              if (!customCover || !isPosterStyleId(draft.posterStyle)) {
                setConfirmAffiche(true);
                return;
              }
              goNext();
            }}
          />
        </View>
      }
    >
      <Text style={styles.title}>Votre affiche</Text>
      <Text style={styles.sub}>Glissez pour voir les 10 affiches, puis choisissez la vôtre.</Text>

      <View style={{ marginTop: spacing.lg }}>
        <AfficheStepWorkspace
          draft={draft}
          previewDraft={previewDraft}
          coverUri={cardCoverUri}
          value={isPosterStyleId(draft.posterStyle) ? draft.posterStyle : 'signature'}
          onChange={(id) => updateDraft({ posterStyle: id })}
          customCover={Boolean(customCover)}
          canRestorePack={Boolean((packCoverUri || categoryVisual) && !usingPackVisual)}
          picking={picking}
          onPick={(src) => void onPick(src)}
          onRestorePack={onRestorePackVisual}
          onPanPhoto={(offsetX, offsetY) => updateDraft({ coverOffsetX: offsetX, coverOffsetY: offsetY })}
          onPanActiveChange={setPanningPhoto}
        />
      </View>
      <AfficheConfirmSheet
        visible={confirmAffiche}
        draft={previewDraft}
        coverUri={cardCoverUri}
        style={isPosterStyleId(draft.posterStyle) ? draft.posterStyle : 'signature'}
        keepsSamplePhoto={!customCover}
        keepsDefaultStyle={!isPosterStyleId(draft.posterStyle)}
        onCancel={() => setConfirmAffiche(false)}
        onConfirm={() => {
          setConfirmAffiche(false);
          goNext();
        }}
      />
    </CreateStudioShell>
  );
}

/** Étape « Gestion » retirée (déc. 2026) : l'événement est géré en solo, on passe directement à « Événement ». */
export function CreateGestionScreen() {
  const { draft, updateDraft } = useExperienceCreate();
  useEffect(() => {
    if (draft.managementMode !== 'solo') updateDraft({ managementMode: 'solo' });
  }, [draft.managementMode, updateDraft]);
  return <Redirect href="/(tabs)/evenements/create/essentiel" />;
}

export function CreateEssentielScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const going = useRef(false);

  if (!draft.categorySlug) {
    return <Redirect href="/(tabs)/evenements/create/category" />;
  }

  const canContinue = isEssentielComplete({
    title: draft.title ?? '',
    date: draft.date ?? '',
    categorySlug: draft.categorySlug,
  });

  return (
    <CreateStudioShell
      step={createFlowStepNumber('essentiel')}
      back="/(tabs)/evenements/create/category"
      keyboard
      footer={
        <CtaButton
          label="Continuer"
          variant="primary"
          disabled={!canContinue}
          onPress={() => {
            if (going.current) return;
            going.current = true;
            setTimeout(() => {
              going.current = false;
            }, 700);
            const patch = {
              title: draft.title?.trim() ?? '',
              date: draft.date?.trim() ?? '',
              time: draft.time?.trim() ?? '',
              location: draft.location?.trim() ?? '',
              locationAddress: draft.location?.trim() ?? '',
              celebrantName1: draft.celebrantName1?.trim() ?? '',
              celebrantName2: draft.celebrantName2?.trim() ?? '',
              organizer: draft.organizer?.trim() ?? '',
            };
            updateDraft({
              ...patch,
              ...syncTitleFromCategoryIdentity({ ...draft, ...patch }),
            });
            router.push('/(tabs)/evenements/create/photo');
          }}
        />
      }
    >
      <CreateEssentielWorkspace draft={draft} onChange={updateDraft} />
    </CreateStudioShell>
  );
}

export function CreateParticipantsScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft, commitDraft } = useExperienceCreate();
  const advancing = useRef(false);
  const [openingPreview, setOpeningPreview] = useState(false);
  const universe = draft.universe ?? 'inviter';
  const categorySlug = (draft.categorySlug ?? '') as CreativeCategorySlug;
  const [items, setItems] = useState<AccessItem[]>(() => buildAccessItemsFromDraft(draft));
  const [teamRoles, setTeamRoles] = useState(() => teamRolesFromDraft(draft));
  // Parcours en 3 temps : accès invités → badges équipe → agent scanner.
  const [pane, setPane] = useState<AccessPaneId>('types');
  const paneIndex = ACCESS_PANES.findIndex((p) => p.id === pane);
  const nextPane = ACCESS_PANES[paneIndex + 1];
  const canContinue = hasConfiguredGuestAccess(items);
  const totalPlaces = items
    .filter((i) => i.enabled && i.quota > 0)
    .reduce((s, i) => s + i.quota, 0);
  const accessEstimateFcfa =
    universe === 'inviter' ? inviterOrder({ guestPlaces: totalPlaces, teamRoles }).totalFcfa : 0;

  if (!categorySlug) {
    return <Redirect href="/(tabs)/evenements/create/category" />;
  }

  async function onContinue() {
    if (advancing.current || !canContinue) return;
    advancing.current = true;
    setOpeningPreview(true);
    const roles = rolesFromAccessItems(items, universe, categorySlug, teamRoles);
    const total = roles.filter((r) => r.enabled).reduce((s, r) => s + r.quantity, 0);
    await commitDraft({
      participantRoles: roles,
      accessCount: String(total),
    });
    router.replace('/(tabs)/evenements/create/publish');
  }

  function persistRoles(nextItems: AccessItem[], nextTeam = teamRoles) {
    updateDraft({
      participantRoles: rolesFromAccessItems(nextItems, universe, categorySlug, nextTeam),
      accessCount: String(
        nextItems.filter((i) => i.enabled && i.quota > 0).reduce((s, i) => s + i.quota, 0),
      ),
    });
  }

  function onChangeItems(next: AccessItem[]) {
    setItems(next);
    persistRoles(next, teamRoles);
  }

  function onChangeTeam(next: typeof teamRoles) {
    setTeamRoles(next);
    persistRoles(items, next);
  }

  return (
    <CreateStudioShell
      step={createFlowStepNumber('participants')}
      back={paneIndex === 0 ? '/(tabs)/evenements/create/photo' : undefined}
      onBack={paneIndex > 0 ? () => setPane(ACCESS_PANES[paneIndex - 1]!.id) : undefined}
      keyboard
      footer={
        <CtaButton
          label={
            !canContinue
              ? 'Activez au moins un accès'
              : nextPane
                ? `Continuer · ${nextPane.label}`
                : universe === 'inviter'
                ? `Voir l’aperçu · ${formatFcfa(accessEstimateFcfa)}`
                : `Voir l’aperçu · ${totalPlaces} place${totalPlaces > 1 ? 's' : ''}`
          }
          variant="primary"
          disabled={!canContinue || openingPreview}
          loading={openingPreview}
          onPress={() => {
            if (nextPane) {
              setPane(nextPane.id);
              return;
            }
            void onContinue();
          }}
        />
      }
    >
      <CreateAccessWorkspace
        key={pane}
        pane={pane}
        universe={universe}
        items={items}
        draft={draft}
        onChangeItems={onChangeItems}
        categorySlug={categorySlug}
        teamRoles={teamRoles}
        onChangeTeam={onChangeTeam}
      />
    </CreateStudioShell>
  );
}

export function CreatePublishScreen() {
  useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, session, loading: authLoading } = useAuth();
  const { draft, getDraft, resetDraft } = useExperienceCreate();
  const [publishing, setPublishing] = useState(false);
  const [hasOpenedCard, setHasOpenedCard] = useState(false);
  const publishingLock = useRef(false);
  const liveDraft = getDraft().participantRoles?.length ? getDraft() : draft;
  const universe = liveDraft.universe ?? 'inviter';
  const enabledGuestTypes = liveDraft.participantRoles.filter(
    (r) => r.group === 'guest' && r.enabled && r.quantity > 0,
  );
  const enabledTeamTypes = liveDraft.participantRoles.filter(
    (r) => r.group === 'team' && r.enabled && r.quantity > 0,
  );
  const totalAccess = enabledGuestTypes.reduce((s, r) => s + r.quantity, 0);
  const totalTeam = enabledTeamTypes.reduce((s, r) => s + r.quantity, 0);
  const hasAccess = enabledGuestTypes.length > 0;
  // Les invités ne comptent qu’une fois : les badges ne prennent que l’équipe.
  const publishEstimateFcfa =
    universe === 'inviter' ? inviterOrderFromRoles(liveDraft.participantRoles).totalFcfa : 0;

  const categoryVisual = useMemo(
    () =>
      liveDraft.categorySlug && liveDraft.universe
        ? subcategoryImageForSlug(liveDraft.categorySlug, liveDraft.universe, liveDraft.categoryLabel)
        : undefined,
    [liveDraft.categoryLabel, liveDraft.categorySlug, liveDraft.universe],
  );
  const packMeta = useMemo(
    () => (liveDraft.categoryLabel ? officialMotherCardByLabel(liveDraft.categoryLabel) : undefined),
    [liveDraft.categoryLabel],
  );
  const packCoverUri = useMemo(
    () =>
      glassTypePhotoUri(resolveGlassTypeId(liveDraft.categorySlug, liveDraft.categoryLabel)) || '',
    [liveDraft.categorySlug, liveDraft.categoryLabel],
  );
  const publishCover = liveDraft.photoSkipped
    ? liveDraft.coverUri?.trim() ||
      packCoverUri ||
      liveDraft.coverUrl?.trim() ||
      categoryVisual ||
      ''
    : liveDraft.coverUri?.trim() || liveDraft.coverUrl?.trim() || packCoverUri || categoryVisual || '';

  async function onPublish() {
    if (publishingLock.current || publishing || authLoading || !hasAccess) return;
    publishingLock.current = true;
    if (!user?.id || !session) {
      publishingLock.current = false;
      await savePostAuthParams({ intent: 'create' });
      Alert.alert(
        'Session',
        'Connectez-vous (WhatsApp ou email) pour publier vos invitations.',
        [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/auth/enter') },
        ],
      );
      return;
    }
    setPublishing(true);
    try {
      const ready = ensurePublishDefaults({
        ...liveDraft,
        coverUri: publishCover || liveDraft.coverUri,
        coverUrl: publishCover || liveDraft.coverUrl,
        photoSkipped: liveDraft.photoSkipped && !liveDraft.coverUri?.trim(),
        packThemeColor: liveDraft.packThemeColor || packMeta?.palette[0]?.value || null,
        packThemeName:
          liveDraft.packThemeName ||
          packMeta?.palette.find(
            (p) =>
              p.value.toLowerCase() ===
              (liveDraft.packThemeColor || packMeta?.palette[0]?.value || '').toLowerCase(),
          )?.name ||
          null,
      });
      const { eventId } = await createMotherCard(ready, user.id);
      await queryClient.invalidateQueries({ queryKey: ['organizer-events'] });
      await queryClient.invalidateQueries({ queryKey: ['organizer-event'] });
      await queryClient.invalidateQueries({ queryKey: ['invora-credit-wallet'] });
      resetDraft();
      router.replace({
        pathname: '/(tabs)/evenements/create/publish/success',
        params: { eventId, universe },
      } as never);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Impossible de publier.';
      if (/session expir/i.test(msg)) {
        await savePostAuthParams({ intent: 'create' });
        Alert.alert('Session expirée', msg, [
          { text: 'Annuler', style: 'cancel' },
          { text: 'Se connecter', onPress: () => router.push('/auth/enter') },
        ]);
        return;
      }
      Alert.alert('Publication', msg);
    } finally {
      publishingLock.current = false;
      setPublishing(false);
    }
  }

  if (!hasAccess) {
    return <Redirect href="/(tabs)/evenements/create/participants" />;
  }

  return (
    <CreateStudioShell
      step={createFlowStepNumber('publish')}
      back="/(tabs)/evenements/create/participants"
      scroll={false}
      footer={
        <View style={{ gap: 8 }}>
          {!hasOpenedCard ? (
            <Text
              style={{
                textAlign: 'center',
                fontFamily: fonts.sans,
                fontSize: 12,
                color: colors.textSecondary,
              }}
            >
              Ouvrez au moins une carte pour vérifier les infos avant de continuer.
            </Text>
          ) : null}
          <CtaButton
            label="Pilotez mon événement"
            variant="primary"
            universe={universe}
            loading={publishing}
            disabled={publishing || !hasOpenedCard}
            onPress={() => {
              void onPublish();
            }}
          />
        </View>
      }
    >
      <View style={{ flex: 1, minHeight: 0 }}>
        <CreateAccessPreviewWorkspace
          draft={{
            ...liveDraft,
            coverUri: publishCover || liveDraft.coverUri,
            coverUrl: publishCover || liveDraft.coverUrl,
          }}
          enabledGuestTypes={enabledGuestTypes}
          totalAccess={totalAccess}
          enabledTeamTypes={enabledTeamTypes}
          summary={
            universe === 'inviter'
              ? `${formatCredits(totalAccess)} accès · ${formatFcfa(publishEstimateFcfa)}.`
              : `${formatCredits(totalAccess)} accès`
          }
          paymentAtDistribution={universe === 'inviter'}
          onCardOpened={() => setHasOpenedCard(true)}
        />
      </View>
    </CreateStudioShell>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  useTheme();
  return (
    <View style={styles.field}>
      <InvoraFieldLabel>{label}</InvoraFieldLabel>
      {children}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  stepTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
  },
  stepTitleCompact: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
    marginBottom: 8,
    flexShrink: 0,
  },
  categoryFill: {
    flex: 1,
    minHeight: 0,
  },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 24,
    lineHeight: 28,
    letterSpacing: -0.35,
    color: colors.textPrimary,
  },
  selectedLineCompact: {
    marginTop: 6,
    flexShrink: 0,
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  selectedValue: {
    fontFamily: fonts.sansSemiBold,
    color: colors.textSecondary,
  },
  sub: { marginTop: 6, fontSize: 13, lineHeight: 18, color: colors.textSecondary },
  familyList: { marginTop: spacing.lg, gap: spacing.md },
  selectedCategory: { marginTop: spacing.lg },
  categoryBadge: { marginTop: spacing.md, marginBottom: spacing.sm },
  selectedEyebrow: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
  selectedLabel: {
    marginTop: 4,
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: colors.textPrimary,
  },
  selectedHint: { marginTop: 4, fontSize: 12, color: colors.textMuted },
  kitStage: { marginTop: spacing.md },
  photoFooter: { gap: 10 },
  photoPreviewWrap: { marginTop: spacing.lg, borderRadius: radius.lg, overflow: 'hidden' },
  photoEmptyCard: {
    minHeight: 320,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photoHint: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 280,
  },
  packInfo: {
    marginTop: spacing.sm,
    gap: 4,
  },
  packAmbiance: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  packTagline: {
    fontFamily: fonts.serif,
    fontSize: 15,
    fontStyle: 'italic',
    color: colors.textSecondary,
    lineHeight: 20,
  },
  packBadge: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  photoActions: { flexDirection: 'row', gap: 12 },
  photoBtnDisabled: { opacity: 0.6 },
  photoBtn: {
    flex: 1,
    height: 52,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoBtnText: { fontSize: 14, fontWeight: '600', color: colors.textPrimary },
  identitySection: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    marginBottom: 4,
  },
  universeList: { marginTop: 24, gap: 16 },
  universeCard: {
    borderRadius: 24,
    padding: 24,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  universeSelectedInviter: { borderColor: colors.gold },
  universeSelectedVendre: { borderColor: colors.vendre },
  universeTitle: {
    marginTop: 20,
    fontFamily: fonts.serifItalic,
    fontSize: 24,
    color: '#fff',
    fontStyle: 'italic',
  },
  universeDesc: { marginTop: 4, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  optionList: { marginTop: 24, gap: 12 },
  optionCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionSelected: { borderColor: `${colors.accent}88` },
  optionText: { flex: 1, minWidth: 0 },
  optionTitle: { fontFamily: fonts.sansSemiBold, color: colors.textPrimary },
  optionDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.borderStrong,
  },
  radioOn: { borderColor: colors.accent, backgroundColor: colors.accent },
  fieldList: { marginTop: 20, gap: 12 },
  field: { gap: 6 },
  fieldLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  input: {
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.foreground,
  },
  previewBlock: { paddingTop: 12 },
  previewLabel: {
    marginBottom: 8,
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accessToggle: { padding: 4 },
  itemName: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.foreground },
  itemNameDisabled: { fontSize: 15, fontWeight: '600', color: colors.mutedForeground },
  itemHintDisabled: { marginTop: 2, fontSize: 12, color: colors.mutedForeground },
  accessRowIdle: { opacity: 0.72 },
  accessSectionLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.textPrimary,
    textAlign: 'left',
  },
  accessEmptyCard: { gap: 4, opacity: 0.9 },
  accessEmptyTitle: { fontSize: 14, fontWeight: '600', color: colors.foreground },
  accessEmptyHint: { fontSize: 12, color: colors.mutedForeground, lineHeight: 18 },
  accessAddSection: { marginTop: 4, gap: 10 },
  accessChipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  accessChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  accessChipText: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  accessHelp: { marginTop: 8, fontSize: 12, color: colors.mutedForeground, lineHeight: 18 },
  addTypeBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  addTypeBtnText: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  flex: { flex: 1, minWidth: 0 },
  quotaRow: { marginTop: 12, gap: 4 },
  quotaLabel: { fontSize: 12, color: colors.mutedForeground },
  quotaInput: {
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.surface2,
    paddingHorizontal: 8,
    color: colors.foreground,
  },
  addBtn: {
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addText: { fontSize: 14, color: colors.mutedForeground },
  publishPreview: { marginTop: 20 },
  publishRecap: { marginTop: spacing.lg, gap: 6 },
  recapEyebrow: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  recapTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 22,
    color: colors.textPrimary,
    fontStyle: 'italic',
  },
  recapLine: { fontSize: 14, color: colors.mutedForeground, lineHeight: 20 },
  recapTypes: { marginTop: 8, gap: 4 },
  recapTypesTitle: { fontSize: 12, fontWeight: '600', color: colors.foreground },
  publishNextHint: {
    marginTop: spacing.md,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 18,
    textAlign: 'center',
  },
  publishStats: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 16,
  },
}));
