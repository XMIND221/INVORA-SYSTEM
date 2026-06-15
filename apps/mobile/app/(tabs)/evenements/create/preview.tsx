import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CreateStepHeader } from '@/components/create/CreateStepHeader';
import { SupportAssetActions, shareSupportAsset } from '@/components/creative/SupportAssetActions';
import { LiveSupportRender, type SupportKind } from '@/components/create/LiveSupportRender';
import { PreviewTabBar } from '@/components/create/PreviewTabBar';
import { FadeInView } from '@/components/public/landing/FadeInView';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { CtaButton } from '@/components/ux/CtaButton';
import { useExperienceCreate } from '@/contexts/ExperienceCreateContext';
import { createStepRoute } from '@/lib/create-steps';
import { supportShareMessage } from '@/lib/creative-asset-map';
import { validatePreviewStep } from '@/lib/experience-validation';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { colors, fonts, spacing } from '@/constants/theme';

export default function CreatePreviewScreen() {
  const router = useRouter();
  const { draft, updateDraft } = useExperienceCreate();
  const errors = validatePreviewStep(draft);
  const variant = draft.selectedVariant;
  const [activeTab, setActiveTab] = useState<SupportKind>('affiche');
  const [fullscreen, setFullscreen] = useState(false);
  const [copyKinds, setCopyKinds] = useState<SupportKind[]>([]);

  const dateLabel = draft.date && draft.time ? `${draft.date} · ${draft.time}` : draft.date;
  const activeRoles = useMemo(
    () => draft.participantRoles.filter((r) => r.quantity > 0),
    [draft.participantRoles],
  );
  const role = activeRoles.find((r) => r.code === draft.previewRoleCode) ?? activeRoles[0];

  if (!variant || errors.length > 0) {
    return (
      <Screen title="Aperçu">
        <Text style={styles.error}>{errors[0] ?? 'Complétez les étapes précédentes'}</Text>
        <CtaButton label="Retour" onPress={() => router.back()} />
      </Screen>
    );
  }

  const renderProps = {
    kind: activeTab,
    variant,
    categorySlug: draft.categorySlug as CreativeCategorySlug | undefined,
    subStyleId: draft.selectedSubStyleId || undefined,
    title: draft.title || draft.categoryLabel,
    subtitle: draft.subtitle,
    organizer: draft.organizer,
    dateLabel,
    location: draft.location,
    locationAddress: draft.locationAddress,
    lat: draft.locationLat,
    lng: draft.locationLng,
    mapsUrl: draft.locationMapsUrl,
    coverUri: draft.coverUri,
    roleLabel: role?.label,
    roleCode: role?.code ?? draft.previewRoleCode,
  };

  const title = draft.title || draft.categoryLabel;
  const publicUrl = 'https://invora.app/e/preview';

  function handlePreviewAction(
    key: 'preview' | 'download' | 'share' | 'edit' | 'regenerate' | 'duplicate',
  ) {
    switch (key) {
      case 'preview':
        setFullscreen(true);
        break;
      case 'download':
        Alert.alert(
          'Téléchargement',
          'Disponible après publication dans le Studio (Mother Card → Supports).',
        );
        break;
      case 'share':
        void shareSupportAsset(title, supportShareMessage(title, activeTab, publicUrl), publicUrl);
        break;
      case 'edit':
      case 'regenerate':
        router.push(createStepRoute('variant'));
        break;
      case 'duplicate':
        setCopyKinds((prev) => (prev.includes(activeTab) ? prev : [...prev, activeTab]));
        Alert.alert('Copie créée', `Variante modifiable de ${activeTab} — l’original reste intact.`);
        break;
      default:
        break;
    }
  }

  return (
    <Screen scroll>
      <CreateStepHeader
        stepKey="preview"
        title="Vos supports"
        subtitle="Prévisualisez, partagez, dupliquez — téléchargement HD après publication."
      />

      <PreviewTabBar active={activeTab} onChange={setActiveTab} />

      <FadeInView key={activeTab}>
        <PressableClean onPress={() => setFullscreen(true)}>
          <LiveSupportRender {...renderProps} />
        </PressableClean>
        <Text style={styles.zoomHint}>Appuyez pour agrandir</Text>
        <SupportAssetActions onAction={handlePreviewAction} />
      </FadeInView>

      {copyKinds.length > 0 ? (
        <>
          <Text style={styles.roleSection}>Copies modifiables</Text>
          {copyKinds.map((kind) => (
            <Text key={kind} style={styles.copyLine}>
              {kind} (copie) — modifiez via Variante sans toucher l’original
            </Text>
          ))}
        </>
      ) : null}

      {activeRoles.length > 1 ? (
        <>
          <Text style={styles.roleSection}>Versions par rôle</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {activeRoles.map((r) => (
              <PressableClean
                key={r.code}
                style={[styles.roleChip, draft.previewRoleCode === r.code && styles.roleChipActive]}
                onPress={() => updateDraft({ previewRoleCode: r.code })}
              >
                <Text style={styles.roleChipTxt}>{r.label}</Text>
              </PressableClean>
            ))}
          </ScrollView>
        </>
      ) : null}

      <CtaButton
        label="Créer la Mother Card"
        onPress={() => router.push(createStepRoute('publish'))}
        style={{ marginTop: spacing.md }}
      />

      <Modal visible={fullscreen} animationType="fade" transparent>
        <View style={styles.modalBg}>
          <PressableClean style={styles.modalClose} onPress={() => setFullscreen(false)}>
            <Text style={styles.modalCloseTxt}>Fermer</Text>
          </PressableClean>
          <View style={styles.modalContent}>
            <LiveSupportRender {...renderProps} />
            <SupportAssetActions onAction={handlePreviewAction} />
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger, fontFamily: fonts.sans, marginBottom: spacing.md },
  zoomHint: {
    textAlign: 'center',
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  roleSection: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.xs,
  },
  roleChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
    marginBottom: spacing.md,
  },
  roleChipActive: { borderColor: colors.foreground, backgroundColor: colors.card },
  roleChipTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.foreground },
  copyLine: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    marginBottom: spacing.xs,
  },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    padding: spacing.md,
  },
  modalClose: { alignSelf: 'flex-end', marginBottom: spacing.md },
  modalCloseTxt: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  modalContent: { transform: [{ scale: 1.05 }] },
});
