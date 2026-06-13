import { useEffect, useRef, type ReactNode } from 'react';

import { Animated, type ViewStyle } from 'react-native';

import { motionForPreset, type MotionPreset } from '@/design/motion-system';

import { FLOW_MOTION } from '@/design/motion-system';



export function FadeInView({

  children,

  delay = 0,

  style,

  preset = FLOW_MOTION.card,

}: {

  children: ReactNode;

  delay?: number;

  style?: ViewStyle;

  preset?: MotionPreset;

}) {

  const spec = motionForPreset(preset);

  const opacity = useRef(new Animated.Value(spec.opacity)).current;

  const translateY = useRef(new Animated.Value(spec.translateY)).current;

  const scale = useRef(new Animated.Value(spec.scale)).current;



  useEffect(() => {

    const totalDelay = delay + spec.delay;

    Animated.parallel([

      Animated.timing(opacity, {

        toValue: 1,

        duration: spec.duration,

        delay: totalDelay,

        useNativeDriver: true,

      }),

      Animated.spring(translateY, {

        toValue: 0,

        delay: totalDelay,

        damping: spec.spring.damping,

        stiffness: spec.spring.stiffness,

        useNativeDriver: true,

      }),

      Animated.spring(scale, {

        toValue: 1,

        delay: totalDelay,

        damping: spec.spring.damping,

        stiffness: spec.spring.stiffness,

        useNativeDriver: true,

      }),

    ]).start();

  }, [delay, opacity, scale, spec, translateY]);



  return (

    <Animated.View style={[{ opacity, transform: [{ translateY }, { scale }] }, style]}>

      {children}

    </Animated.View>

  );

}

