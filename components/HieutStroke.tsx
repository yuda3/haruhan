import React from 'react';
import Animated, { interpolate, SharedValue, useAnimatedProps } from 'react-native-reanimated';
import { Path } from 'react-native-svg';

/** 「ㅎ」の3画。座標は起動画面(390×844)のもの。 */
export const HIEUT_STROKES = [
  { d: 'M195 395V425', length: 30 },
  { d: 'M105 432H285', length: 180 },
  { d: 'M195 478A52 52 0 0 0 195 582A52 52 0 0 0 195 478', length: 327 },
];
export const HIEUT_WIDTH = 26;

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface HieutStrokeProps {
  index: number;
  time: SharedValue<number>;
  from: number;
  to: number;
  color: string;
}

/** time が from から to へ進む間に1画を書く。 */
export const HieutStroke: React.FC<HieutStrokeProps> = ({ index, time, from, to, color }) => {
  const { d, length } = HIEUT_STROKES[index];
  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: interpolate(time.value, [from, to], [length, 0], 'clamp'),
    // 丸い線端が書く前から点として見えるのを防ぐ
    strokeOpacity: time.value > from ? 1 : 0,
  }));
  return (
    <AnimatedPath
      d={d}
      stroke={color}
      strokeWidth={HIEUT_WIDTH}
      strokeLinecap="round"
      strokeDasharray={[length, length + 30]}
      animatedProps={animatedProps}
    />
  );
};
