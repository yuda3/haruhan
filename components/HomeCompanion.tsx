import React, { useCallback, useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { findHaru } from '../constants/haru';
import { Companion } from './Companion';

type Props = { character?: string; size: number; thumbsUp?: boolean };
type Eyes = { width: number; fur: string; points: [number, number][]; angle?: number };

// Eye centres in each source image. Zodiac coordinates are local to a 362 px tile.
const pair = (fur: string, x: number, y: number, rightX: number, rightY: number): Eyes =>
  ({ width: 362, fur, points: [[x, y], [rightX, rightY]] });
const eyes: Record<string, Eyes> = {
  '🐭': pair('#D4C3BE', 171, 178, 247, 173),
  '🐮': pair('#EFD9CA', 150, 161, 234, 158),
  '🐯': pair('#EF943D', 145, 167, 227, 165),
  '🐰': pair('#EFDDD3', 123, 180, 200, 176),
  '🐲': pair('#92C3BD', 180, 146, 256, 141),
  '🐍': pair('#C6C796', 151, 125, 224, 119),
  '🐴': pair('#C67D4D', 145, 146, 230, 138),
  '🐑': pair('#F5D7C0', 136, 153, 208, 148),
  '🐵': pair('#F6D2BA', 169, 127, 240, 121),
  '🐔': pair('#FBE1BC', 162, 126, 241, 118),
  '🐶': pair('#E0A46D', 140, 114, 226, 108),
  '🐷': pair('#FCD4C9', 121, 116, 215, 110),
  'haru:greeting': { width: 480, fur: '#F3E5DA', points: [[207, 167], [309, 182]], angle: 8 },
  'haru:heart': { width: 480, fur: '#F3E5DC', points: [[167, 211], [265, 166]], angle: -24 },
  'haru:book': { width: 480, fur: '#EBD6C6', points: [[179, 197], [296, 197]] },
  'haru:walk': { width: 540, fur: '#F4E6DD', points: [[450, 193]], angle: 16 },
};

function Blink({ face, size }: { face: Eyes; size: number }) {
  const r = face.width * 0.042;
  return (
    <View testID="companion-blink" pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={size} height={size} viewBox={`0 0 ${face.width} ${face.width}`}>
        {face.points.map(([x, y]) => (
          <G key={x} transform={`translate(${x} ${y}) rotate(${face.angle ?? 0})`}>
            <Circle r={r} fill={face.fur} />
            <Path d={`M${-r * 0.7} -1 Q0 ${r * 0.6} ${r * 0.7} -1`}
              stroke="#593427" strokeWidth={r * 0.36} strokeLinecap="round" fill="none" />
          </G>
        ))}
      </Svg>
    </View>
  );
}

export function HomeCompanion(props: Props) {
  const [active, setActive] = useState(false);
  const reduced = useReducedMotion();
  useFocusEffect(useCallback(() => {
    setActive(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
    const listener = AppState.addEventListener('change', state => setActive(state === 'active'));
    return () => {
      listener.remove();
      setActive(false);
    };
  }, []));

  const pose = findHaru(props.character);
  const art = <Companion {...props} pose={pose?.image ?? require('../assets/haru/walk.png')} />;
  if (!active || reduced) return art;
  // Jump, pencil and the finished-day artwork already have smiling, closed eyes.
  const face = props.thumbsUp ? undefined : eyes[props.character ?? ''] ?? eyes[pose?.id ?? 'haru:walk'];
  return (
    <Idle key={props.character} size={props.size} face={face}>
      {art}
    </Idle>
  );
}

function Idle({ children, size, face }: React.PropsWithChildren<{ size: number; face?: Eyes }>) {
  const [closed, setClosed] = useState(false);
  const tilt = useSharedValue(0);
  useEffect(() => {
    // Sleep between gestures instead of continuously running an animation.
    let blink: ReturnType<typeof setTimeout>;
    let turn: ReturnType<typeof setTimeout>;
    let direction = 1;
    const close = () => {
      setClosed(true);
      blink = setTimeout(() => {
        setClosed(false);
        blink = setTimeout(close, 3400 + Math.random() * 2400);
      }, 140);
    };
    const lean = () => {
      tilt.value = 0;
      tilt.value = withTiming(direction, { duration: 1500, easing: Easing.linear });
      direction *= -1;
      turn = setTimeout(lean, 8000 + Math.random() * 4000);
    };
    if (face) blink = setTimeout(close, 1600);
    turn = setTimeout(lean, 3100);
    return () => {
      clearTimeout(blink);
      clearTimeout(turn);
    };
  }, [face, tilt]);

  const motion = useAnimatedStyle(() => {
    const t = Math.abs(tilt.value);
    const angle = interpolate(t, [0, 0.12, 0.32, 0.42, 0.6, 0.88, 1], [0, 1, 7, 8, 8, 1, 0]);
    return { transform: [{ rotate: `${Math.sign(tilt.value) * angle}deg` }] };
  });
  return (
    <Animated.View style={[{ width: size, height: size }, motion]} testID="home-idle">
      {children}
      {closed && face && <Blink face={face} size={size} />}
    </Animated.View>
  );
}
