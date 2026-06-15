import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useEffect, useRef } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LiveSupportRender } from '@/components/create/LiveSupportRender';
import { HubCompactHeader } from '@/components/experience-hub/HubCompactHeader';
import { KitAssetRow } from '@/components/creative/KitAssetRow';
import { SupportAssetActions, shareSupportAsset } from '@/components/creative/SupportAssetActions';
import type { SupportActionKey } from '@/components/creative/SupportAssetActions';
import { VariantPickerStrip } from '@/components/creative/VariantPickerStrip';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { useCreativeStudio } from '@/hooks/useCreativeStudio';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { useAuth } from '@/contexts/AuthContext';
import {
  supportKindFromAssetKind,
  supportShareMessage,
  variantPresetFromCreative,
} from '@/lib/creative-asset-map';
import { duplicateSupportAsset, type SupportAssetCopy } from '@/lib/support-asset-duplicates';
import { formatUserError } from '@/lib/user-error';
import { getOrganizerEventById } from '@/services/events.service';
import type { CreativeAsset } from '@/types/creative';
import { colors, fonts, spacing } from '@/constants/theme';

export default function CreativeStudioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const eventId = String(id ?? '');
  const studio = useCreativeStudio(eventId);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<CreativeAsset | SupportAssetCopy | null>(null);
  const [copies, setCopies] = useState<SupportAssetCopy[]>([]);
  const [editCopyId, setEditCopyId] = useState<string | null>(null);

  const eventQuery = useQuery({
    queryKey: ['organizer-event', user?.id, eventId],
    queryFn: () => getOrganizerEventById(user!.id, eventId),
    enabled: !!user?.id && !!eventId,
  });

  const event = eventQuery.data;
  const publicUrl = `https://invora.app/e/${event?.slug ?? eventId}`;

  const categorySlug = (studio.data?.category ?? event?.categorySlug ?? 'entreprise') as CreativeCategorySlug;

  const refreshAttemptedRef = useRef(false);

  useEffect(() => {
    refreshAttemptedRef.current = false;
  }, [eventId]);

  useEffect(() => {
    if (!eventId || !studio.needsVariantRefresh) return;
    if (refreshAttemptedRef.current) return;
    refreshAttemptedRef.current = true;
    studio.refreshVariantsOnce();
  }, [eventId, studio.needsVariantRefresh, studio.refreshVariantsOnce]);

  const selectedVariant = useMemo(
    () => studio.data?.variants.find((v) => v.id === studio.data?.selectedVariantId) ?? studio.data?.variants[0],
    [studio.data],
  );

  const previewVariant = useMemo(() => {
    if (!selectedVariant) return null;
    return variantPresetFromCreative(selectedVariant);
  }, [selectedVariant]);

  const dateLabel = event?.startsAt
    ? new Date(event.startsAt).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : undefined;

  async function handleSelectVariant(variantId: string) {
    try {
      await studio.selectVariant.mutateAsync(variantId);
      if (editCopyId) {
        setCopies((prev) =>
          prev.map((c) =>
            c.localId === editCopyId ? { ...c, spec: { ...c.spec, variantId } } : c,
          ),
        );
        setEditCopyId(null);
      }
      Alert.alert('Variante sélectionnée', 'Votre kit communication est prêt.');
    } catch (error) {
      Alert.alert('Erreur', formatUserError(error, 'generic'));
    }
  }

  async function handleDownload(asset: CreativeAsset) {
    setDownloadingId(asset.id);
    try {
      await studio.download.mutateAsync({ assetId: asset.id, format: asset.format });
      Alert.alert('Téléchargement enregistré', `${asset.label} — rendu HD via Creative Engine.`);
    } catch (error) {
      Alert.alert('Erreur', formatUserError(error, 'generic'));
    } finally {
      setDownloadingId(null);
    }
  }

  function handleAssetAction(asset: CreativeAsset | SupportAssetCopy, key: SupportActionKey) {
    const kind = supportKindFromAssetKind(asset.kind);
    const title = event?.title ?? 'Événement';
    const isCopy = 'isCopy' in asset && asset.isCopy;

    switch (key) {
      case 'preview':
        setPreviewAsset(asset);
        break;
      case 'download':
        if (isCopy) {
          void handleDownload({ ...asset, id: asset.sourceAssetId });
        } else {
          void handleDownload(asset);
        }
        break;
      case 'share':
        void shareSupportAsset(
          title,
          supportShareMessage(title, kind, publicUrl),
          publicUrl,
        );
        break;
      case 'edit':
        if (isCopy) {
          setEditCopyId(asset.localId);
          Alert.alert('Modifier la copie', 'Choisissez une variante ci-dessous — l’original reste intact.');
        } else {
          Alert.alert('Modifier', 'Sélectionnez une variante pour mettre à jour le kit.');
        }
        break;
      case 'regenerate':
        if (!studio.data?.selectedVariantId) return;
        Alert.alert(
          'Régénérer le support',
          'Reconstruire avec la variante, le DNA et la Mother Card actuels ?',
          [
            { text: 'Annuler', style: 'cancel' },
            {
              text: 'Régénérer',
              onPress: () => {
                setBusyAction(asset.id);
                void studio.regenerate
                  .mutateAsync(studio.data!.selectedVariantId!)
                  .then(() => Alert.alert('Kit régénéré', 'Supports reconstruits depuis la Mother Card.'))
                  .catch((error) => Alert.alert('Erreur', formatUserError(error, 'generic')))
                  .finally(() => setBusyAction(null));
              },
            },
          ],
        );
        break;
      case 'duplicate': {
        if (isCopy) return;
        const copy = duplicateSupportAsset(asset);
        setCopies((prev) => [copy, ...prev]);
        Alert.alert('Copie créée', `${copy.label} — modifiable sans toucher l’original.`);
        break;
      }
      default:
        break;
    }
  }

  function renderPreviewProps(asset: CreativeAsset | SupportAssetCopy) {
    const kind = supportKindFromAssetKind(asset.kind);
    const copyVariantId = String(asset.spec.variantId ?? '');
    const variantForPreview =
      studio.data?.variants.find((v) => v.id === copyVariantId) ?? selectedVariant;
    const variant = variantForPreview ? variantPresetFromCreative(variantForPreview) : previewVariant;
    if (!variant) return null;
    return {
      kind,
      variant,
      categorySlug,
      subStyleId: undefined,
      title: event?.title ?? 'Événement',
      organizer: user?.email ?? undefined,
      dateLabel,
      location: event?.location,
      locationAddress: event?.locationAddress,
      coverUri: event?.coverUrl,
    };
  }

  if (studio.isLoading || eventQuery.isLoading) {
    return (
      <Screen title="Studio créatif">
        <LoadingState message="Chargement du studio…" skeleton count={3} />
      </Screen>
    );
  }

  if (studio.refreshVariants.isPending && (studio.data?.variants.length ?? 0) === 0) {
    return (
      <Screen title="Studio créatif">
        <LoadingState message="Génération des 10 styles visuels…" skeleton count={3} />
      </Screen>
    );
  }

  if (studio.isError) {
    return (
      <Screen title="Studio créatif">
        <ErrorState
          message={formatUserError(studio.error, 'generic')}
          onRetry={() => void studio.refetch()}
        />
      </Screen>
    );
  }

  const data = studio.data;
  if (!data || (data.variants.length === 0 && !studio.refreshVariants.isPending)) {
    return (
      <Screen title="Studio créatif">
        <EmptyState
          icon="color-palette-outline"
          title="Studio en préparation"
          description="Générez le kit communication depuis votre Mother Card (10 styles visuels)."
          actionLabel={studio.refreshVariants.isError ? 'Réessayer' : 'Générer les supports'}
          onAction={() => {
            refreshAttemptedRef.current = false;
            studio.refreshVariantsOnce();
          }}
        />
      </Screen>
    );
  }

  if (!data) {
    return null;
  }

  const allAssets: Array<CreativeAsset | SupportAssetCopy> = [...copies, ...data.assets];

  return (
    <Screen title="Supports" description="Cycle complet · preview · partage · régénération" scroll>
      <HubCompactHeader eventId={eventId} moduleLabel="Supports" />
      <FadeInView>
        <View style={styles.statusBar}>
          <Text style={styles.statusLabel}>Catégorie · {data.category ?? '—'}</Text>
          <Text style={styles.statusMeta}>
            {data.kitReady ? 'Kit prêt · actions complètes' : 'Sélectionnez une variante'}
          </Text>
        </View>
      </FadeInView>

      <Text style={styles.section}>Style visuel · 10 identités INVORA</Text>
      {studio.refreshVariants.isPending ? (
        <Text style={styles.syncHint}>Synchronisation des styles en cours…</Text>
      ) : null}
      {studio.refreshVariants.isError ? (
        <PressableClean
          style={styles.syncRetry}
          onPress={() => {
            refreshAttemptedRef.current = false;
            studio.refreshVariantsOnce();
          }}
        >
          <Text style={styles.syncRetryTxt}>
            Mise à jour des styles indisponible — appuyez pour réessayer
          </Text>
        </PressableClean>
      ) : null}
      <VariantPickerStrip
        variants={data.variants}
        selectedId={data.selectedVariantId}
        categorySlug={categorySlug}
        previewTitle={event?.title ?? 'INVORA'}
        loading={studio.selectVariant.isPending}
        onSelect={(variantId) => void handleSelectVariant(variantId)}
      />
      {selectedVariant ? (
        <Text style={styles.selectedHint}>
          Actif · {selectedVariant.label}
          {editCopyId ? ' · choisissez pour la copie' : ''}
        </Text>
      ) : null}

      {data.kitReady && allAssets.length > 0 ? (
        <>
          <Text style={styles.section}>Kit communication HD</Text>
          {allAssets.map((a, i) => {
            const isCopy = 'isCopy' in a && a.isCopy;
            return (
              <FadeInView key={a.id} delay={280 + i * 30}>
                <View style={[styles.assetBlock, isCopy && styles.assetCopy]}>
                  {isCopy ? <Text style={styles.copyBadge}>Copie modifiable</Text> : null}
                  <KitAssetRow
                    asset={a}
                    downloading={downloadingId === a.id || downloadingId === ('sourceAssetId' in a ? a.sourceAssetId : '')}
                    onDownload={() => handleAssetAction(a, 'download')}
                  />
                  <SupportAssetActions
                    compact
                    busyKey={busyAction === a.id ? 'regenerate' : null}
                    disabledKeys={isCopy ? ['regenerate', 'duplicate'] : []}
                    onAction={(key) => handleAssetAction(a, key)}
                  />
                </View>
              </FadeInView>
            );
          })}

          <View style={styles.metaBlock}>
            <Text style={styles.metaTitle}>Invitations · Billets · Badges · Pass · QR · Réseaux</Text>
            <Text style={styles.metaText}>Styles invitation : {data.invitationStyles.join(', ')}</Text>
            <Text style={styles.metaText}>Billets : {data.ticketTiers.join(', ')}</Text>
            <Text style={styles.metaText}>Badges : {data.badgeRoles.join(', ')}</Text>
          </View>
        </>
      ) : null}

      <Modal visible={!!previewAsset} animationType="fade" transparent>
        <View style={styles.modalBg}>
          <PressableClean style={styles.modalClose} onPress={() => setPreviewAsset(null)}>
            <Text style={styles.modalCloseTxt}>Fermer</Text>
          </PressableClean>
          <ScrollView contentContainerStyle={styles.modalContent}>
            {previewAsset && renderPreviewProps(previewAsset) ? (
              <LiveSupportRender {...renderPreviewProps(previewAsset)!} />
            ) : null}
            {previewAsset ? (
              <SupportAssetActions onAction={(key) => handleAssetAction(previewAsset, key)} />
            ) : null}
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusBar: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  statusLabel: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  statusMeta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  section: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  selectedHint: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: spacing.md,
  },
  syncHint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    marginBottom: spacing.sm,
  },
  syncRetry: {
    marginBottom: spacing.sm,
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  syncRetryTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.foreground,
    textAlign: 'center',
  },
  assetBlock: {
    marginBottom: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  assetCopy: {
    backgroundColor: `${colors.card}`,
    borderRadius: 12,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  copyBadge: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  metaBlock: {
    marginTop: spacing.md,
    padding: spacing.md,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metaTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  metaText: { marginTop: 6, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', padding: spacing.lg, paddingTop: 56 },
  modalClose: { alignSelf: 'flex-end', padding: spacing.sm },
  modalCloseTxt: { fontFamily: fonts.sansMedium, fontSize: 14, color: '#FFF' },
  modalContent: { paddingBottom: spacing.xl, gap: spacing.md },
});
