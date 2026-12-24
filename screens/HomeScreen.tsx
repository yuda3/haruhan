import React, { useCallback, useState } from 'react';
import { AppState, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Avatar } from '../components/Avatar';
import { Button } from '../components/Button';
import { HomeCompanion } from '../components/HomeCompanion';
import { Icon } from '../components/Icon';
import { LevelRow } from '../components/LevelBar';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { StepBar } from '../components/StepBar';
import { SpeechButton } from '../components/SpeechButton';
import { HARU_BACKGROUND, HARU_INK, LAVENDER_PANEL } from '../constants/appearance';
import { DAILY_STEPS, DailyKind, DailyProgress, levelOf, QUESTIONS_PER_STEP, stepLabel } from '../constants/daily';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { UPCOMING } from '../constants/upcoming';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { phraseOfTheDay } from '../data/dailyPhrases';
import { findCourse } from '../data/courses';
import { unitFor } from '../data/dailyQuestions';
import { storageService } from '../services/storageService';
import { positionBefore } from '../utils/dailyCourse';
import { countTomorrow, DailyReview } from '../utils/dailyReview';
import { msUntilMidnight } from '../utils/localDate';

const HARU_SIZE = 88;

interface HomeScreenProps {
  onStartDaily: (kind: DailyKind) => void;
  onStartDailyReview: () => void;
  onStartReview: () => void;
  onOpenPractice: () => void;
  onOpenProfile: () => void;
  onOpenUpcoming: () => void;
  onOpenPath: () => void;
}

interface HomeData {
  daily: DailyProgress;
  review: DailyReview;
  streak: number;
  reviewCount: number;
  phrase: ReturnType<typeof phraseOfTheDay>;
}

const loadHome = async (): Promise<HomeData> => {
  const [daily, review, stats, missed] = await Promise.all([
    storageService.getDaily(),
    storageService.getDailyReview(),
    storageService.getLearningStats(),
    storageService.getMissed(),
  ]);
  return { daily, review, streak: stats?.currentStreak ?? 0, reviewCount: missed.length, phrase: phraseOfTheDay() };
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onStartDaily,
  onStartDailyReview,
  onStartReview,
  onOpenPractice,
  onOpenProfile,
  onOpenUpcoming,
  onOpenPath,
}) => {
  const { user } = useAuth();
  const { colors, mode } = useTheme();
  const [data, setData] = useState<HomeData | null>(null);

  // 開いたとき・アプリに戻ったとき・日付が変わったときに読み直す
  useFocusEffect(
    useCallback(() => {
      let active = true;
      let midnight: ReturnType<typeof setTimeout>;
      const refresh = async () => {
        clearTimeout(midnight);
        midnight = setTimeout(refresh, msUntilMidnight());
        const next = await loadHome();
        if (active) setData(next);
      };
      refresh();
      const appState = AppState.addEventListener('change', (state) => {
        if (state === 'active') refresh();
      });
      return () => {
        active = false;
        clearTimeout(midnight);
        appState.remove();
      };
    }, [user?.id])
  );

  const safeArea = [styles.safeArea, { backgroundColor: colors.background.ivory }];
  if (!data) {
    return (
      <SafeAreaView style={safeArea}>
        <LoadingIndicator />
      </SafeAreaView>
    );
  }

  const { daily, review, streak, reviewCount, phrase } = data;
  const { course, day } = positionBefore(daily);
  const place = course === 'mixed' ? 'おさらい' : `${findCourse(course)!.title}　${day + 1}日目`;
  const solved = (kind: DailyKind) => daily.answers[kind].length;
  const current = DAILY_STEPS.find((s) => solved(s.kind) < QUESTIONS_PER_STEP)?.kind;
  const total = DAILY_STEPS.length * QUESTIONS_PER_STEP;
  const remaining = DAILY_STEPS.reduce((sum, s) => sum - solved(s.kind), total);
  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const panel = {
    backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF',
    borderColor: colors.primary[100],
  };
  const haruPanel = { backgroundColor: HARU_BACKGROUND, borderColor: colors.sage[500] };

  return (
    <SafeAreaView style={safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.profile}
            onPress={onOpenProfile}
            accessibilityRole="button"
            accessibilityLabel={`プロフィール: ${user?.name}さん`}
          >
            <Avatar character={user?.character} size={48} />
            <Text style={[styles.greeting, ink]} numberOfLines={2}>
              {user?.name}さん、おかえり！
            </Text>
          </TouchableOpacity>
          {streak > 0 && (
            <View style={[styles.streak, { backgroundColor: colors.mint[100] }]}>
              <Icon name="flame" size={20} color={colors.mint[800]} />
              <Text style={[styles.streakText, { color: colors.mint[800] }]}>{streak}日連続</Text>
            </View>
          )}
        </View>

        <View style={styles.titleRow}>
          <Text style={[styles.title, ink]} accessibilityRole="header">今日の問題</Text>
          <Text style={[styles.titleNote, sub]}>
            {remaining > 0 ? `あと${remaining}問でおしまい` : 'ぜんぶできた！'}
          </Text>
          <View style={styles.level}>
            <LevelRow status={levelOf(daily)} />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.path, { backgroundColor: colors.mint[100] }]}
          onPress={onOpenPath}
          accessibilityRole="button"
          accessibilityLabel={`学習の道 ${place} ${unitFor(daily).title}`}
        >
          <View style={styles.flex}>
            <Text style={[styles.pathPlace, { color: colors.mint[800] }]}>{place}</Text>
            <Text style={[styles.pathTheme, ink]}>{course === 'mixed' ? 'これまでの問題をまぜて' : unitFor(daily).title}</Text>
          </View>
          <Text style={[styles.doneText, { color: colors.mint[800] }]}>学習の道</Text>
          <Icon name="chevron" color={colors.mint[800]} size={18} />
        </TouchableOpacity>

        {(review.queue.length > 0 || countTomorrow(review) > 0) && <ReviewCard review={review} onPress={onStartDailyReview} />}

        {DAILY_STEPS.map((step, index) => {
          const isDone = solved(step.kind) >= QUESTIONS_PER_STEP;
          const isCurrent = step.kind === current;
          const { title, description } = stepLabel(step.kind, course);
          return (
            <View
              key={step.kind}
              testID={`step-${step.kind}`}
              style={[styles.card, isCurrent ? [styles.currentCard, haruPanel] : panel]}
            >
              <View style={styles.stepRow}>
                <View
                  style={[
                    styles.number,
                    {
                      backgroundColor: isDone
                        ? colors.mint[100]
                        : isCurrent
                          ? colors.sage[500]
                          : colors.primary[100],
                    },
                  ]}
                >
                  {isDone ? (
                    <Icon name="check" color={colors.mint[700]} strokeWidth={3} />
                  ) : (
                    <StepNumber value={index + 1} current={isCurrent} />
                  )}
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.stepTitle, isCurrent ? styles.onHaru : ink]}>{title}</Text>
                  <Text style={[styles.stepNote, isCurrent ? styles.onHaru : sub]}>
                    {isCurrent && solved(step.kind) > 0
                      ? `${solved(step.kind)} / ${QUESTIONS_PER_STEP}問`
                      : `${QUESTIONS_PER_STEP}問・${description}`}
                  </Text>
                  {isCurrent && solved(step.kind) > 0 && (
                    <View style={styles.stepBar}>
                      <StepBar value={solved(step.kind)} total={QUESTIONS_PER_STEP} track="#FFFFFF" />
                    </View>
                  )}
                </View>
                {isDone && <Text style={[styles.doneText, { color: colors.mint[700] }]}>できた！</Text>}
                {isCurrent && (
                  <View style={styles.haru}>
                    <HomeCompanion
                      character={user?.character}
                      size={HARU_SIZE}
                    />
                  </View>
                )}
              </View>
              {isCurrent && (
                <View style={styles.start}>
                  <Button
                    title={remaining < total ? '学習をつづける' : '学習を始める'}
                    onPress={() => onStartDaily(step.kind)}
                    fullWidth
                  />
                </View>
              )}
            </View>
          );
        })}

        {remaining === 0 && (
          <View style={[styles.card, styles.currentCard, haruPanel, styles.stepRow]}>
            <View style={styles.haru}>
              <HomeCompanion character={user?.character} size={HARU_SIZE} thumbsUp />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.stepTitle, styles.onHaru]}>今日もおつかれさま！</Text>
              <Text style={[styles.stepNote, styles.onHaru]}>また明日、いっしょに。</Text>
            </View>
          </View>
        )}

        {remaining === 0 && UPCOMING.length > 0 && (
          <TouchableOpacity
            style={[styles.upcoming, { backgroundColor: LAVENDER_PANEL[mode] }]}
            onPress={onOpenUpcoming}
            accessibilityRole="button"
            accessibilityLabel={`つぎのHARUHAN ${UPCOMING[0].title}を準備中`}
          >
            <View style={[styles.number, { backgroundColor: colors.background.ivory }]}>
              <Icon name={UPCOMING[0].icon} color={colors.primary[800]} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.phraseLabel, ink]}>つぎのHARUHAN</Text>
              <Text style={[styles.tileTitle, ink]}>{UPCOMING[0].title}を準備中</Text>
            </View>
            <Icon name="chevron" color={colors.primary[800]} size={18} />
          </TouchableOpacity>
        )}

        <View style={[styles.card, styles.phrase, panel]}>
          <View style={styles.flex}>
            <Text style={[styles.phraseLabel, sub]}>今日のひとこと</Text>
            <Text style={[styles.phraseKo, ink]}>{phrase.ko}</Text>
            <Text style={[styles.stepNote, sub]}>{phrase.ja}</Text>
          </View>
          <SpeechButton text={phrase.ko} size="lg" soft />
        </View>

        <View style={styles.tiles}>
          <Tile
            icon="book"
            title="復習"
            note={`${reviewCount}問`}
            background={colors.mint[100]}
            color={colors.primary[800]}
            onPress={reviewCount > 0 ? onStartReview : onOpenPractice}
          />
          <Tile
            icon="mic"
            title="テーマ"
            note="K-POP・旅行"
            background={LAVENDER_PANEL[mode]}
            color={colors.primary[800]}
            onPress={onOpenPractice}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const StepNumber: React.FC<{ value: number; current: boolean }> = ({ value, current }) => {
  const { colors, onAccent } = useTheme();
  return <Text style={[styles.numberText, { color: current ? onAccent : colors.primary[700] }]}>{value}</Text>;
};

/** 前にまちがえた問題。今日の9問とは別で、やってもやらなくてもよい。 */
const ReviewCard: React.FC<{ review: DailyReview; onPress: () => void }> = ({ review, onPress }) => {
  const { colors, mode } = useTheme();
  const ink = { color: colors.primary[800] };
  const total = review.queue.length;
  const left = total - review.answers.length;
  const tomorrow = countTomorrow(review);
  // 今日の分がなければ、まちがえた問題が明日出ることだけを知らせる
  const waiting = total === 0;
  const score = `${total}問中${review.answers.filter(Boolean).length}問せいかい`;
  const note =
    left > 0
      ? `前にまちがえた${left}問`
      : waiting
        ? `まちがえた${tomorrow}問が、明日また出ます`
        : tomorrow > 0
          ? `${score}・明日は${tomorrow}問`
          : score;
  return (
    <TouchableOpacity
      testID="review-card"
      style={[styles.reviewCard, { backgroundColor: LAVENDER_PANEL[mode] }]}
      onPress={onPress}
      disabled={left === 0}
      accessibilityRole="button"
      accessibilityLabel={`もう一度チャレンジ ${note}`}
    >
      <View style={[styles.number, { backgroundColor: colors.background.ivory }]}>
        {left > 0 || waiting ? (
          <Icon name="book" color={colors.primary[800]} />
        ) : (
          <Icon name="check" color={colors.mint[700]} strokeWidth={3} />
        )}
      </View>
      <View style={styles.flex}>
        <Text style={[styles.stepTitle, ink]} numberOfLines={1} adjustsFontSizeToFit>もう一度チャレンジ</Text>
        <Text style={[styles.stepNote, ink]}>{note}</Text>
      </View>
      {left > 0 ? (
        <Icon name="chevron" color={colors.primary[800]} size={18} />
      ) : (
        !waiting && <Text style={[styles.doneText, { color: colors.mint[700] }]}>できた！</Text>
      )}
    </TouchableOpacity>
  );
};

interface TileProps {
  icon: 'book' | 'mic';
  title: string;
  note: string;
  background: string;
  color: string;
  onPress: () => void;
}

const Tile: React.FC<TileProps> = ({ icon, title, note, background, color, onPress }) => (
  <TouchableOpacity
    style={[styles.tile, { backgroundColor: background }]}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${title} ${note}`}
  >
    <Icon name={icon} color={color} />
    <View style={styles.flex}>
      <Text style={[styles.tileTitle, { color }]}>{title}</Text>
      <Text style={[styles.tileNote, { color }]}>{note}</Text>
    </View>
    <Icon name="chevron" color={color} size={18} />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  content: { padding: 20, paddingBottom: SPACING.xl, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  profile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { flex: 1, fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34, paddingLeft: 10, paddingRight: 14, borderRadius: 17 },
  streakText: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 4 },
  title: { fontSize: 26, fontWeight: '700' },
  path: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 22 },
  pathPlace: { fontSize: 13, lineHeight: 19 },
  pathTheme: { fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 24, fontWeight: '700' },
  level: { width: '100%', marginTop: 6 },
  titleNote: { fontSize: TYPOGRAPHY.fontSize.base },
  card: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 22, borderWidth: 1 },
  currentCard: { padding: SPACING.md, borderWidth: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  number: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  numberText: { fontSize: TYPOGRAPHY.fontSize.lg, fontWeight: '700' },
  stepTitle: { fontSize: TYPOGRAPHY.fontSize.lg, fontWeight: '700' },
  stepNote: { fontSize: TYPOGRAPHY.fontSize.sm, marginTop: 2 },
  stepBar: { width: 84, marginTop: 8 },
  onHaru: { color: HARU_INK },
  doneText: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  haru: { marginVertical: -SPACING.sm },
  start: { marginTop: 14 },
  reviewCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 18, borderRadius: 22 },
  upcoming: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: SPACING.md, borderRadius: 22 },
  phrase: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  phraseLabel: { fontSize: 13 },
  phraseKo: { fontSize: TYPOGRAPHY.fontSize['2xl'], fontWeight: '700', marginTop: 2 },
  tiles: { flexDirection: 'row', gap: 12 },
  tile: { flex: 1, minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: BORDER_RADIUS['2xl'] },
  tileTitle: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  tileNote: { fontSize: 13, marginTop: 2 },
});
