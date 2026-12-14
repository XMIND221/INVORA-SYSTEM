/**
 * Hub Cartes sociales — l’affiche de l’événement en 3 formats à télécharger et publier.
 * Affiche verre INVORA, sans code QR.
 */
import { useRef, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { GlassPosterStage, type GlassPosterHandle } from '@/components/glass/GlassPosterStage';
import { SocialPalettePicker } from '@/components/glass/SocialPalettePicker';
import type { Format } from '@/components/glass/GlassPoster';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { PressableClean } from '@/components/PressableClean';
import type { SocialPaletteId } from '@/lib/glass/social-palette';
import { feedback } from '@/lib/feedback';
import { hapticLight, hapticSuccess } from '@/lib/haptics';
import { findGlassType, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import type { MockEvent } from '@/lib/invora-mock';
import { shareMotherCardInvitation } from '@/lib/mother-card-share';
import { downloadPosterImage } from '@/lib/poster-download';
import { CREATIVE_CATEGORIES } from '@/lib/creative-categories';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type PosterFormat = {
  id: Format;
  label: string;
  ratio: string;
  uses: string;
  /** Proportions de la vignette (largeur / hauteur). */
  shape: [number, number];
  maxHeight: number;
};

/** Les 3 formats de l’affiche. */
const POSTER_FORMATS: PosterFormat[] = [
  { id: 'story', label: 'Story', ratio: '9:16', uses: 'Statut WhatsApp · Story Instagram · TikTok', shape: [9, 16], maxHeight: 460 },
  { id: 'post', label: 'Publication', ratio: '4:5', uses: 'Fil Instagram · Facebook', shape: [4, 5], maxHeight: 400 },
  { id: 'lien', label: 'Bannière', ratio: 'Paysage', uses: 'Aperçu de lien · X · LinkedIn', shape: [16, 9], maxHeight: 240 },
];

const GOLD = '#9D88E6';
const NIGHT = '#0B0E13';
const CREAM = 'rgba(255,248,238,';

type Props = {
  event: MockEvent;
  coverUri?: string | null;
  eventSlug?: string;
  categorySlug?: string | null;
};

function eventPhoto(coverUri?: string | null, eventCover?: string | null): string | undefined {
  const next = coverUri?.trim() || eventCover?.trim();
  if (!next) return undefined;
  if (/invora-glass|cartes-glass|rideau-|mother-/i.test(next)) return undefined;
  return next;
}

export function EventSocialCardsBlock({ event, coverUri, eventSlug, categorySlug }: Props) {
  useTheme();
  const posterRef = useRef<GlassPosterHandle | null>(null);
  const [busy, setBusy] = useState<'download' | 'share' | null>(null);
  const [paletteId, setPaletteId] = useState<SocialPaletteId>('auto');
  const [stageW, setStageW] = useState(0);
  const [formatId, setFormatId] = useState<Format>('story');
  const current = POSTER_FORMATS.find((f) => f.id === formatId) ?? POSTER_FORMATS[0]!;

  const typeLabel =
    CREATIVE_CATEGORIES.find((c) => c.slug === (categorySlug || event.category))?.label || event.category;
  const typeId = resolveGlassTypeId(categorySlug || event.category, typeLabel);
  const familyId = findGlassType(typeId).fam.id;
  const date = event.startsAt?.slice(0, 10) || '';
  const heure = event.startsAt && event.startsAt.length >= 16 ? event.startsAt.slice(11, 16) : '';
  const fileName = `${event.title || 'evenement'}-${current.label}-${current.ratio}`;

  async function capture(): Promise<string> {
    const uri = await posterRef.current?.capture();
    if (!uri) throw new Error('Affiche indisponible, réessayez.');
    return uri;
  }

  async function onDownload() {
    if (busy) return;
    hapticLight();
    setBusy('download');
    try {
      const result = await downloadPosterImage(await capture(), fileName);
      if (result !== 'sheet') {
        hapticSuccess();
        feedback.success(
          result === 'gallery' ? `Affiche ${current.label} enregistrée dans vos photos` : `Affiche ${current.label} téléchargée`,
        );
      }
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Téléchargement impossible');
    } finally {
      setBusy(null);
    }
  }

  async function onShare() {
    if (busy) return;
    hapticLight();
    setBusy('share');
    try {
      await shareMotherCardInvitation({
        imageUri: await capture(),
        message: `${event.title}${event.location ? ` — ${event.location}` : ''}`,
        title: `${event.title} — ${current.label}`,
        channel: 'native',
      });
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Partage impossible');
    } finally {
      setBusy(null);
    }
  }

  return (
    <View style={styles.root}>
      <View style={styles.console}>
        <View style={styles.consoleHead}>
          <View style={styles.brand}>
            <Image source={INVORA_BRAND.symbole} style={styles.brandMark} resizeMode="contain" />
            <Text style={styles.brandTxt}>Affiche de l’événement</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillTxt}>3 FORMATS</Text>
          </View>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {event.title || 'Votre événement'}
        </Text>
        <Text style={styles.hint}>Choisissez un format, téléchargez l’affiche et publiez-la sur vos réseaux.</Text>

        <View style={styles.formats}>
          {POSTER_FORMATS.map((f) => {
            const on = f.id === formatId;
            const k = 26 / Math.max(f.shape[0], f.shape[1]);
            return (
              <PressableClean
                key={f.id}
                style={[styles.format, on && styles.formatOn]}
                onPress={() => {
                  if (on) return;
                  hapticLight();
                  setFormatId(f.id);
                }}
                pressedOpacity={0.88}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${f.label} ${f.ratio}`}
              >
                <View style={styles.shapeBox}>
                  <View
                    style={[
                      styles.shape,
                      { width: f.shape[0] * k, height: f.shape[1] * k },
                      on && styles.shapeOn,
                    ]}
                  />
                </View>
                <Text style={[styles.formatLabel, on && styles.formatLabelOn]}>{f.label}</Text>
                <Text style={[styles.formatRatio, on && styles.formatRatioOn]}>{f.ratio}</Text>
              </PressableClean>
            );
          })}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHead}>
          <Text style={styles.cardKicker}>
            {current.label} · {current.ratio}
          </Text>
          <Text style={styles.cardUses} numberOfLines={1}>
            {current.uses}
          </Text>
        </View>

        <View
          style={styles.stage}
          onLayout={(e) => {
            const next = Math.round(e.nativeEvent.layout.width) - 24;
            if (next > 0 && next !== stageW) setStageW(next);
          }}
        >
          {stageW > 0 ? (
            <GlassPosterStage
              key={formatId}
              ref={posterRef}
              typeId={typeId}
              format={current.id}
              paletteId={paletteId}
              maxWidth={stageW}
              maxHeight={current.maxHeight}
              event={{
                titre: event.title,
                organisateur: '',
                date,
                heure,
                lieu: event.location?.trim() || '',
                slug: eventSlug?.trim() || event.id,
                photo: eventPhoto(coverUri, event.coverUrl),
              }}
            />
          ) : null}
        </View>

        <SocialPalettePicker familyId={familyId} value={paletteId} onChange={setPaletteId} />
      </View>

      <View style={styles.actions}>
        <PressableClean
          style={[styles.btn, styles.btnGold, busy !== null && styles.btnDim]}
          onPress={() => void onDownload()}
          disabled={busy !== null}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={`Télécharger l’affiche ${current.label}`}
        >
          {busy === 'download' ? (
            <ActivityIndicator size="small" color={NIGHT} />
          ) : (
            <InvoraIon name="download-outline" size={19} color={NIGHT} />
          )}
          <Text style={styles.btnGoldTxt}>Télécharger</Text>
        </PressableClean>
        <PressableClean
          style={[styles.btn, styles.btnDark, busy !== null && styles.btnDim]}
          onPress={() => void onShare()}
          disabled={busy !== null}
          pressedOpacity={0.9}
          accessibilityRole="button"
          accessibilityLabel={`Publier l’affiche ${current.label}`}
        >
          {busy === 'share' ? (
            <ActivityIndicator size="small" color={GOLD} />
          ) : (
            <InvoraIon name="share-social-outline" size={19} color={GOLD} />
          )}
          <Text style={styles.btnDarkTxt}>Publier</Text>
        </PressableClean>
      </View>
      <Text style={styles.foot}>Image PNG haute définition · sans code QR.</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: { gap: spacing.md },
  console: {
    gap: 10,
    padding: 18,
    borderRadius: 26,
    backgroundColor: NIGHT,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.34)',
  },
  consoleHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  brandMark: { width: 20, height: 20 },
  brandTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: GOLD,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.4)',
    backgroundColor: 'rgba(157,136,230,0.12)',
  },
  pillTxt: { fontFamily: fonts.monoSemiBold, fontSize: 10, letterSpacing: 1, color: GOLD },
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 33,
    letterSpacing: -0.6,
    color: `${CREAM}0.97)`,
    marginTop: 4,
  },
  hint: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18, color: `${CREAM}0.66)` },
  formats: { flexDirection: 'row', gap: 8, marginTop: 6 },
  format: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,248,238,0.1)',
    backgroundColor: 'rgba(255,248,238,0.04)',
  },
  formatOn: { borderColor: GOLD, backgroundColor: 'rgba(157,136,230,0.14)' },
  shapeBox: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  shape: {
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: 'rgba(255,248,238,0.45)',
  },
  shapeOn: { borderColor: GOLD, backgroundColor: 'rgba(157,136,230,0.25)' },
  formatLabel: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: `${CREAM}0.8)` },
  formatLabelOn: { color: `${CREAM}0.98)` },
  formatRatio: { fontFamily: fonts.monoMedium, fontSize: 10, letterSpacing: 0.6, color: `${CREAM}0.45)` },
  formatRatioOn: { color: GOLD },
  card: {
    gap: 12,
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.26)',
  },
  cardHead: { gap: 2 },
  cardKicker: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textPrimary,
  },
  cardUses: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary },
  stage: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 18,
    backgroundColor: NIGHT,
  },
  actions: { flexDirection: 'row', gap: 10 },
  btn: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnGold: { backgroundColor: GOLD },
  btnDark: { backgroundColor: NIGHT, borderWidth: 1, borderColor: 'rgba(157,136,230,0.4)' },
  btnDim: { opacity: 0.7 },
  btnGoldTxt: { fontFamily: fonts.sansBold, fontSize: 15, color: NIGHT },
  btnDarkTxt: { fontFamily: fonts.sansBold, fontSize: 15, color: GOLD },
  foot: { fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary, textAlign: 'center', marginTop: -4 },
}));
