import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { fonts, radius } from '@/constants/theme';

type Props = {
  roleLabel: string;
  accent: string;
  isTeam?: boolean;
  issuedCount?: number;
  onPress: () => void;
};

/**
 * CTA sur carte — pulse discret + rôle en évidence.
 * Pousse à comprendre le type d'accès et à enregistrer.
 */
export function RoleRegisterCallout({
  roleLabel,
  accent,
  isTeam,
  issuedCount,
  onPress,
}: Props) {
  const pulse = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();

    Animated.spring(rise, {
      toValue: 1,
      friction: 8,
      tension: 60,
      useNativeDriver: true,
    }).start();

    return () => loop.stop();
  }, [pulse, rise]);

  const ringScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });
  const ringOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.55, 0.15],
  });
  const btnTranslate = rise.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  return (
    <View style={styles.dock} pointerEvents="box-none">
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.88)']}
        locations={[0, 0.35, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <Animated.View
        style={[
          styles.content,
          { opacity: rise, transform: [{ translateY: btnTranslate }] },
        ]}
      >
        <View style={[styles.rolePill, { borderColor: `${accent}99`, backgroundColor: `${accent}22` }]}>
          <View style={[styles.roleDot, { backgroundColor: accent }]} />
          <Text style={[styles.roleTxt, { color: accent }]} numberOfLines={1}>
            {roleLabel.toUpperCase()}
          </Text>
        </View>

        <Text style={styles.prompt} numberOfLines={1}>
          {isTeam ? 'Ajouter un membre' : 'Enregistrer une personne'}
        </Text>

        <View style={styles.btnWrap}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.pulseRing,
              {
                borderColor: accent,
                opacity: ringOpacity,
                transform: [{ scale: ringScale }],
              },
            ]}
          />
          <PressableClean
            style={[styles.btn, { backgroundColor: accent }]}
            onPress={onPress}
            pressedOpacity={0.88}
          >
            <InvoraIcon name={isTeam ? 'equipe' : 'person-add'} size={15} color="#0A0A0A" />
            <Text style={styles.btnTxt} numberOfLines={1}>
              {isTeam ? `Équipe · ${roleLabel}` : `Enregistrer · ${roleLabel}`}
            </Text>
          </PressableClean>
        </View>

        {typeof issuedCount === 'number' ? (
          <Text style={styles.meta}>
            {issuedCount > 0
              ? `${issuedCount} déjà inscrit${issuedCount > 1 ? 's' : ''} · ce rôle`
              : 'Premier enregistrement · ce rôle'}
          </Text>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 20,
    paddingHorizontal: 10,
    paddingTop: 28,
    paddingBottom: 10,
  },
  content: {
    alignItems: 'center',
    gap: 6,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  roleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  roleTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.6,
  },
  prompt: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: 'rgba(255,255,255,0.72)',
    textAlign: 'center',
  },
  btnWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  pulseRing: {
    position: 'absolute',
    left: 4,
    right: 4,
    top: -3,
    bottom: -3,
    borderRadius: radius.pill,
    borderWidth: 1.5,
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    width: '100%',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  btnTxt: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: '#0A0A0A',
    flexShrink: 1,
  },
  meta: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    marginTop: 1,
  },
});
