import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, ScrollView, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Image } from 'expo-image';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { CreateGlassInvitationPreview } from '@/components/create/CreateGlassInvitationPreview';
import { POSTER_STYLES, type PosterStyleId } from '@/components/glass/AfficheTemplates';
import { colors, fonts, radius } from '@/constants/theme';
import type { ExperienceCreateDraft } from '@/types/experience-create';

/** Courte description de chaque style (sous le nom). */
const STYLE_HINT: Record<PosterStyleId, string> = {
  signature: 'Décor INVORA de votre famille d’événement',
  'faire-part': 'Papier crème, double filet, tirage photo',
  couverture: 'Photo pleine page, titre façon magazine',
  polaroid: 'Photo instantanée posée sur papier',
  suisse: 'Grande typographie, grille éditoriale',
  billet: 'Ticket détachable avec talon',
  carton: 'Carte imprimée, infos entre filets',
  'grand-chiffre': 'La date en très grand',
  diptyque: 'Moitié photo, moitié papier',
  cadre: 'Fond sombre, photo encadrée d’or',
};

const STAGE_BG = '#0E1014';
const POSTER_H = 470;

type Props = {
  draft: ExperienceCreateDraft;
  previewDraft: ExperienceCreateDraft;
  coverUri: string;
  value: PosterStyleId;
  onChange: (id: PosterStyleId) => void;
  customCover: boolean;
  canRestorePack: boolean;
  picking: boolean;
  onPick: (source: 'library' | 'camera') => void;
  onRestorePack: () => void;
  onPanPhoto: (x: number, y: number) => void;
  onPanActiveChange: (active: boolean) => void;
};

/**
 * Étape 4 « Votre affiche » : carrousel des 10 affiches (une seule dessinée
 * à la fois de part et d’autre), puces de style, panneau photo.
 */
export function AfficheStepWorkspace({
  draft,
  previewDraft,
  coverUri,
  value,
  onChange,
  customCover,
  canRestorePack,
  picking,
  onPick,
  onRestorePack,
  onPanPhoto,
  onPanActiveChange,
}: Props) {
  const [w, setW] = useState(0);
  const [reframe, setReframe] = useState(false);
  const list = useRef<FlatList<(typeof POSTER_STYLES)[number]>>(null);
  const chips = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const index = Math.max(0, POSTER_STYLES.findIndex((s) => s.id === value));
  const current = POSTER_STYLES[index]!;

  useEffect(() => {
    if (!customCover) setReframe(false);
  }, [customCover]);

  const goTo = useCallback(
    (i: number, animated = true) => {
      const clamped = Math.max(0, Math.min(POSTER_STYLES.length - 1, i));
      onChange(POSTER_STYLES[clamped]!.id);
      if (w) list.current?.scrollToOffset({ offset: clamped * w, animated });
      chips.current?.scrollTo({ x: Math.max(0, clamped * 96 - 120), animated });
    },
    [onChange, w],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const nw = Math.round(e.nativeEvent.layout.width);
    if (nw && nw !== w) setW(nw);
  };

  // Recaler la position au premier rendu (style déjà choisi).
  useEffect(() => {
    if (w) list.current?.scrollToOffset({ offset: index * w, animated: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!w) return;
    const x = e.nativeEvent.contentOffset.x;
    const i = Math.round(x / w);
    // Change d’affiche quand la page est posée (marche aussi sur le web).
    if (i !== index && Math.abs(x - i * w) < 6) {
      onChange(POSTER_STYLES[Math.max(0, Math.min(POSTER_STYLES.length - 1, i))]!.id);
      chips.current?.scrollTo({ x: Math.max(0, i * 96 - 120), animated: true });
    }
  };

  const photoLabel = customCover ? 'Votre photo' : 'Photo d’exemple du pack';

  return (
    <View style={{ gap: 16 }}>
      {/* ── Scène : carrousel des affiches ─────────────────── */}
      <View style={{ borderRadius: radius.xl, backgroundColor: STAGE_BG, overflow: 'hidden' }} onLayout={onLayout}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: 14 }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={{ fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 1.6, color: '#B9A6F7' }}>
              {String(index + 1).padStart(2, '0')} / {POSTER_STYLES.length}
            </Text>
            <Text style={{ marginTop: 2, fontFamily: fonts.displaySemiBold, fontSize: 18, color: '#F6F3EC' }}>{current.label}</Text>
            <Text numberOfLines={1} style={{ fontFamily: fonts.sans, fontSize: 12, color: '#9A968E' }}>
              {STYLE_HINT[current.id]}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {([[-1, 'chevron-back'], [1, 'chevron-forward']] as const).map(([d, icon]) => {
              const off = (d < 0 && index === 0) || (d > 0 && index === POSTER_STYLES.length - 1);
              return (
                <PressableClean
                  key={icon}
                  onPress={() => goTo(index + d)}
                  disabled={off}
                  accessibilityRole="button"
                  accessibilityLabel={d < 0 ? 'Affiche précédente' : 'Affiche suivante'}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    opacity: off ? 0.35 : 1,
                  }}
                >
                  <InvoraIon name={icon} size={18} color="#F6F3EC" />
                </PressableClean>
              );
            })}
          </View>
        </View>

        {w ? (
          <FlatList
            ref={list}
            data={POSTER_STYLES}
            keyExtractor={(s) => s.id}
            horizontal
            pagingEnabled
            scrollEnabled={!reframe}
            showsHorizontalScrollIndicator={false}
            initialNumToRender={1}
            maxToRenderPerBatch={1}
            windowSize={3}
            getItemLayout={(_, i) => ({ length: w, offset: w * i, index: i })}
            onScroll={onScroll}
            scrollEventThrottle={32}
            style={{ marginTop: 12 }}
            renderItem={({ item, index: i }) => (
              <View style={{ width: w, height: POSTER_H + 8, alignItems: 'center' }}>
                {Math.abs(i - index) <= 1 ? (
                  <CreateGlassInvitationPreview
                    draft={previewDraft}
                    coverUri={coverUri}
                    maxHeight={POSTER_H}
                    posterStyle={item.id}
                    onPanPhoto={reframe && i === index ? onPanPhoto : undefined}
                    onPanActiveChange={onPanActiveChange}
                  />
                ) : null}
              </View>
            )}
          />
        ) : (
          <View style={{ height: POSTER_H + 20 }} />
        )}

        {/* Points */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, paddingVertical: 14 }}>
          {POSTER_STYLES.map((s, i) => (
            <View
              key={s.id}
              style={{
                width: i === index ? 18 : 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === index ? '#CFC3FA' : 'rgba(255,255,255,0.22)',
              }}
            />
          ))}
        </View>
      </View>

      {/* ── Puces de style ─────────────────────────────────── */}
      <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {POSTER_STYLES.map((s, i) => {
          const on = i === index;
          return (
            <PressableClean
              key={s.id}
              onPress={() => goTo(i)}
              accessibilityRole="button"
              accessibilityLabel={`Affiche ${s.label}`}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: on ? colors.foreground : colors.border,
                backgroundColor: on ? colors.foreground : 'transparent',
              }}
            >
              <Text style={{ fontFamily: on ? fonts.sansSemiBold : fonts.sansMedium, fontSize: 13, color: on ? colors.background : colors.foreground }}>
                {s.label}
              </Text>
            </PressableClean>
          );
        })}
      </ScrollView>

      {/* ── Photo ──────────────────────────────────────────── */}
      <View
        style={{
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          padding: 12,
          gap: 12,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 52, height: 52, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.border }}>
            {coverUri ? <Image source={{ uri: coverUri }} contentFit="cover" style={{ width: '100%', height: '100%' }} /> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground }}>{photoLabel}</Text>
            <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground }}>
              {customCover ? 'Elle s’adapte aux 10 affiches' : 'Mettez la vôtre : elle s’adapte aux 10 affiches'}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
          <PhotoBtn icon="image-outline" label={picking ? 'Chargement…' : 'Galerie'} onPress={() => onPick('library')} disabled={picking} />
          <PhotoBtn icon="camera-outline" label="Caméra" onPress={() => onPick('camera')} disabled={picking} />
          {customCover ? (
            <PhotoBtn
              icon="move-outline"
              label={reframe ? 'Terminer' : 'Recadrer'}
              active={reframe}
              onPress={() => setReframe((r) => !r)}
            />
          ) : null}
          {canRestorePack ? <PhotoBtn icon="refresh-outline" label="Photo d’exemple" onPress={onRestorePack} /> : null}
        </View>
        {reframe ? (
          <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground }}>
            Glissez la photo sur l’affiche pour la placer, puis touchez « Terminer ».
          </Text>
        ) : null}
      </View>
      {draft.categoryLabel ? (
        <Text style={{ textAlign: 'center', fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground }}>
          Affiches pensées pour « {draft.categoryLabel} » · signées INVORA
        </Text>
      ) : null}
    </View>
  );
}

function PhotoBtn({
  icon,
  label,
  onPress,
  disabled,
  active,
}: {
  icon: React.ComponentProps<typeof InvoraIon>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <PressableClean
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 12,
        paddingVertical: 9,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.border,
        backgroundColor: active ? colors.accentSubtle : colors.background,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <InvoraIon name={icon} size={16} color={active ? colors.accentText : colors.foreground} />
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: active ? colors.accentText : colors.foreground }}>{label}</Text>
    </PressableClean>
  );
}
