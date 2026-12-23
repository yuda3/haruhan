import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Speech from 'expo-speech';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Companion } from '../components/Companion';
import { DailyIntro } from '../components/DailyIntro';
import { DailyResult } from '../components/DailyResult';
import { Icon } from '../components/Icon';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { SpeechButton } from '../components/SpeechButton';
import { StepBar } from '../components/StepBar';
import { HARU_BACKGROUND } from '../constants/appearance';
import { DAILY_STEPS, DailyKind, DailyProgress, isDayDone, QUESTIONS_PER_STEP } from '../constants/daily';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { DailyQuestion, dailyLevel, getDailyQuestions } from '../data/dailyQuestions';
import { storageService } from '../services/storageService';
import { localDate } from '../utils/localDate';

const JUMP = require('../assets/haru/jump.png');
const HEART = require('../assets/haru/heart.png');

const instructionFor = (q: DailyQuestion): string => {
  if (q.kind === 'order') return '日本語に合うように、ならべよう';
  if (q.kind === 'grammar') return '空いているところに入る言葉は？';
  return q.isReply ? '聞こえた言葉に合う返事は？' : '聞こえた言葉の意味は？';
};

const say = (text: string, rate: number) => {
  Speech.stop();
  Speech.speak(text, { language: 'ko-KR', rate });
};

interface DailyQuizScreenProps {
  kind: DailyKind;
  onClose: () => void;
}

/** 「今日の問題」の1種類分（3問）。時間制限も自動送りもない。 */
export const DailyQuizScreen: React.FC<DailyQuizScreenProps> = ({ kind, onClose }) => {
  const { user } = useAuth();
  const { colors, mode, onAccent } = useTheme();
  const insets = useSafeAreaInsets();
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [index, setIndex] = useState(0);
  /** 選んだ choices の番号。並べかえは選んだ順、ほかは1つだけ。 */
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);

  useEffect(() => {
    storageService.getDaily(dailyLevel(user?.level)).then((saved) => {
      setProgress(saved);
      setIndex(saved.answers[kind].length);
      // その日のテーマは、まだ1問も答えていないときだけ見せる
      setShowIntro(Object.values(saved.answers).every((answers) => answers.length === 0));
    });
    return () => {
      Speech.stop();
    };
    // 途中でユーザー情報が変わっても、解いている問題は入れ替えない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (progress && showResult) return <DailyResult progress={progress} onClose={onClose} />;

  const background = { backgroundColor: colors.background.ivory };
  const question = progress && getDailyQuestions(kind, progress.level, progress.day)[index];
  if (!question) {
    return (
      <View style={[styles.screen, background]}>
        <LoadingIndicator />
      </View>
    );
  }

  if (showIntro) {
    return <DailyIntro progress={progress} onStart={() => setShowIntro(false)} onClose={onClose} />;
  }

  const response = picked.map((i) => question.choices[i]).join(' ');
  const needed = question.kind === 'order' ? question.accepted[0].split(' ').length : 1;
  const ready = picked.length >= needed;
  const hasDecoy = question.kind === 'order' && question.choices.length > needed;

  const check = async () => {
    const correct = question.kind === 'order' ? question.accepted.includes(response) : response === question.answer;
    const answers = [...progress.answers[kind], correct];
    // 0時をまたいで終えたら、終えた日を今日として数える
    const next = { ...progress, date: localDate(), answers: { ...progress.answers, [kind]: answers } };
    setResult(correct ? 'correct' : 'wrong');
    setProgress(next);
    try {
      await storageService.saveDaily(next);
      if (answers.length === QUESTIONS_PER_STEP) {
        const correctAnswers = answers.flatMap((ok, i) => (ok ? [i] : []));
        await storageService.updateLearningStats({
          score: Math.round((correctAnswers.length / QUESTIONS_PER_STEP) * 100),
          totalQuestions: QUESTIONS_PER_STEP,
          correctAnswers,
        });
      }
    } catch (error) {
      console.error('Error saving daily progress:', error);
      Alert.alert('保存できませんでした', '続きから始められないことがあります。');
    }
  };

  const isLast = index + 1 === QUESTIONS_PER_STEP;
  const dayDone = isDayDone(progress);

  const goNext = () => {
    Speech.stop();
    if (dayDone) return setShowResult(true);
    if (isLast) return onClose();
    setIndex(index + 1);
    setPicked([]);
    setResult(null);
  };

  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const card = {
    backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF',
    borderColor: colors.primary[200],
  };
  const tray = { backgroundColor: mode === 'dark' ? colors.background.cream : HARU_BACKGROUND };
  const step = DAILY_STEPS.find((s) => s.kind === kind)!;

  const block = (choice: number, onPress: () => void, label: string) => (
    <TouchableOpacity
      key={choice}
      testID={`block-${choice}`}
      style={[styles.block, card]}
      onPress={onPress}
      disabled={!!result}
      accessibilityRole="button"
      accessibilityLabel={question.choices[choice]}
      accessibilityHint={label}
    >
      <Text style={[styles.blockText, ink]}>{question.choices[choice]}</Text>
    </TouchableOpacity>
  );

  const choices = (row: boolean, answer: string) => (
    <View style={row ? styles.optionRow : styles.optionColumn}>
      {question.choices.map((choice, i) => {
        const selected = picked[0] === i;
        const mark = !result ? undefined : choice === answer ? '○' : selected ? '×' : undefined;
        const tone =
          mark === '○'
            ? { backgroundColor: colors.mint[100], borderColor: colors.mint[700] }
            : mark === '×'
              ? { backgroundColor: colors.coral[100], borderColor: colors.coral[700] }
              : selected
                ? { backgroundColor: colors.sage[50], borderColor: colors.sage[500] }
                : card;
        return (
          <TouchableOpacity
            key={choice}
            style={[styles.option, row && styles.optionInRow, tone]}
            onPress={() => setPicked([i])}
            disabled={!!result}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected, disabled: !!result }}
            accessibilityLabel={mark ? `${choice} ${mark === '○' ? '正解' : '不正解'}` : choice}
          >
            <Text style={[row ? styles.optionKo : styles.optionJa, ink]}>{choice}</Text>
            {mark && <Text style={[styles.mark, ink]}>{mark}</Text>}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const body = (q: DailyQuestion) => {
    if (q.kind === 'order') {
      return (
        <>
          <Text style={[styles.prompt, ink]}>{q.ja}</Text>
          <View style={[styles.tray, tray]} testID="tray">
            {picked.length === 0 && (
              <Text style={[styles.trayHint, sub]}>
                下の言葉をタップ{hasDecoy && '\n（使わない言葉が1つあります）'}
              </Text>
            )}
            {picked.map((i) => block(i, () => setPicked(picked.filter((p) => p !== i)), 'タップで戻す'))}
          </View>
          <View style={styles.bank}>
            {q.choices.map((_, i) =>
              picked.includes(i) ? (
                <View key={i} style={[styles.block, styles.used]}>
                  <Text style={styles.blockText} accessible={false}>{q.choices[i]}</Text>
                </View>
              ) : (
                block(i, () => setPicked([...picked, i]), 'タップで文に入れる')
              )
            )}
          </View>
        </>
      );
    }
    if (q.kind === 'listening') {
      return (
        <>
          <View style={styles.audio}>
            <TouchableOpacity
              style={[styles.play, { backgroundColor: colors.sage[500] }]}
              onPress={() => say(q.ko, 0.85)}
              accessibilityRole="button"
              accessibilityLabel="音声を聞く"
            >
              <Icon name="speaker" size={50} color={onAccent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.slow, { backgroundColor: colors.mint[100] }]}
              onPress={() => say(q.ko, 0.5)}
              accessibilityRole="button"
              accessibilityLabel="ゆっくり聞く"
            >
              <Text style={[styles.slowText, { color: colors.mint[800] }]}>ゆっくり</Text>
            </TouchableOpacity>
          </View>
          {choices(false, q.answer)}
        </>
      );
    }
    return (
      <>
        <View style={[styles.sentence, tray]}>
          <Text style={[styles.sentenceKo, ink]}>
            {q.before}
            <Text style={[styles.blank, { color: colors.sage[600] }]}>{response || '＿＿'}</Text>
            {q.after}
          </Text>
          {q.hint && <Text style={[styles.hint, sub]}>（{q.hint}）</Text>}
          <Text style={[styles.sentenceJa, sub]}>{q.ja}</Text>
        </View>
        {choices(q.choices.every((c) => c.length <= 3), q.answer)}
      </>
    );
  };

  const correct = result === 'correct';
  // 並べかえは、自分の語順が正解ならそのまま見せ、ほかの語順を解説に出す
  const answerKo = question.kind === 'order' ? (correct ? response : question.accepted[0]) : question.ko;
  const others = question.kind === 'order' ? question.accepted.filter((a) => a !== answerKo) : [];
  const note = others.length > 0 ? `「${others.join('」「')}」の順でも正解です。` : question.note;
  const reply = question.kind === 'listening' && question.isReply ? question.answer : null;
  const tone = correct ? colors.mint : colors.coral;

  return (
    <View style={[styles.screen, background]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        <TouchableOpacity style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel="やめる">
          <Icon name="close" color={colors.primary[800]} />
        </TouchableOpacity>
        <StepBar value={index + 1} total={QUESTIONS_PER_STEP} track={colors.primary[100]} />
        <Text style={[styles.count, ink]} accessibilityLabel={`${QUESTIONS_PER_STEP}問中${index + 1}問目`}>
          {index + 1}/{QUESTIONS_PER_STEP}
        </Text>
      </View>

      <ScrollView key={question.id} style={styles.flex} contentContainerStyle={styles.content}>
        <Text style={[styles.kind, { color: colors.coral[700] }]}>{step.title}</Text>
        <Text style={[styles.instruction, ink]} accessibilityRole="header">{instructionFor(question)}</Text>
        {body(question)}
      </ScrollView>

      {result ? (
        <View
          style={[styles.sheet, { backgroundColor: tone[100], paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}
          accessibilityLiveRegion="polite"
        >
          {/* 絵のふちが透けるので、ダークモードでは明るい丸に乗せる */}
          <View style={[styles.haru, mode === 'dark' && styles.haruDark]}>
            <Companion character={user?.character} size={mode === 'dark' ? 74 : 92} pose={correct ? JUMP : HEART} />
          </View>
          <Text style={[styles.resultTitle, { color: tone[800] }]}>{correct ? 'せいかい！' : 'おしい！'}</Text>
          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetContent}>
            <View style={[styles.answer, { backgroundColor: card.backgroundColor }]}>
              <View style={styles.flex}>
                <Text style={[styles.answerKo, ink]}>{answerKo}</Text>
                <Text style={[styles.answerJa, sub]}>{question.ja}</Text>
              </View>
              <SpeechButton text={answerKo} size="lg" soft />
            </View>
            {reply && (
              <View style={[styles.answer, { backgroundColor: card.backgroundColor }]}>
                <View style={styles.flex}>
                  <Text style={[styles.answerJa, sub]}>合う返事</Text>
                  <Text style={[styles.answerKo, ink]}>{reply}</Text>
                </View>
                <SpeechButton text={reply} size="lg" soft />
              </View>
            )}
            {note && <Text style={[styles.note, ink]}>{note}</Text>}
          </ScrollView>
          <Button title={dayDone ? '結果を見る' : isLast ? 'おわる' : 'つぎへ'} onPress={goNext} fullWidth />
        </View>
      ) : (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
          <Button title="答え合わせ" onPress={check} disabled={!ready} fullWidth />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 10, paddingRight: 20 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 48 },
  kind: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  instruction: { fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700', marginTop: 2 },
  prompt: { fontSize: 22, lineHeight: 34, fontWeight: '700', textAlign: 'center', marginVertical: 20 },
  tray: { minHeight: 136, padding: 12, borderRadius: 22, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', gap: 8 },
  trayHint: { width: '100%', textAlign: 'center', marginTop: 34, lineHeight: 24, fontSize: TYPOGRAPHY.fontSize.base },
  bank: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 20 },
  block: { minHeight: 52, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 16, borderWidth: 1.5, borderBottomWidth: 3 },
  blockText: { fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700' },
  used: { opacity: 0 },
  audio: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18, marginVertical: 24 },
  play: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
  slow: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 24 },
  slowText: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  sentence: { marginVertical: 20, paddingVertical: 22, paddingHorizontal: 14, borderRadius: 22 },
  sentenceKo: { fontSize: 26, lineHeight: 42, fontWeight: '700', textAlign: 'center' },
  blank: { textDecorationLine: 'underline' },
  hint: { fontSize: TYPOGRAPHY.fontSize.base, textAlign: 'center' },
  sentenceJa: { fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 24, textAlign: 'center', marginTop: 8 },
  optionColumn: { gap: 10 },
  optionRow: { flexDirection: 'row', gap: 10 },
  option: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 18, borderWidth: 2 },
  optionInRow: { flex: 1, minHeight: 72, justifyContent: 'center', paddingHorizontal: 6 },
  optionJa: { flexShrink: 1, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  optionKo: { fontSize: 24, fontWeight: '700' },
  mark: { fontSize: 20, fontWeight: '700' },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
  sheet: { maxHeight: '62%', paddingHorizontal: 20, paddingTop: 20, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  haru: { position: 'absolute', right: 18, top: -34, width: 92, height: 92 },
  haruDark: { alignItems: 'center', justifyContent: 'center', borderRadius: 46, backgroundColor: HARU_BACKGROUND },
  resultTitle: { fontSize: 22, fontWeight: '700' },
  sheetScroll: { flexGrow: 0, flexShrink: 1, marginTop: 14, marginBottom: 16 },
  sheetContent: { gap: 12 },
  answer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingLeft: 16, paddingRight: 12, borderRadius: 18 },
  answerKo: { fontSize: TYPOGRAPHY.fontSize.xl, lineHeight: 30, fontWeight: '700' },
  answerJa: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20 },
  note: { fontSize: 15, lineHeight: 24 },
});
