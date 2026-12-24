import React, { useEffect, useRef } from 'react';
import { ScrollView, ScrollViewInstance, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { HARU_BACKGROUND, LAVENDER_PANEL } from '../constants/appearance';
import { CourseId, CourseKey, DailyProgress } from '../constants/daily';
import { findHaru } from '../constants/haru';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { COURSES } from '../data/courses';
import { doneDays, mixable, PathPosition, positionOf } from '../utils/dailyCourse';
import { Companion } from './Companion';
import { Icon } from './Icon';

const WALK = require('../assets/haru/walk.png');
const MARGIN = 20;
const CARD = 92;
/** カードから最初の丸の中心まで。キャラクターが立っても、カードにかからない高さ。 */
const CARD_GAP = 84;
const ROW = 96;
const SECTION_GAP = 64;
const STONE = 48;
const HARU = 68;
/** 道は決まった高さで描くので、文字の拡大はここまでにする。 */
const MAX_FONT_SCALE = 1.2;

interface Section {
  id: CourseKey;
  title: string;
  short: string;
  description: string;
  mark: string;
  side?: boolean;
  stones: string[];
}

const [mainCourses, sideCourses] = [false, true].map((side) =>
  COURSES.filter((c) => !!c.side === side).map(
    (c): Section => ({ ...c, description: `${c.units.length}日・${c.description}`, stones: c.units.map((u) => u.title) })
  )
);
const SECTIONS: Section[] = [
  ...mainCourses,
  { id: 'mixed', title: 'おさらい', short: 'おさらい', description: '終えたコースの問題をまぜて', mark: '↺', stones: ['毎日ちがう9問'] },
  ...sideCourses,
];

/** 左右にゆれながら下へ進む道の、丸の位置。 */
const layout = (width: number) => {
  let top = 0;
  const sections = SECTIONS.map((section) => {
    const start = top;
    const stones = section.stones.map((title, i) => ({
      title,
      x: width / 2 + Math.sin(i * 0.9) * 56,
      y: start + CARD + CARD_GAP + i * ROW,
    }));
    top = stones[stones.length - 1].y + SECTION_GAP;
    return { ...section, top: start, stones };
  });
  return { sections, height: top };
};

const road = (stones: { x: number; y: number }[]): string =>
  stones.reduce((d, { x, y }, i) => {
    if (i === 0) return `M ${x} ${y}`;
    const from = stones[i - 1];
    return `${d} C ${from.x} ${from.y + ROW / 2}, ${x} ${y - ROW / 2}, ${x} ${y}`;
  }, '');

interface LearningPathProps {
  progress: DailyProgress;
  /** 指定すると、キャラクターがここから今の位置まで歩く。 */
  walkFrom?: PathPosition;
  title: string;
  lead: string;
  onBack?: () => void;
  onChoose?: (course: CourseKey) => void;
  /** 終えた日を押したとき。 */
  onReplay?: (course: CourseId, day: number) => void;
  /** 下に固定して出すボタン。 */
  footer?: React.ReactNode;
}

/** 学習の道。1日が1つの丸で、1日分を終えるたびにキャラクターが次の丸へ進む。 */
export const LearningPath: React.FC<LearningPathProps> = ({ progress, walkFrom, title, lead, onBack, onChoose, onReplay, footer }) => {
  const { user } = useAuth();
  const { colors, mode, onAccent } = useTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const width = Math.min(useWindowDimensions().width, 480);
  const jumps = useRef<ScrollViewInstance>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const viewHeight = useRef(0);

  const { sections, height } = layout(width);
  const pointOf = ({ course, day }: PathPosition) => {
    const { stones } = sections.find(({ id }) => id === course)!;
    return stones[Math.min(day, stones.length - 1)];
  };
  const position = positionOf(progress);
  const here = pointOf(position);
  const start = walkFrom ? pointOf(walkFrom) : here;

  const x = useSharedValue(start.x);
  const y = useSharedValue(start.y);
  const step = useSharedValue(0);
  const scrollTo = (to: number, animated: boolean) =>
    scroll.current?.scrollTo({ y: Math.max(to - viewHeight.current * 0.55, 0), animated });

  const mounted = useRef(false);
  useEffect(() => {
    const first = !mounted.current;
    mounted.current = true;
    if (first && !walkFrom) return;
    if (reduced) {
      x.value = here.x;
      y.value = here.y;
      scrollTo(here.y, false);
      return;
    }
    const wait = first ? 700 : 0;
    const timing = { duration: 1300, easing: Easing.inOut(Easing.quad) };
    x.value = withDelay(wait, withTiming(here.x, timing));
    y.value = withDelay(wait, withTiming(here.y, timing));
    step.value = 0;
    step.value = withDelay(wait, withTiming(1, { duration: 1300, easing: Easing.linear }));
    const timer = setTimeout(() => scrollTo(here.y, true), wait);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [here.x, here.y]);

  // 歩いている間は、4歩ぶん小さくはねる
  const walking = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.value - HARU / 2 },
      { translateY: y.value - HARU / 2 - Math.abs(Math.sin(step.value * Math.PI * 4)) * 10 },
    ],
  }));

  const dark = mode === 'dark';
  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const panel = { backgroundColor: dark ? colors.background.cream : '#FFFFFF', borderColor: colors.primary[100] };
  const canReview = mixable(progress).length > 0;

  const state = (id: CourseKey, total: number) => {
    if (id === position.course) return id === progress.course ? '学習中' : '明日から';
    if (id !== 'mixed' && doneDays(progress, id) >= total) return 'できた！';
    return null;
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background.ivory }]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        {onBack && (
          <TouchableOpacity style={styles.back} onPress={onBack} accessibilityRole="button" accessibilityLabel="ホームに戻る">
            <Icon name="back" color={colors.primary[800]} />
          </TouchableOpacity>
        )}
        <Text style={[styles.title, ink]} accessibilityRole="header">{title}</Text>
        <Text style={[styles.lead, sub]}>{lead}</Text>
      </View>
      {onChoose && (
        <ScrollView ref={jumps} horizontal showsHorizontalScrollIndicator={false} style={styles.jumps} contentContainerStyle={styles.jumpRow}>
          {sections.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={[styles.jump, { backgroundColor: s.id === position.course ? colors.sage[500] : colors.primary[100] }]}
              onPress={() => scroll.current?.scrollTo({ y: s.top, animated: !reduced })}
              onLayout={
                s.id === position.course
                  ? ({ nativeEvent }) => jumps.current?.scrollTo({ x: Math.max(nativeEvent.layout.x - MARGIN, 0), animated: false })
                  : undefined
              }
              accessibilityRole="button"
              accessibilityLabel={`${s.title}まで移動`}
            >
              <Text style={[styles.jumpText, { color: s.id === position.course ? onAccent : colors.primary[800] }]}>{s.short}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
      <ScrollView
        ref={scroll}
        style={styles.flex}
        contentContainerStyle={styles.content}
        onLayout={({ nativeEvent }) => {
          const first = viewHeight.current === 0;
          viewHeight.current = nativeEvent.layout.height;
          if (first) scrollTo(start.y, false);
        }}
      >
        <View style={{ width, height }}>
          <Svg width={width} height={height} style={styles.road}>
            {sections.map(({ id, stones }) => {
              const reached = stones.slice(0, id === 'mixed' ? 0 : doneDays(progress, id) + 1);
              return (
                <React.Fragment key={id}>
                  <Path d={road(stones)} fill="none" stroke={colors.primary[100]} strokeWidth={14} strokeLinecap="round" />
                  {reached.length > 1 && (
                    <Path d={road(reached)} fill="none" stroke={colors.mint[dark ? 700 : 200]} strokeWidth={14} strokeLinecap="round" />
                  )}
                </React.Fragment>
              );
            })}
          </Svg>

          {sections.map((s) => {
            const label = state(s.id, s.stones.length);
            const active = s.id === position.course;
            const done = s.id === 'mixed' ? 0 : doneDays(progress, s.id);
            const locked = s.id === 'mixed' && !canReview;
            return (
              <React.Fragment key={s.id}>
                <View
                  testID={`course-${s.id}`}
                  style={[
                    styles.card,
                    { top: s.top },
                    active ? { backgroundColor: HARU_BACKGROUND, borderColor: colors.sage[500] } : panel,
                    active && dark && { backgroundColor: colors.background.cream },
                  ]}
                >
                  <View style={[styles.mark, { backgroundColor: active ? colors.sage[500] : s.side ? LAVENDER_PANEL[mode] : colors.mint[100] }]}>
                    <Text maxFontSizeMultiplier={1} style={[styles.markText, { color: active ? onAccent : colors.primary[800] }]}>{s.mark}</Text>
                  </View>
                  <View style={styles.flex}>
                    {s.side && <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.side, { color: colors.coral[700] }]}>寄り道コース</Text>}
                    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} numberOfLines={1} style={[styles.cardTitle, ink]}>{s.title}</Text>
                    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} numberOfLines={2} style={[styles.cardNote, sub]}>{s.description}</Text>
                  </View>
                  {label ? (
                    <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.state, { color: label === 'できた！' ? colors.mint[700] : colors.coral[700] }]}>{label}</Text>
                  ) : (
                    onChoose && !locked && (
                      <TouchableOpacity
                        style={[styles.choose, { borderColor: colors.sage[500] }]}
                        onPress={() => onChoose(s.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`${s.title}をえらぶ`}
                      >
                        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.chooseText, ink]}>えらぶ</Text>
                      </TouchableOpacity>
                    )
                  )}
                </View>
                {s.stones.map((stone, i) => {
                  const finished = i < done;
                  const current = active && i === position.day;
                  const right = stone.x <= width / 2;
                  return (
                    <TouchableOpacity
                      key={stone.title}
                      disabled={!finished || !onReplay}
                      onPress={() => onReplay?.(s.id as CourseId, i)}
                      accessible
                      accessibilityRole={finished && onReplay ? 'button' : 'text'}
                      accessibilityHint={finished && onReplay ? 'もう一度解く' : undefined}
                      accessibilityLabel={`${s.id === 'mixed' ? '' : `${i + 1}日目 `}${stone.title}${finished ? ' 終わり' : current ? ' いまここ' : ''}`}
                      style={[styles.row, !right && styles.reverse, right ? { left: stone.x - STONE / 2, right: MARGIN } : { left: MARGIN, right: width - stone.x - STONE / 2 }, { top: stone.y - STONE / 2 }]}
                    >
                      <View
                        style={[
                          styles.stone,
                          { borderColor: colors.background.ivory, backgroundColor: finished ? colors.mint[100] : current ? colors.sage[500] : colors.primary[100] },
                        ]}
                      >
                        {finished ? (
                          <Icon name="check" size={22} color={colors.mint[700]} strokeWidth={3} />
                        ) : (
                          s.id === 'mixed' ? (
                            <Icon name="shuffle" size={22} color={current ? onAccent : colors.primary[700]} />
                          ) : <Text maxFontSizeMultiplier={1} style={[styles.number, { color: current ? onAccent : colors.primary[700] }]}>{i + 1}</Text>
                        )}
                      </View>
                      <Text
                        maxFontSizeMultiplier={MAX_FONT_SCALE}
                        numberOfLines={2}
                        style={[styles.stoneTitle, current || finished ? ink : sub, current && [styles.bold, right ? styles.besideRight : styles.besideLeft], !right && styles.end]}
                      >
                        {stone.title}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </React.Fragment>
            );
          })}

          {/* 絵のふちは透けるので、丸に乗せて道が見えないようにする */}
          <Animated.View testID="path-companion" pointerEvents="none" style={[styles.haru, { borderColor: colors.sage[500] }, walking]}>
            <Companion character={user?.character} size={HARU - 16} pose={findHaru(user?.character)?.image ?? WALK} />
          </Animated.View>
        </View>
      </ScrollView>
      {footer && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>{footer}</View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  header: { paddingHorizontal: MARGIN, paddingBottom: 12 },
  back: { width: 44, height: 44, marginLeft: -10, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 26, lineHeight: 38, fontWeight: '700' },
  lead: { fontSize: 15, lineHeight: 24 },
  jumps: { flexGrow: 0 },
  jumpRow: { gap: 8, paddingHorizontal: MARGIN, paddingBottom: 12 },
  jump: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22 },
  jumpText: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  content: { alignItems: 'center', paddingBottom: SPACING.lg },
  road: { position: 'absolute', left: 0, top: 0 },
  card: { position: 'absolute', left: MARGIN, right: MARGIN, height: CARD, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 22, borderWidth: 2 },
  mark: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  markText: { fontSize: 19, fontWeight: '700' },
  side: { fontSize: 12, lineHeight: 17, fontWeight: '700' },
  cardTitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
  cardNote: { fontSize: 13, lineHeight: 18 },
  state: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  choose: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 22, borderWidth: 2 },
  chooseText: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  row: { position: 'absolute', height: STONE, flexDirection: 'row', alignItems: 'center', gap: 12 },
  reverse: { flexDirection: 'row-reverse' },
  stone: { width: STONE, height: STONE, borderRadius: STONE / 2, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  number: { fontSize: 16, fontWeight: '700' },
  stoneTitle: { flex: 1, fontSize: 14, lineHeight: 20 },
  bold: { fontWeight: '700' },
  besideRight: { marginLeft: 10 },
  besideLeft: { marginRight: 10 },
  end: { textAlign: 'right' },
  haru: { position: 'absolute', left: 0, top: 0, width: HARU, height: HARU, borderRadius: HARU / 2, borderWidth: 3, backgroundColor: HARU_BACKGROUND, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: MARGIN, paddingTop: 12 },
});
