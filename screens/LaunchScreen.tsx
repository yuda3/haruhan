import React, { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Animated, {
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg from 'react-native-svg';
import { HieutStroke } from '../components/HieutStroke';
import { HARU_BACKGROUND } from '../constants/appearance';
import { BRAND } from '../constants/brand';

/** 390×844 の画面を基準に座標を決め、画面の中央に置いて縮める。時間はすべてミリ秒。 */
const STAGE = { width: 390, height: 844 };
/** 上下の余白を含めて必要な高さ。これより低い画面では全体を縮める。 */
const CONTENT_HEIGHT = 750;
const INK = '#54240F';
export const LAUNCH_DURATION = 2200;
export const STILL_DURATION = 1200;

/** ハルの絵。TIP は絵の左上から見た鉛筆の先の位置で、ここを軸に動かす。 */
const HARU = { left: 71, top: 195, width: 220, height: 217 };
const TIP = { x: 124, y: 200 };
/** app.json の expo-splash-screen の imageWidth と同じ大きさから始める。 */
const NATIVE_WIDTH = 132;

/** [時刻, x, y, 大きさ]。x と y は「ㅎ」の書き始めからの鉛筆の先の移動量。 */
const MOVES: [number, number, number, number][] = [
  [200, 0, 0, 0.55],
  [330, 0, 30, 0.55],
  [410, -90, 37, 0.55],
  [680, 90, 37, 0.55],
  [780, 0, 78, 0.55],
  [895, -52, 130, 0.55],
  [1020, 0, 182, 0.55],
  [1145, 52, 130, 0.55],
  [1270, 0, 78, 0.55],
  [1440, 17, -40, 1.04],
  [1600, 17, -23, 1],
];

/** 「ㅎ」の各画を書く [始まり, 終わり] */
const STROKE_TIMES: [number, number][] = [[200, 330], [410, 680], [780, 1270]];

const FadeUp: React.FC<{ time: SharedValue<number>; from: number; top: number; children: React.ReactNode }> = ({
  time, from, top, children,
}) => {
  const style = useAnimatedStyle(() => {
    const shown = interpolate(time.value, [from, from + 400], [0, 1], 'clamp');
    return { opacity: shown, transform: [{ translateY: (1 - shown) * 14 }] };
  });
  return <Animated.View style={[styles.row, { top }, style]}>{children}</Animated.View>;
};

/** 初回起動だけに出す。ハルが「ㅎ」を書くとロゴが現れる。 */
export const LaunchScreen: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const { width, height } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const time = useSharedValue(reduceMotion ? LAUNCH_DURATION : 0);
  const [started, setStarted] = useState(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const fit = Math.min(1, width / STAGE.width, height / CONTENT_HEIGHT);

  // 最初のコマは、OS の静止画と同じ大きさで画面の中央に置く
  const firstScale = NATIVE_WIDTH / HARU.width / fit;
  const moves: typeof MOVES = [
    [
      0,
      STAGE.width / 2 - HARU.left - TIP.x + (TIP.x - HARU.width / 2) * firstScale,
      STAGE.height / 2 - HARU.top - TIP.y + (TIP.y - HARU.height / 2) * firstScale,
      firstScale,
    ],
    ...MOVES,
  ];
  const times = moves.map((m) => m[0]);
  const xs = moves.map((m) => m[1]);
  const ys = moves.map((m) => m[2]);
  const scales = moves.map((m) => m[3]);

  const haruStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(time.value, times, xs, 'clamp') },
      { translateY: interpolate(time.value, times, ys, 'clamp') },
      { scale: interpolate(time.value, times, scales, 'clamp') },
    ],
  }));

  useEffect(() => {
    if (!started) return;
    SplashScreen.hide();
    if (!reduceMotion) {
      time.value = withTiming(LAUNCH_DURATION, { duration: LAUNCH_DURATION, easing: Easing.linear });
    }
    const timer = setTimeout(() => onDoneRef.current(), reduceMotion ? STILL_DURATION : LAUNCH_DURATION);
    return () => clearTimeout(timer);
  }, [started, reduceMotion, time]);

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <View style={[styles.stage, { transform: [{ scale: fit }] }]}>
        <Svg width={STAGE.width} height={STAGE.height} style={StyleSheet.absoluteFill} fill="none">
          {STROKE_TIMES.map(([from, to], i) => (
            <HieutStroke key={from} index={i} time={time} from={from} to={to} color={INK} />
          ))}
        </Svg>
        <Animated.View style={[styles.haru, haruStyle]}>
          <Image
            testID="launch-haru"
            source={require('../assets/launch/haru.png')}
            style={styles.haruImage}
            fadeDuration={0}
            // 読み込めなくても先へ進む
            onLoadEnd={() => setStarted(true)}
          />
        </Animated.View>
        <FadeUp time={time} from={1300} top={634}>
          <Image
            source={require('../assets/launch/wordmark.png')}
            style={styles.wordmark}
            accessible
            accessibilityLabel={BRAND.name}
          />
        </FadeUp>
        <FadeUp time={time} from={1380} top={688}>
          <Image source={require('../assets/launch/kana.png')} style={styles.kana} />
        </FadeUp>
        <FadeUp time={time} from={1460} top={734}>
          <Text style={styles.tagline} maxFontSizeMultiplier={1.3}>{BRAND.tagline}</Text>
        </FadeUp>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: HARU_BACKGROUND,
  },
  stage: { width: STAGE.width, height: STAGE.height, flexShrink: 0 },
  haru: { position: 'absolute', ...HARU, transformOrigin: [TIP.x, TIP.y, 0] },
  haruImage: { width: HARU.width, height: HARU.height },
  row: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  wordmark: { width: 230, height: 38 },
  kana: { width: 83, height: 14 },
  tagline: { fontFamily: 'NotoSansJP_500Medium', fontSize: 17, lineHeight: 26, letterSpacing: 0.7, color: INK },
});
