import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { LiveSupportRender } from '@/components/create/LiveSupportRender';
import { FadeInView } from '@/components/public/landing/FadeInView';
import type { ExperienceCreateDraft } from '@/types/experience-create';
import { participantTotals } from '@/lib/access-types';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { universeForCategory } from '@/lib/category-universe';
import { accentBarHeightForVariant, titleFontForVariant, qrSizeForVariant } from '@/lib/variant-preview-style';
import { variantDna } from '@/lib/variant-dna';
import { colors, fonts, radius, spacing } from '@/constants/theme';

type Props = {
  draft: ExperienceCreateDraft;
  amountLabel?: string;
};

export function MotherCardVisual({ draft, amountLabel }: Props) {
  const variant = draft.selectedVariant;
  const universe = universeForCategory(draft.categorySlug);
  const totals = participantTotals(draft.participantRoles);
  const loc = draft.locationAddress || draft.location;
  const accent = variant?.palette.accent ?? universe.accent;
  const dna = variant ? variantDna(variant) : null;
  const titleFont = titleFontForVariant(variant);
  const barHeight = accentBarHeightForVariant(variant);
  const qrSize = qrSizeForVariant(variant);
  const showStats = totals.total > 0;

  return (
    <FadeInView>
      <View style={styles.shell}>
        <LinearGradient
          colors={[variant?.palette.primary ?? '#0C0A09', '#000000', `${accent}33`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={[styles.accentBar, { backgroundColor: accent, height: barHeight }]} />
          {draft.coverUri ? (
            <Image source={{ uri: draft.coverUri }} style={styles.cover} />
          ) : (
            <View style={[styles.cover, styles.coverFallback]}>
              <Ionicons name="sparkles" size={28} color={accent} />
            </View>
          )}

          <View style={styles.body}>
            <Text style={[styles.eyebrow, { color: accent }]}>
              MOTHER CARD · {dna?.mood?.toUpperCase() ?? universe.label.toUpperCase()}
            </Text>
            <Text style={[styles.title, { fontFamily: titleFont }]} numberOfLines={2}>
              {draft.title || 'Votre univers'}
            </Text>
            <Text style={styles.meta}>{draft.date} · {draft.time}</Text>
            <Text style={styles.meta} numberOfLines={1}>{loc || 'Lieu à définir'}</Text>

            {showStats ? (
              <View style={styles.stats}>
                <Stat icon="people-outline" label="Participants" value={`${totals.total}`} accent={accent} />
                <Stat icon="color-palette-outline" label="Style" value={variant?.label ?? '—'} accent={accent} />
                {amountLabel ? (
                  <Stat icon="wallet-outline" label="Estimation" value={amountLabel} accent={accent} />
                ) : null}
              </View>
            ) : null}

            <View style={styles.qrRow}>
              <View style={styles.qrBox}>
                <QRCode value={`invora://mother-card/preview`} size={qrSize} color="#111" backgroundColor="#FFF" />
              </View>
              <View style={styles.qrCopy}>
                <Text style={styles.qrTitle}>QR univers</Text>
                <Text style={styles.qrSub}>Hub · Wallet · Scanner · Supports</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {variant ? (
          <View style={styles.preview}>
            <LiveSupportRender
              kind="affiche"
              variant={variant}
              categorySlug={draft.categorySlug as CreativeCategorySlug | undefined}
              subStyleId={draft.selectedSubStyleId || null}
              title={draft.title || 'Aperçu'}
              subtitle={draft.subtitle}
              dateLabel={`${draft.date} ${draft.time}`}
              location={loc}
              coverUri={draft.coverUri}
              compact
            />
          </View>
        ) : null}
      </View>
    </FadeInView>
  );
}

function Stat({
  icon,
  label,
  value,
  accent,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={14} color={accent} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { gap: spacing.md, marginBottom: spacing.md },
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  accentBar: { height: 3, width: '100%' },
  cover: { width: '100%', height: 140 },
  coverFallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.06)' },
  body: { padding: spacing.md },
  eyebrow: { fontSize: 9, letterSpacing: 2, fontFamily: fonts.sansMedium },
  title: { marginTop: 6, fontFamily: fonts.serif, fontSize: 22, color: '#FAFAFA' },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  stats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  stat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: radius.sm, padding: spacing.sm },
  statLabel: { marginTop: 4, fontSize: 9, color: 'rgba(255,255,255,0.55)', fontFamily: fonts.sans },
  statValue: { marginTop: 2, fontSize: 12, color: '#FFF', fontFamily: fonts.sansSemiBold },
  qrRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  qrBox: { padding: 6, backgroundColor: '#FFF', borderRadius: 8 },
  qrCopy: { flex: 1 },
  qrTitle: { fontFamily: fonts.sansSemiBold, fontSize: 13, color: '#FFF' },
  qrSub: { marginTop: 2, fontFamily: fonts.sans, fontSize: 11, color: 'rgba(255,255,255,0.6)' },
  preview: { borderRadius: radius.md, overflow: 'hidden' },
});
