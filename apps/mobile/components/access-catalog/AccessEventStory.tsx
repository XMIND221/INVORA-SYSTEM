import { useMemo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { buildPassStory, type PassStoryInput } from '@/lib/pass-story';
import { colors, createThemedStyles, fonts, radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  input: PassStoryInput;
  accent?: string;
  iconPath?: string;
};

/** Récit événement — même contenu que le claim, avec photo et filets. */
export function AccessEventStory({ input, accent, iconPath }: Props) {
  useTheme();
  const story = useMemo(() => buildPassStory(input), [input]);
  const slides = story.slides.filter((slide) => slide.id !== 'card');
  const ink = accent ?? colors.goldSoft;
  const cover = input.coverUrl?.trim() || slides.find((slide) => slide.coverUrl)?.coverUrl || null;

  return (
    <View style={storySheet.wrap}>
      <LinearGradient
        colors={['transparent', ink, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={storySheet.rule}
      />

      {cover ? (
        <View style={storySheet.coverWrap}>
          <Image
            source={{ uri: cover }}
            style={storySheet.cover}
            contentFit="cover"
            cachePolicy="none"
            recyclingKey={cover}
          />
          <LinearGradient
            colors={['transparent', 'rgba(11,14,19,0.72)']}
            style={StyleSheet.absoluteFill}
          />
          {iconPath ? (
            <View style={storySheet.coverMark}>
              <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
                <Path d={iconPath} stroke={ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </Svg>
            </View>
          ) : null}
        </View>
      ) : null}

      {!slides.length ? (
        <View style={storySheet.block}>
          <Text style={storySheet.kicker}>ÉVÉNEMENT</Text>
          <Text style={storySheet.title}>{input.eventTitle || 'Événement'}</Text>
          <Text style={storySheet.line}>Les infos de date, lieu et notes apparaîtront ici.</Text>
        </View>
      ) : (
        slides.map((slide) => (
          <View key={slide.id} style={storySheet.block}>
            <View style={storySheet.blockHead}>
              <Text style={storySheet.kicker}>{slide.eyebrow}</Text>
              <View style={[storySheet.tick, { backgroundColor: ink }]} />
            </View>
            <Text style={storySheet.title}>{slide.title}</Text>
            {slide.lines.map((line) => (
              <Text key={line} style={storySheet.line}>
                {line}
              </Text>
            ))}
            {slide.mapsQuery ? (
              <Pressable
                onPress={() => {
                  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(slide.mapsQuery!)}`;
                  void Linking.openURL(url);
                }}
                accessibilityRole="link"
                style={storySheet.maps}
              >
                <Text style={storySheet.mapsTxt}>Ouvrir l’itinéraire</Text>
              </Pressable>
            ) : null}
          </View>
        ))
      )}

      <LinearGradient
        colors={['transparent', ink, 'transparent']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={storySheet.rule}
      />
    </View>
  );
}

const storySheet = createThemedStyles(() => ({
  wrap: { gap: 14 },
  rule: { height: 1, width: '100%' },
  coverWrap: {
    height: 168,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  cover: { width: '100%', height: '100%' },
  coverMark: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(11,14,19,0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  block: {
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.gold,
  },
  blockHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tick: { width: 28, height: 1.5, borderRadius: 1 },
  kicker: {
    fontFamily: fonts.monoMedium,
    fontSize: 11,
    letterSpacing: 2.2,
    color: colors.textPrimary,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 24,
    letterSpacing: -0.6,
    color: colors.textPrimary,
  },
  line: {
    fontFamily: fonts.sans,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  maps: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    backgroundColor: colors.accentSubtle,
  },
  mapsTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.accentText,
  },
}));
