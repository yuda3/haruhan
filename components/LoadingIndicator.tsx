import React, { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { HARU_BACKGROUND } from '../constants/appearance';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { HIEUT_STROKES, HIEUT_WIDTH, HieutStroke } from './HieutStroke';

/** これより早く終わる読み込みでは何も出さない（一瞬のちらつきを防ぐ）。 */
export const SHOW_AFTER = 300;
/** これより長引いたら、待ち時間を楽しめるハルの散歩に替える。 */
export const WALK_AFTER = 2000;
/** 起動のたびに「ㅎ」を1回書き終えるまで見せる時間。 */
export const OPENING_DURATION = 1000;

const HIEUT_LOOP = 1130;
const HIEUT_TIMES: [number, number][] = [[20, 120], [180, 410], [470, 850]];
const STEP_LOOP = 900;
const LETTERS_LOOP = 5200;
const LETTERS_WIDTH = 520;

/** 0 → end を一定の速さで繰り返す。動きを減らす設定では still のまま止める。 */
const useLoop = (end: number, still: number) => {
  const reduceMotion = useReducedMotion();
  const time = useSharedValue(reduceMotion ? still : 0);
  useEffect(() => {
    if (reduceMotion) return;
    time.value = withRepeat(withTiming(end, { duration: end, easing: Easing.linear }), -1);
  }, [end, reduceMotion, time]);
  return time;
};

const HieutLoading: React.FC = () => {
  const { colors } = useTheme();
  const time = useLoop(HIEUT_LOOP, HIEUT_TIMES[2][1]);
  const inkStyle = useAnimatedStyle(() => ({
    opacity: interpolate(time.value, [HIEUT_LOOP - 130, HIEUT_LOOP], [1, 0], 'clamp'),
  }));
  const svg = { width: 150, height: 159, viewBox: '80 367 230 244', fill: 'none' };
  return (
    <View testID="loading-hieut">
      <Svg {...svg}>
        {HIEUT_STROKES.map(({ d }) => (
          <Path key={d} d={d} stroke={colors.primary[100]} strokeWidth={HIEUT_WIDTH} strokeLinecap="round" />
        ))}
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, inkStyle]}>
        <Svg {...svg}>
          {HIEUT_TIMES.map(([from, to], i) => (
            <HieutStroke key={from} index={i} time={time} from={from} to={to} color={colors.sage[500]} />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
};

const WalkLoading: React.FC = () => {
  const step = useLoop(STEP_LOOP, 0);
  const letters = useLoop(LETTERS_LOOP, 0);
  const haruStyle = useAnimatedStyle(() => {
    const phase = step.value / STEP_LOOP;
    return {
      transform: [
        { translateY: -9 * Math.abs(Math.sin(phase * 2 * Math.PI)) },
        { rotate: `${-3 * Math.sin(phase * 2 * Math.PI)}deg` },
      ],
    };
  });
  const lettersStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (-LETTERS_WIDTH * letters.value) / LETTERS_LOOP }],
  }));
  return (
    <View testID="loading-walk" style={styles.card}>
      <Animated.View style={[styles.haru, haruStyle]}>
        <Image source={require('../assets/loading/haru-walk.png')} style={styles.haruImage} />
      </Animated.View>
      <Animated.View style={[styles.letters, lettersStyle]}>
        <Image source={require('../assets/loading/ganada.png')} style={styles.lettersImage} />
        <Image source={require('../assets/loading/ganada.png')} style={styles.lettersImage} />
      </Animated.View>
    </View>
  );
};

interface LoadingIndicatorProps {
  message?: string;
  /** 待たずにすぐ「ㅎ」を出す。 */
  immediate?: boolean;
}

/** 画面全体の読み込み表示。短ければ何も出さず、少し待てば「ㅎ」、長引けばハルの散歩を見せる。 */
export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({ message = 'よみこみ中…', immediate = false }) => {
  const { colors } = useTheme();
  const [stage, setStage] = useState<'hidden' | 'hieut' | 'walk'>(immediate ? 'hieut' : 'hidden');

  useEffect(() => {
    const show = setTimeout(() => setStage('hieut'), immediate ? 0 : SHOW_AFTER);
    const walk = setTimeout(() => setStage('walk'), WALK_AFTER);
    return () => {
      clearTimeout(show);
      clearTimeout(walk);
    };
  }, [immediate]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background.ivory }]}>
      {stage !== 'hidden' && (
        <View accessible accessibilityRole="progressbar" accessibilityLabel={message} style={styles.content}>
          {stage === 'hieut' ? <HieutLoading /> : <WalkLoading />}
          <Text style={[styles.message, { color: colors.primary[700] }]}>{message}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg },
  content: { alignItems: 'center' },
  message: {
    marginTop: SPACING.md,
    fontFamily: 'NotoSansJP_500Medium',
    fontSize: TYPOGRAPHY.fontSize.base,
    textAlign: 'center',
  },
  // ハルの絵は背景がこの色なので、ダークモードでも同じ色の台に乗せる
  card: {
    width: 300,
    height: 264,
    overflow: 'hidden',
    borderRadius: BORDER_RADIUS['2xl'],
    backgroundColor: HARU_BACKGROUND,
  },
  haru: { position: 'absolute', left: 60, top: 18, width: 180, height: 180, transformOrigin: '60% 92%' },
  haruImage: { width: 180, height: 180 },
  letters: { position: 'absolute', left: 0, top: 202, flexDirection: 'row' },
  lettersImage: { width: LETTERS_WIDTH, height: 44 },
});
