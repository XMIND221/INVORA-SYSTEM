import { useRouter, useLocalSearchParams, Redirect } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import { CreateAccessWorkspace } from '@/components/create/CreateAccessWorkspace';
import { CreateAccessPreviewWorkspace } from '@/components/create/CreateAccessPreviewWorkspace';
import { CreateCategoryPicker } from '@/components/create/CreateCategoryPicker';
import { CreateDraftOfficialCard } from '@/components/create/CreateDraftOfficialCard';
import { CreateEssentielWorkspace } from '@/components/create/CreateEssentielWorkspace';
import { PackMotherCard } from '@/components/mother-cards/PackMotherCard';
import { CtaButton } from '@/components/ux/CtaButton';
import { CreateStudioShell } from '@/components/invora/CreateStudioShell';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { MobileShell } from '@/components/invora/MobileShell';
import { IconWell } from '@/components/invora/Primitives';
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
import { distributionHref } from '@/lib/mes-acces-routes';
import { subcategoryImageForSlug, type SubcategoryVariant } from '@/lib/event-subcategory-families';
import { categoryFamiliesForUniverse } from '@/lib/mode-operating-system';
import { invoraCardDraftIdentity } from '@/lib/invora-card/default-variant';
import { applyCategorySmartDefaults } from '@/lib/smart-create-engine';
import { savePostAuthParams } from '@/lib/post-auth-route';
import { createMotherCard } from '@/services/mother-card.service';
import { defaultCreateUniverse, INVORA_V1 } from '@/lib/invora-v1';
import { pickCoverImageFromDevice } from '@/lib/pick-cover-image';
import { createFlowStepNumber } from '@/lib/create-flow-steps';
import {
  creditGateMessage,
  creditsRequiredForDistribution,
  formatCredits,
  inviterBilledCredits,
  scannerSeatQuantity,
  teamBadgeQuantity,
} from '@/lib/invora-credits';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { motherLiveFromDraft } from '@/lib/mother-cards/mother-live-from-draft';
import { officialMotherCardByLabel } from '@/lib/mother-cards';
import { packMotherCardCoverUri } from '@/lib/mother-cards/resolve-asset-uri';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { colors, fonts, gradients, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type AccessItem = CreateAccessItem;

function draftCoverUrl(draft: ExperienceCreateDraft): string {
  const custom = draft.coverUri?.trim();
  if (custom) return custom;
  if (draft.photoSkipped && draft.categoryLabel) {
    const pack = officialMotherCardByLabel(draft.categoryLabel);
    const packUri = pack ? packMotherCardCoverUri(pack.assetModule) : '';
    if (packUri) return packUri;
  }
  return (
    draft.coverUrl?.trim() ||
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
          <LinearGradient colors={[...gradients.inviter]} style={StyleSheet.absoluteFillObject} />
          <IconWell icon="crown" universe="inviter" size="lg" />
          <Text style={styles.universeTitle}>Inviter</Text>
          <Text style={styles.universeDesc}>Distribution privée à vos invités.</Text>
        </Pressable>
      </View>
    </CreateStudioShell>
  );
}

export function CreateCategoryScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const universe = INVORA_V1.inviterOnly
    ? defaultCreateUniverse()
    : (draft.universe ?? defaultCreateUniverse());

  useEffect(() => {
    if (INVORA_V1.inviterOnly && draft.universe !== defaultCreateUniverse()) {
      updateDraft({ universe: defaultCreateUniverse() });
    }
  }, [draft.universe, updateDraft]);

  const families = useMemo(
    () => categoryFamiliesForUniverse(universe),
    [universe],
  );

  const createBackRoute = INVORA_V1.inviterOnly
    ? '/(tabs)/evenements'
    : '/(tabs)/evenements/create/intent';

  function onSelectVariant(variant: SubcategoryVariant) {
    const defaults = applyCategorySmartDefaults(variant.slug, variant.label, { universe });
    const packCover = variant.image?.trim() || '';
    updateDraft({
      ...defaults,
      // Mother Card ZIP préremplie — personnalisable à l'étape Photo
      coverUrl: packCover || null,
      coverUri: null,
      photoSkipped: Boolean(packCover),
      packThemeColor: null,
      packThemeName: null,
    });
    router.push('/(tabs)/evenements/create/gestion');
  }

  return (
    <CreateStudioShell
      step={createFlowStepNumber('category')}
      back={createBackRoute}
      scroll={false}
    >
      <Text style={styles.stepTitleCompact}>Type d&apos;événement</Text>
      <View style={styles.categoryFill}>
        <CreateCategoryPicker
          families={families}
          selectedSlug={draft.categorySlug}
          selectedLabel={draft.categoryLabel}
          onSelect={onSelectVariant}
        />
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

  const categoryVisual = useMemo(
    () =>
      draft.categorySlug && draft.universe
        ? subcategoryImageForSlug(draft.categorySlug, draft.universe, draft.categoryLabel)
        : undefined,
    [draft.categoryLabel, draft.categorySlug, draft.universe],
  );

  const packMeta = useMemo(
    () => (draft.categoryLabel ? officialMotherCardByLabel(draft.categoryLabel) : undefined),
    [draft.categoryLabel],
  );

  const packCoverUri = useMemo(
    () => (packMeta ? packMotherCardCoverUri(packMeta.assetModule) : ''),
    [packMeta],
  );

  // Préremplit la Mother Card ZIP dès l'arrivée sur l'étape Photo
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
      updateDraft({ coverUri: uri, coverUrl: uri, photoSkipped: false });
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
      photoSkipped: true,
    });
  }

  const hasPhoto = Boolean(cardCoverUri);

  return (
    <CreateStudioShell
      step={createFlowStepNumber('photo')}
      back="/(tabs)/evenements/create/essentiel"
      footer={
        <View style={styles.photoFooter}>
          <View style={styles.photoActions}>
            <Pressable
              style={[styles.photoBtn, picking && styles.photoBtnDisabled]}
              disabled={picking}
              onPress={() => void onPick('library')}
            >
              <InvoraIon name="image-outline" size={18} color={colors.foreground} />
              <Text style={styles.photoBtnText}>{picking ? 'Chargement…' : 'Galerie'}</Text>
            </Pressable>
            <Pressable
              style={[styles.photoBtn, picking && styles.photoBtnDisabled]}
              disabled={picking}
              onPress={() => void onPick('camera')}
            >
              <InvoraIon name="camera-outline" size={18} color={colors.foreground} />
              <Text style={styles.photoBtnText}>Appareil photo</Text>
            </Pressable>
          </View>
          <CtaButton
            label="Continuer"
            variant="primary"
            disabled={!hasPhoto || picking}
            onPress={() => router.push('/(tabs)/evenements/create/participants')}
          />
          {(packCoverUri || categoryVisual) && !usingPackVisual ? (
            <CtaButton
              label="Remettre la carte officielle"
              variant="secondary"
              onPress={onRestorePackVisual}
            />
          ) : null}
        </View>
      }
    >
      <Text style={styles.title}>Votre invitation</Text>
      <Text style={styles.sub}>
        {packMeta
          ? `${packMeta.category} · ${packMeta.serial} — changez la photo si vous voulez.`
          : `${draft.categoryLabel ?? 'Événement'} — photo de couverture personnalisable.`}
      </Text>

      {packMeta ? (
        <View style={styles.packInfo}>
          <Text style={styles.packAmbiance}>{packMeta.ambiance}</Text>
          <Text style={styles.packTagline}>{packMeta.tagline}</Text>
        </View>
      ) : null}

      <View style={styles.photoPreviewWrap}>
        {packMeta ? (
          <PackMotherCard
            card={packMeta}
            imageUri={cardCoverUri}
            size="hero"
            createUnifiedDesign
            live={motherLiveFromDraft(draft)}
          />
        ) : cardCoverUri ? (
          <CreateDraftOfficialCard draft={previewDraft} size="lg" />
        ) : (
          <View style={styles.photoEmptyCard}>
            <InvoraIon name="image-outline" size={36} color={colors.mutedForeground} />
            <Text style={styles.photoHint}>Carte en cours de chargement…</Text>
          </View>
        )}
      </View>

      {usingPackVisual ? (
        <Text style={styles.packBadge}>Visuel officiel du pack · vous pouvez le remplacer</Text>
      ) : customCover ? (
        <Text style={styles.packBadge}>Photo personnalisée</Text>
      ) : null}
    </CreateStudioShell>
  );
}

export function CreateGestionScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const [sel, setSel] = useState<'solo' | 'team' | null>(
    draft.managementMode === 'collaborative' ? 'team' : 'solo',
  );

  return (
    <CreateStudioShell
      step={createFlowStepNumber('gestion')}
      back="/(tabs)/evenements/create/category"
      footer={
        <CtaButton
          label="Continuer"
          variant="primary"
          disabled={!sel}
          onPress={() => {
            updateDraft({ managementMode: sel === 'team' ? 'collaborative' : 'solo' });
            router.push('/(tabs)/evenements/create/essentiel');
          }}
        />
      }
    >
      <Text style={styles.title}>Comment gérez-vous ?</Text>
      <Text style={styles.sub}>Vous pourrez changer plus tard.</Text>
      <View style={styles.optionList}>
        {(
          [
            { id: 'solo' as const, icon: 'user', title: 'Solo', desc: 'Vous pilotez seul.' },
            {
              id: 'team' as const,
              icon: 'users',
              title: 'Collaboratif',
              desc: 'Invitez des membres avec des rôles.',
            },
          ] as const
        ).map(({ id, icon, title, desc }) => (
          <Pressable key={id} onPress={() => setSel(id)}>
            <SurfaceCard
              elevated
              style={StyleSheet.flatten([
                styles.optionCard,
                sel === id ? styles.optionSelected : undefined,
              ]) as ViewStyle}
            >
              <IconWell icon={icon} />
              <View style={styles.optionText}>
                <Text style={styles.optionTitle}>{title}</Text>
                <Text style={styles.optionDesc}>{desc}</Text>
              </View>
              <View style={[styles.radio, sel === id && styles.radioOn]} />
            </SurfaceCard>
          </Pressable>
        ))}
      </View>
    </CreateStudioShell>
  );
}

export function CreateEssentielScreen() {
  useTheme();
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();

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
      back="/(tabs)/evenements/create/gestion"
      keyboard
      footer={
        <CtaButton
          label="Continuer"
          variant="primary"
          disabled={!canContinue}
          onPress={() => {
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
  const { balance, isLoading: creditsLoading, refetch: refetchCredits } = useInvoraCredits();
  const universe = draft.universe ?? 'inviter';
  const categorySlug = (draft.categorySlug ?? '') as CreativeCategorySlug;
  const [items, setItems] = useState<AccessItem[]>(() => buildAccessItemsFromDraft(draft));
  const [teamRoles, setTeamRoles] = useState(() => teamRolesFromDraft(draft));
  const canContinue = hasConfiguredGuestAccess(items);
  const totalPlaces = items
    .filter((i) => i.enabled && i.quota > 0)
    .reduce((s, i) => s + i.quota, 0);
  const creditsNeeded =
    universe === 'inviter'
      ? inviterBilledCredits({
          guestPlaces: totalPlaces,
          badgeQty: teamBadgeQuantity(teamRoles),
          scannerQty: scannerSeatQuantity(teamRoles),
        }).walletCredits
      : 0;
  const creditGate = creditGateMessage({
    remaining: balance.remaining,
    needed: creditsNeeded,
  });
  const creditsBlockContinue =
    universe === 'inviter' && !creditsLoading && totalPlaces > 0 && !creditGate.ok;

  if (!categorySlug) {
    return <Redirect href="/(tabs)/evenements/create/category" />;
  }

  async function onContinue() {
    const roles = rolesFromAccessItems(items, universe, categorySlug, teamRoles);
    const total = roles.filter((r) => r.enabled).reduce((s, r) => s + r.quantity, 0);
    if (universe === 'inviter') {
      const fresh = await refetchCredits();
      const gate = creditGateMessage({
        remaining: fresh.remaining,
        needed: creditsRequiredForDistribution(total),
      });
      if (!gate.ok) {
        Alert.alert(gate.title, gate.body, [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Recharger',
            onPress: () => router.push('/(tabs)/compte/credits' as never),
          },
        ]);
        return;
      }
    }
    await commitDraft({
      participantRoles: roles,
      accessCount: String(total),
    });
    router.push('/(tabs)/evenements/create/publish');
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
      back="/(tabs)/evenements/create/photo"
      keyboard
      footer={
        <CtaButton
          label={
            !canContinue
              ? 'Activez au moins un accès'
              : creditsBlockContinue
                ? 'Recharger des crédits'
                : creditsLoading && universe === 'inviter'
                  ? 'Vérification crédits…'
                  : universe === 'inviter'
                    ? `Voir l’aperçu · ${formatCredits(creditsNeeded)} crédit${creditsNeeded > 1 ? 's' : ''}`
                    : `Voir l’aperçu · ${totalPlaces} place${totalPlaces > 1 ? 's' : ''}`
          }
          variant="primary"
          disabled={!canContinue || (universe === 'inviter' && creditsLoading)}
          loading={creditsLoading}
          onPress={() => {
            if (creditsBlockContinue) {
              router.push('/(tabs)/compte/credits' as never);
              return;
            }
            void onContinue();
          }}
        />
      }
    >
      {universe === 'inviter' && totalPlaces > 0 && creditsBlockContinue ? (
        <View
          style={{
            marginBottom: spacing.md,
            padding: spacing.md,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: `${colors.destructive}66`,
            backgroundColor: `${colors.destructive}14`,
            gap: 4,
          }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground }}>
            Crédits insuffisants pour continuer
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textSecondary }}>
            {creditGate.body}
          </Text>
        </View>
      ) : null}
      <CreateAccessWorkspace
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
  const { draft, resetDraft } = useExperienceCreate();
  const { balance, isLoading: creditsLoading, refetch: refetchCredits } = useInvoraCredits();
  const [publishing, setPublishing] = useState(false);
  const universe = draft.universe ?? 'inviter';
  const enabledGuestTypes = draft.participantRoles.filter(
    (r) => r.group === 'guest' && r.enabled && r.quantity > 0,
  );
  const enabledTeamTypes = draft.participantRoles.filter(
    (r) => r.group === 'team' && r.enabled && r.quantity > 0,
  );
  const totalAccess = enabledGuestTypes.reduce((s, r) => s + r.quantity, 0);
  const totalTeam = enabledTeamTypes.reduce((s, r) => s + r.quantity, 0);
  const hasAccess = enabledGuestTypes.length > 0;
  const creditsNeeded = creditsRequiredForDistribution(totalAccess + totalTeam);
  const creditGate = creditGateMessage({
    remaining: balance.remaining,
    needed: creditsNeeded,
  });
  const creditsBlockPublish = universe === 'inviter' && !creditsLoading && !creditGate.ok;

  const categoryVisual = useMemo(
    () =>
      draft.categorySlug && draft.universe
        ? subcategoryImageForSlug(draft.categorySlug, draft.universe, draft.categoryLabel)
        : undefined,
    [draft.categoryLabel, draft.categorySlug, draft.universe],
  );
  const packMeta = useMemo(
    () => (draft.categoryLabel ? officialMotherCardByLabel(draft.categoryLabel) : undefined),
    [draft.categoryLabel],
  );
  const packCoverUri = useMemo(
    () => (packMeta ? packMotherCardCoverUri(packMeta.assetModule) : ''),
    [packMeta],
  );
  const publishCover = draft.photoSkipped
    ? draft.coverUri?.trim() ||
      packCoverUri ||
      draft.coverUrl?.trim() ||
      categoryVisual ||
      ''
    : draft.coverUri?.trim() || draft.coverUrl?.trim() || packCoverUri || categoryVisual || '';

  async function onPublish() {
    if (authLoading || !hasAccess) return;
    if (!user?.id || !session) {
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
    if (universe === 'inviter') {
      const fresh = await refetchCredits();
      const gate = creditGateMessage({
        remaining: fresh.remaining,
        needed: creditsNeeded,
      });
      if (!gate.ok) {
        Alert.alert(gate.title, gate.body, [
          { text: 'Annuler', style: 'cancel' },
          {
            text: 'Recharger',
            onPress: () => router.push('/(tabs)/compte/credits' as never),
          },
        ]);
        return;
      }
    }
    setPublishing(true);
    try {
      const ready = ensurePublishDefaults({
        ...draft,
        coverUri: publishCover || draft.coverUri,
        coverUrl: publishCover || draft.coverUrl,
        photoSkipped: draft.photoSkipped && !draft.coverUri?.trim(),
        packThemeColor: draft.packThemeColor || packMeta?.palette[0]?.value || null,
        packThemeName:
          draft.packThemeName ||
          packMeta?.palette.find(
            (p) =>
              p.value.toLowerCase() ===
              (draft.packThemeColor || packMeta?.palette[0]?.value || '').toLowerCase(),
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
      scroll
      footer={
        <CtaButton
          label={
            creditsBlockPublish
              ? 'Recharger des crédits'
              : creditsLoading
                ? 'Vérification crédits…'
                : 'Publier les invitations'
          }
          variant="universe"
          universe={universe}
          loading={publishing || creditsLoading}
          disabled={publishing || creditsLoading}
          onPress={() => {
            if (creditsBlockPublish) {
              router.push('/(tabs)/compte/credits' as never);
              return;
            }
            void onPublish();
          }}
        />
      }
    >
      {universe === 'inviter' && creditsBlockPublish ? (
        <View
          style={{
            marginBottom: spacing.md,
            padding: spacing.md,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: `${colors.destructive}66`,
            backgroundColor: `${colors.destructive}14`,
            gap: 4,
          }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground }}>
            Crédits insuffisants
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, lineHeight: 17, color: colors.textSecondary }}>
            {creditGate.body}
          </Text>
        </View>
      ) : null}
      <CreateAccessPreviewWorkspace
        draft={{
          ...draft,
          coverUri: publishCover || draft.coverUri,
          coverUrl: publishCover || draft.coverUrl,
        }}
        enabledGuestTypes={enabledGuestTypes}
        totalAccess={totalAccess}
        enabledTeamTypes={enabledTeamTypes}
      />
    </CreateStudioShell>
  );
}

export function CreatePublishSuccessScreen() {
  useTheme();
  const router = useRouter();
  const { eventId, universe } = useLocalSearchParams<{ eventId?: string; universe?: string }>();
  const id = String(eventId ?? '');
  const isInviter = universe !== 'vendre';

  return (
    <MobileShell bg={isInviter ? 'inviter' : 'vendre'} scroll={false}>
      <View style={styles.successHeader}>
        <View style={styles.publishedBadge}>
          <InvoraIon name="sparkles" size={12} color="rgba(255,255,255,0.8)" />
          <Text style={styles.publishedText}>Publié</Text>
        </View>
        <Text style={styles.successTitle}>Vos invitations sont prêtes. Elles restent privées.</Text>
      </View>
      <View style={styles.successActions}>
        {isInviter ? (
          <CtaButton
            label="Distribuer les invitations"
            variant="primary"
            onPress={() => router.push(distributionHref(id, 'inviter') as never)}
          />
        ) : null}
        <CtaButton
          label="Piloter mon événement"
          variant={isInviter ? 'secondary' : 'primary'}
          onPress={() => router.push(`/(tabs)/evenements/${id}` as never)}
        />
      </View>
    </MobileShell>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  useTheme();
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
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
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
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
    fontSize: 11,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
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
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  accessToggle: { padding: 4 },
  itemName: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.foreground },
  itemNameDisabled: { fontSize: 15, fontWeight: '600', color: colors.mutedForeground },
  itemHintDisabled: { marginTop: 2, fontSize: 12, color: colors.mutedForeground },
  accessRowIdle: { opacity: 0.72 },
  accessSectionLabel: {
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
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
  successHeader: { paddingHorizontal: 20, paddingTop: 48, alignItems: 'center' },
  publishedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  publishedText: {
    fontSize: 10,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
    color: 'rgba(255,255,255,0.8)',
  },
  successTitle: {
    marginTop: 16,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  successActions: { paddingHorizontal: 20, paddingTop: 48, gap: 12, flex: 1, justifyContent: 'flex-end', paddingBottom: 40 },
}));
