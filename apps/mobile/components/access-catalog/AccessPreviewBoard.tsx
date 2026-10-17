import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { AccessTile } from '@/components/access-catalog/AccessTile';
import { type AccessType } from '@/lib/access-catalog/accessTheme';
import { colors, createThemedStyles, fonts, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  type: AccessType;
  index?: number;
  eventTitle: string;
  eventWhen: string;
  eventWhere: string;
  quantity: number;
  quantityKind: string;
  coverUrl?: string | null;
  onPress: (type: AccessType) => void;
};

/** Cadre d’aperçu autour de la tuile officielle — la tuile n’est pas retouchée. */
export function AccessPreviewBoard({
  type,
  index = 0,
  eventTitle,
  eventWhen,
  eventWhere,
  quantity,
  quantityKind,
  coverUrl,
  onPress,
}: Props) {
  useTheme();
  const t = type.tokens;
  const perks = type.perks.slice(0, 2);
  const cover = coverUrl?.trim() || null;

  return (
    <View style={board.wrap}>
      {cover ? (
        <View style={board.coverStrip}>
          <Image
            source={{ uri: cover }}
            style={board.coverImg}
            contentFit="cover"
            cachePolicy="none"
            recyclingKey={cover}
          />
        </View>
      ) : null}
      <View style={board.tilePad}>
        <AccessTile type={type} index={index} onPress={onPress} />
      </View>

      <View style={board.body}>
        <View style={{ gap: 4 }}>
          <Text style={board.kicker}>ÉVÉNEMENT</Text>
          <Text style={board.title} numberOfLines={2}>
            {eventTitle}
          </Text>
          {eventWhen ? (
            <Text style={board.sub} numberOfLines={1}>
              {eventWhen}
            </Text>
          ) : null}
          {eventWhere ? (
            <Text style={board.muted} numberOfLines={1}>
              {eventWhere}
            </Text>
          ) : null}
        </View>

        <View style={board.chips}>
          <View style={[board.chip, { backgroundColor: colors.accentSubtle, borderColor: colors.borderAccent }]}>
            <Text style={[board.chipTxt, { color: colors.accentText }]}>
              {quantity} {quantityKind.toUpperCase()}
            </Text>
          </View>
          <View style={board.chip}>
            <Text style={board.chipTxt}>ZONE {type.zone}</Text>
          </View>
          {type.metal ? (
            <View style={board.chip}>
              <Text style={board.chipTxt}>{type.metal.label}</Text>
            </View>
          ) : null}
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={board.kicker}>NIVEAU D’ACCÈS</Text>
            <Text style={[board.kicker, { color: colors.goldSoft }]}>
              LVL {type.level} · {type.tier}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 5 }}>
            {[1, 2, 3, 4, 5].map((k) => (
              <View
                key={k}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: k <= type.level ? t.barOn : colors.border,
                }}
              />
            ))}
          </View>
        </View>

        <Text style={board.desc} numberOfLines={2}>
          {type.description}
        </Text>

        {perks.length ? (
          <View style={{ gap: 6 }}>
            {perks.map((perk) => (
              <Text key={perk} style={board.perk}>
                · {perk}
              </Text>
            ))}
          </View>
        ) : null}

        <Text style={board.hint}>TOUCHER LA TUILE POUR OUVRIR LE PASS</Text>
      </View>
    </View>
  );
}

const board = createThemedStyles(() => ({
  wrap: {
    width: '100%',
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  coverStrip: {
    height: 112,
    width: '100%',
    overflow: 'hidden',
    backgroundColor: colors.bgSecondary,
  },
  coverImg: {
    width: '100%',
    height: '100%',
  },
  tilePad: {
    padding: 10,
    paddingBottom: 0,
    backgroundColor: colors.bgSecondary,
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 18,
    gap: 14,
  },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 9.5,
    letterSpacing: 2.1,
    color: colors.goldSoft,
  },
  title: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 17,
    color: colors.textPrimary,
  },
  sub: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  muted: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textMuted,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceInteractive,
  },
  chipTxt: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10.5,
    letterSpacing: 1.4,
    color: colors.textSecondary,
  },
  desc: {
    fontFamily: fonts.sans,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  perk: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.monoMedium,
    fontSize: 9,
    letterSpacing: 1.8,
    color: colors.textMuted,
  },
}));
