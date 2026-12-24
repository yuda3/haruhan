import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HARU_BACKGROUND } from '../constants/appearance';
import { TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { DailyQuestion } from '../data/dailyQuestions';
import { speak } from '../services/voice';
import { Icon } from './Icon';
import { QuestionFrame } from './QuestionFrame';

const instructionFor = (q: DailyQuestion): string => {
  if (q.kind === 'order') return '日本語に合うように、ならべよう';
  if (q.kind === 'grammar') return '空いているところに入る言葉は？';
  return q.isReply ? '聞こえた言葉に合う返事は？' : '聞こえた言葉の意味は？';
};

interface QuestionViewProps {
  question: DailyQuestion;
  /** 問題の上に小さく出す見出し。 */
  title: string;
  index: number;
  total: number;
  /** 答え合わせのあと、解説の下にそえる一言。 */
  followUp?: string;
  nextTitle: string;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  onClose: () => void;
}

/** 1問を解いて、答え合わせまでする画面。時間制限も自動送りもない。問題ごとに key を変えて使う。 */
export const QuestionView: React.FC<QuestionViewProps> = ({
  question,
  title,
  index,
  total,
  followUp,
  nextTitle,
  onAnswer,
  onNext,
  onClose,
}) => {
  const { colors, mode, onAccent } = useTheme();
  /** 選んだ choices の番号。並べかえは選んだ順、ほかは1つだけ。 */
  const [picked, setPicked] = useState<number[]>([]);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);

  const response = picked.map((i) => question.choices[i]).join(' ');
  const needed = question.kind === 'order' ? question.accepted[0].split(' ').length : 1;
  const ready = picked.length >= needed;
  const hasDecoy = question.kind === 'order' && question.choices.length > needed;

  const check = () => {
    const ok = question.kind === 'order' ? question.accepted.includes(response) : response === question.answer;
    setResult(ok ? 'correct' : 'wrong');
    onAnswer(ok);
  };

  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const card = {
    backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF',
    borderColor: colors.primary[200],
  };
  const tray = { backgroundColor: mode === 'dark' ? colors.background.cream : HARU_BACKGROUND };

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
              onPress={() => speak(q.ko)}
              accessibilityRole="button"
              accessibilityLabel="音声を聞く"
            >
              <Icon name="speaker" size={50} color={onAccent} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.slow, { backgroundColor: colors.mint[100] }]}
              onPress={() => speak(q.ko, { slow: true })}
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

  return (
    <QuestionFrame
      index={index}
      total={total}
      title={title}
      heading={instructionFor(question)}
      ready={ready}
      result={result}
      answers={[
        { text: answerKo, meaning: question.ja, speech: answerKo },
        ...(reply ? [{ text: reply, label: '合う返事', speech: reply }] : []),
      ]}
      note={note}
      followUp={followUp}
      nextTitle={nextTitle}
      onCheck={check}
      onNext={onNext}
      onClose={onClose}
    >
      {body(question)}
    </QuestionFrame>
  );
};

const styles = StyleSheet.create({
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
});
