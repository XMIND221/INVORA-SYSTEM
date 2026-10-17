/** Cartes sociales Glass — hideQr: true showQr={false} (aucun QR sur l’affiche). */
import { useRef, useState } from 'react';
import { ScrollView, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { GlassPosterStage, glassPosterFrame, type GlassPosterHandle } from '@/components/glass/GlassPosterStage';
import { SocialPalettePicker } from '@/components/glass/SocialPalettePicker';
import type { Format } from '@/components/glass/GlassPoster';
import type { SocialPaletteId } from '@/lib/glass/social-palette';
import { VenueSocialNetworkMark } from '@/components/professional/VenueSocialNetworkMark';
import { Ionicons } from '@expo/vector-icons';
import type { VenueSocialNetworkId } from '@/lib/venue-social-constellations';
import { CtaButton } from '@/components/ux/CtaButton';
import { SectionEyebrow } from '@/components/ux/SectionEyebrow';
import { feedback } from '@/lib/feedback';
import { hapticLight } from '@/lib/haptics';
import { findGlassType, resolveGlassTypeId } from '@/lib/glass/resolve-type';
import type { MockEvent } from '@/lib/invora-mock';
import { shareMotherCardInvitation } from '@/lib/mother-card-share';
import { CREATIVE_CATEGORIES } from '@/lib/creative-categories';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

/** Formats du pack Glass. Le story mobile 9:16 sert WhatsApp, TikTok, Snapchat et les stories. */
const SHARE_FORMATS: {
  id: string;
  label: string;
  detail: string;
  format: Format;
  mark: VenueSocialNetworkId | null;
}[] = [
  { id: 'ig-story', label: 'Instagram', detail: 'Story · 9:16', format: 'story', mark: 'instagram-story' },
  { id: 'ig-feed', label: 'Instagram', detail: 'Fil · 4:5', format: 'post', mark: 'instagram-story' },
  { id: 'facebook', label: 'Facebook', detail: 'Post · 4:5', format: 'post', mark: 'facebook-og' },
  { id: 'whatsapp', label: 'WhatsApp', detail: 'Statut · 9:16', format: 'story', mark: 'whatsapp-status' },
  { id: 'tiktok', label: 'TikTok', detail: '9:16', format: 'story', mark: 'tiktok-sequence' },
  { id: 'snapchat', label: 'Snapchat', detail: 'Story · 9:16', format: 'story', mark: 'snapchat-story' },
  { id: 'lien', label: 'Lien', detail: 'Aperçu large', format: 'lien', mark: null },
];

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
  const cardRefs = useRef<(GlassPosterHandle | null)[]>([]);
  const [busy, setBusy] = useState(false);
  const [paletteId, setPaletteId] = useState<SocialPaletteId>('auto');
  const [pageW, setPageW] = useState(0);
  const [index, setIndex] = useState(0);
  const share = SHARE_FORMATS[index] ?? SHARE_FORMATS[0]!;
  const cardW = pageW > 0 ? Math.round(pageW * 0.84) : 280;
  const typeLabel =
    CREATIVE_CATEGORIES.find((c) => c.slug === (categorySlug || event.category))?.label ||
    event.category;
  const typeId = resolveGlassTypeId(categorySlug || event.category, typeLabel);
  const familyId = findGlassType(typeId).fam.id;
  const date = event.startsAt?.slice(0, 10) || '';
  const heure = event.startsAt && event.startsAt.length >= 16 ? event.startsAt.slice(11, 16) : '';

  async function onShare() {
    if (busy) return;
    hapticLight();
    setBusy(true);
    try {
      const uri = await cardRefs.current[index]?.capture();
      if (!uri) throw new Error('Capture impossible.');
      await shareMotherCardInvitation({
        imageUri: uri,
        message: `${event.title}${event.location ? ` — ${event.location}` : ''}`,
        title: `${event.title} — ${share.label}`,
        channel: 'native',
      });
    } catch (e) {
      feedback.error(e instanceof Error ? e.message : 'Partage impossible');
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={styles.wrap}>
      <SectionEyebrow mono>Partager</SectionEyebrow>
      <Text style={styles.hint}>
        Glisse sur le côté. Affiche verre INVORA — mobile 9:16, fil et aperçu de lien. Instagram, Facebook, WhatsApp, TikTok, Snapchat. Sans code QR.
      </Text>
      <SocialPalettePicker familyId={familyId} value={paletteId} onChange={setPaletteId} />
      <View
        onLayout={(e) => {
          const next = Math.round(e.nativeEvent.layout.width);
          if (next > 0 && next !== pageW) setPageW(next);
        }}
      >
        <ScrollView
          horizontal
          pagingEnabled={false}
          snapToInterval={cardW + 12}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.rail}
          onMomentumScrollEnd={(e: NativeSyntheticEvent<NativeScrollEvent>) => {
            const next = Math.round(e.nativeEvent.contentOffset.x / (cardW + 12));
            const clamped = Math.max(0, Math.min(SHARE_FORMATS.length - 1, next));
            if (clamped !== index) {
              hapticLight();
              setIndex(clamped);
            }
          }}
        >
          {SHARE_FORMATS.map((item, i) => {
            const maxHeight = item.format === 'lien' ? 210 : item.format === 'post' ? 360 : 440;
            const frame = glassPosterFrame(item.format, cardW, maxHeight);
            return (
            <View key={item.id} style={[styles.page, { width: cardW }]}>
              <View style={styles.pageHead}>
                {item.mark ? (
                  <VenueSocialNetworkMark id={item.mark} size={32} />
                ) : (
                  <View style={styles.linkMark}>
                    <Ionicons name="link" size={18} color={colors.textPrimary} />
                  </View>
                )}
                <View style={styles.pageCopy}>
                  <Text style={styles.formatLabel}>{item.label}</Text>
                  <Text style={styles.formatDetail}>{item.detail}</Text>
                </View>
              </View>
              {i === index ? (
                <GlassPosterStage
                  ref={(node) => {
                    cardRefs.current[i] = node;
                  }}
                  typeId={typeId}
                  format={item.format}
                  paletteId={paletteId}
                  maxWidth={cardW}
                  maxHeight={maxHeight}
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
              ) : (
                <View style={{ width: frame.width, height: frame.height }} />
              )}
            </View>
            );
          })}
        </ScrollView>
      </View>
      <View style={styles.dots}>
        {SHARE_FORMATS.map((item, i) => (
          <View key={item.id} style={[styles.dot, i === index && styles.dotOn]} />
        ))}
      </View>
      <CtaButton
        label={busy ? 'Préparation…' : `Partager · ${share.label}`}
        variant="secondary"
        onPress={() => void onShare()}
        loading={busy}
        disabled={busy}
      />
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: -4,
  },
  rail: {
    gap: 12,
    paddingRight: 28,
  },
  page: {
    alignItems: 'center',
    gap: 4,
  },
  pageHead: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    gap: 10,
    marginBottom: 4,
  },
  pageCopy: {
    flex: 1,
    minWidth: 0,
  },
  linkMark: {
    width: 32,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formatLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 14,
    color: colors.textPrimary,
  },
  formatDetail: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.textSecondary,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
  },
  dotOn: {
    width: 16,
    backgroundColor: colors.foreground,
  },
}));
