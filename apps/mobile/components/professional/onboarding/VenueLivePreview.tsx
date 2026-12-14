/**
 * Aperçu en direct de la fiche établissement telle que le visiteur la verra
 * dans Explorer. Ne montre que ce que l'établissement a saisi — jamais de
 * donnée inventée : les zones vides restent des emplacements fantômes.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { Image, StyleSheet, Text, View } from 'react-native';
import { InvoraIon, type InvoraIonName } from '@/components/invora/IconSymbol';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { LUX } from './OnboardingKit';

type Props = {
  name: string;
  typeLabel: string;
  typeIcon: InvoraIonName;
  city: string;
  country: string;
  description: string;
  logoUri: string;
  hasWebsite: boolean;
  hasInstagram: boolean;
  hasFacebook: boolean;
  /** Version réduite (étapes de vérification). */
  compact?: boolean;
};

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '';
  const letters = words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[words.length - 1][0];
  return letters.toUpperCase();
}

export function VenueLivePreview({
  name,
  typeLabel,
  typeIcon,
  city,
  country,
  description,
  logoUri,
  hasWebsite,
  hasInstagram,
  hasFacebook,
  compact,
}: Props) {
  useTheme();
  const shownName = name.trim();
  const place = [city.trim(), country.trim()].filter(Boolean).join(' · ');
  const mono = initials(shownName);
  const links: InvoraIonName[] = [
    ...(hasWebsite ? (['globe-outline'] as const) : []),
    ...(hasInstagram ? (['logo-instagram'] as const) : []),
    ...(hasFacebook ? (['logo-facebook'] as const) : []),
  ];

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <LinearGradient
        colors={[colors.surfaceElevated, colors.surface, colors.bgSecondary]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.glow} pointerEvents="none" />

      <View style={styles.topRow}>
        <View style={styles.livePill}>
          <View style={styles.liveDot} />
          <Text style={styles.liveTxt}>APERÇU VISITEUR</Text>
        </View>
        <View style={styles.typePill}>
          <InvoraIon name={typeIcon} size={11} color={LUX.gold} />
          <Text style={styles.typeTxt} numberOfLines={1}>
            {typeLabel}
          </Text>
        </View>
      </View>

      <View style={styles.identity}>
        <View style={[styles.logo, compact && styles.logoCompact]}>
          {logoUri ? (
            <Image source={{ uri: logoUri }} style={styles.logoImg} resizeMode="cover" />
          ) : mono ? (
            <Text style={styles.mono}>{mono}</Text>
          ) : (
            <InvoraIon name="image-outline" size={18} color={colors.accentText} />
          )}
        </View>
        <View style={styles.identityCopy}>
          <Text style={[styles.name, !shownName && styles.ghost]} numberOfLines={2}>
            {shownName || 'Le nom de votre lieu'}
          </Text>
          <View style={styles.placeRow}>
            <InvoraIon name="location-outline" size={12} color={place ? LUX.gold : LUX.faint} />
            <Text style={[styles.place, !place && styles.ghost]} numberOfLines={1}>
              {place || 'Ville'}
            </Text>
          </View>
        </View>
      </View>

      {!compact ? (
        <Text style={[styles.desc, !description.trim() && styles.ghostDesc]} numberOfLines={2}>
          {description.trim() || 'Votre phrase d’accroche apparaîtra ici.'}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.verified}>
          <InvoraIon name="shield-checkmark-outline" size={12} color={LUX.muted} />
          <Text style={styles.verifiedTxt}>Visible après validation INVORA</Text>
        </View>
        {links.length > 0 ? (
          <View style={styles.links}>
            {links.map((l) => (
              <InvoraIon key={l} name={l} size={13} color={LUX.gold} />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    borderRadius: 22,
    overflow: 'hidden',
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardCompact: { padding: 13, gap: 10 },
  glow: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.accentSubtle,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  livePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.scrim,
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: LUX.ok },
  liveTxt: { fontFamily: fonts.monoSemiBold, fontSize: 9.5, letterSpacing: 1.4, color: LUX.ivory },
  typePill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.accentSubtle,
  },
  typeTxt: { flexShrink: 1, fontFamily: fonts.sansSemiBold, fontSize: 11, color: LUX.gold },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.scrim,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  logoCompact: { width: 46, height: 46, borderRadius: 14 },
  logoImg: { width: '100%', height: '100%' },
  mono: { fontFamily: fonts.displaySemiBold, fontSize: 20, color: LUX.gold },
  identityCopy: { flex: 1, gap: 4 },
  name: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 21,
    lineHeight: 25,
    letterSpacing: -0.3,
    color: LUX.ivory,
  },
  ghost: { color: LUX.faint },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  place: { flexShrink: 1, fontFamily: fonts.sansMedium, fontSize: 12.5, color: colors.textSecondary },
  desc: { fontFamily: fonts.sans, fontSize: 13, lineHeight: 18.5, color: colors.textSecondary },
  ghostDesc: { color: LUX.faint, fontStyle: 'italic' },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 5, flexShrink: 1 },
  verifiedTxt: { flexShrink: 1, fontFamily: fonts.sans, fontSize: 11, color: LUX.muted },
  links: { flexDirection: 'row', gap: 8 },
}));
