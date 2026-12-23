import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Companion } from './Companion';

type Props = { size: number; character?: string };

/** 今日の9問を終えた直後だけ、ひと跳びして一回転。着地したら親指を立てる。 */
export function DailyCelebration({ size, character }: Props) {
  const reduceMotion = useReducedMotion();
  const time = useSharedValue(0);
  useEffect(() => {
    if (!reduceMotion) {
      time.value = withTiming(1200, { duration: 1200, easing: Easing.linear });
    }
  }, [reduceMotion, time]);

  const spin = useAnimatedStyle(() => {
    const t = time.value;
    const angle = interpolate(t, [0, 150, 270, 490, 710, 830, 1200], [0, 0, 24, 180, 336, 360, 360]);
    const lift = interpolate(t, [0, 150, 320, 490, 660, 830, 1200], [0, 0, -0.075, -0.1, -0.075, 0, 0]);
    const scale = interpolate(t, [0, 150, 320, 660, 830, 910, 1050, 1200], [1, 0.9, 1, 1, 0.94, 0.9, 1.06, 1]);
    return { transform: [{ translateY: lift * size }, { rotate: `${angle}deg` }, { scale }] };
  });
  const before = useAnimatedStyle(() => ({ opacity: interpolate(time.value, [0, 830, 920, 1200], [1, 1, 0, 0]) }));
  const after = useAnimatedStyle(() => ({ opacity: interpolate(time.value, [0, 830, 920, 1200], [0, 0, 1, 1]) }));

  const thumbsUp = <Companion character={character} size={size} thumbsUp />;
  if (reduceMotion) return thumbsUp;
  return (
    <Animated.View testID="daily-spin" style={[{ width: size, height: size }, spin]}>
      <Animated.View style={before}>
        <Companion character={character} size={size} />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, after]}>
        {thumbsUp}
      </Animated.View>
    </Animated.View>
  );
}
