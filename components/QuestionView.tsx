import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HARU_BACKGROUND } from '../constants/appearance';
import { TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { DailyQuestion } from '../data/dailyQuestions';
import { speak } from '../services/voice';
import { composeHangul } from '../utils/hangul';
import { Icon } from './Icon';
import { QuestionFrame } from './QuestionFrame';

const instructionFor = (q: DailyQuestion): string => {
  if (q.kind === 'order') return '日本語に合うように、ならべよう';
  if (q.kind === 'letter') return '聞こえた文字は？';
  if (q.kind === 'sound') return 'この文字の音は？';
  if (q.kind === 'build') return '聞こえた文字を作ろう';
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
  const needed = question.kind === 'order' ? question.accepted[0].split(' ').length : question.kind === 'build' ? question.parts.length : 1;
  const ready = picked.length >= needed;
  const hasDecoy = question.kind === 'order' && question.choices.length > needed;

  const check = () => {
    const ok =
      question.kind === 'order'
        ? question.accepted.includes(response)
        : response === (question.kind === 'build' ? question.parts.join(' ') : question.answer);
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

  const toneOf = (choice: string, answer: string, selected: boolean) => {
    const mark = !result ? undefined : choice === answer ? '○' : selected ? '×' : undefined;
    const tone =
      mark === '○'
        ? { backgroundColor: colors.mint[100], borderColor: colors.mint[700] }
        : mark === '×'
          ? { backgroundColor: colors.coral[100], borderColor: colors.coral[700] }
          : selected
            ? { backgroundColor: colors.sage[50], borderColor: colors.sage[500] }
            : card;
    return { mark, tone };
  };

  const choices = (row: boolean, answer: string) => (
    <View style={row ? styles.optionRow : styles.optionColumn}>
      {question.choices.map((choice, i) => {
        const selected = picked[0] === i;
        const { mark, tone } = toneOf(choice, answer, selected);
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

  const audio = (ko: string, small = false) => (
    <View style={[styles.audio, small && styles.audioSmall]}>
      <TouchableOpacity
        style={[styles.play, small && styles.playSmall, { backgroundColor: colors.sage[500] }]}
        onPress={() => speak(ko)}
        accessibilityRole="button"
        accessibilityLabel="音声を聞く"
      >
        <Icon name="speaker" size={small ? 30 : 50} color={onAccent} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.slow, { backgroundColor: colors.mint[100] }]}
        onPress={() => speak(ko, { slow: true })}
        accessibilityRole="button"
        accessibilityLabel="ゆっくり聞く"
      >
        <Text style={[styles.slowText, { color: colors.mint[800] }]}>ゆっくり</Text>
      </TouchableOpacity>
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
          {audio(q.ko)}
          {choices(false, q.answer)}
        </>
      );
    }
    if (q.kind === 'letter') {
      return (
        <>
          {audio(q.ko)}
          <View style={styles.grid}>
            {q.choices.map((choice, i) => {
              const selected = picked[0] === i;
              const { mark, tone } = toneOf(choice, q.answer, selected);
              return (
                <TouchableOpacity
                  key={choice}
                  style={[styles.glyph, tone]}
                  onPress={() => setPicked([i])}
                  disabled={!!result}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected, disabled: !!result }}
                  accessibilityLabel={mark ? `${choice} ${mark === '○' ? '正解' : '不正解'}` : choice}
                >
                  <Text maxFontSizeMultiplier={1.3} style={[styles.glyphText, ink]}>{choice}</Text>
                  {mark && <Text style={[styles.mark, styles.glyphMark, ink]}>{mark}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
        </>
      );
    }
    if (q.kind === 'sound') {
      return (
        <>
          <Text maxFontSizeMultiplier={1.2} style={[styles.big, ink]}>{q.ko}</Text>
          <View style={styles.optionColumn}>
            {q.choices.map((choice, i) => {
              const selected = picked[0] === i;
              const { mark, tone } = toneOf(choice, q.answer, selected);
              return (
                <TouchableOpacity
                  key={choice}
                  testID={`sound-${i}`}
                  style={[styles.option, styles.sound, tone]}
                  onPress={() => {
                    // 答えたあとも、聞きくらべられる
                    if (!result) setPicked([i]);
                    speak(choice);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  accessibilityLabel={`音${i + 1}${mark ? ` ${mark === '○' ? '正解' : '不正解'}` : ''}`}
                  accessibilityHint="音声を聞いてえらぶ"
                >
                  <Icon name="speaker" size={28} color={colors.mint[800]} />
                  <Text style={[styles.optionJa, styles.soundName, ink]}>{result ? choice : `音 ${i + 1}`}</Text>
                  {mark && <Text style={[styles.mark, ink]}>{mark}</Text>}
                </TouchableOpacity>
              );
            })}
          </View>
          <Text style={[styles.trayNote, sub]}>聞きくらべて、1つえらんでください</Text>
        </>
      );
    }
    if (q.kind === 'build') {
      const board = composeHangul(picked.map((i) => q.choices[i]));
      return (
        <>
          {audio(q.ko, true)}
          <Text style={[styles.buildJa, sub]}>{q.ja}</Text>
          <View style={[styles.board, tray, { borderColor: colors.sage[500] }]} testID="board">
            <Text maxFontSizeMultiplier={1} adjustsFontSizeToFit numberOfLines={1} style={[styles.boardText, board.length > 3 && styles.boardLong, ink]}>
              {board || ' '}
            </Text>
          </View>
          <Text style={[styles.trayNote, sub]}>
            使わない部品が{q.choices.length - q.parts.length}つあります{'\n'}もう一度タップすると戻ります
          </Text>
          <View style={styles.parts}>
            {q.choices.map((part, i) => {
              const selected = picked.includes(i);
              return (
                <TouchableOpacity
                  key={i}
                  testID={`part-${i}`}
                  style={[styles.part, card, selected && { backgroundColor: colors.sage[50], borderColor: colors.sage[500] }]}
                  onPress={() => setPicked(selected ? picked.filter((p) => p !== i) : [...picked, i])}
                  disabled={!!result}
                  accessibilityRole="button"
                  accessibilityState={{ selected, disabled: !!result }}
                  accessibilityLabel={part}
                >
                  <Text maxFontSizeMultiplier={1.3} style={[styles.partText, ink]}>{part}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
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
  audioSmall: { marginTop: 16, marginBottom: 8 },
  playSmall: { width: 64, height: 64, borderRadius: 32 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  glyph: { flexBasis: '40%', flexGrow: 1, minHeight: 108, alignItems: 'center', justifyContent: 'center', borderRadius: 22, borderWidth: 2 },
  glyphText: { fontSize: 50, lineHeight: 68, fontWeight: '700' },
  glyphMark: { position: 'absolute', right: 14, top: 8 },
  big: { fontSize: 96, lineHeight: 130, fontWeight: '700', textAlign: 'center', marginVertical: 12 },
  sound: { justifyContent: 'flex-start', gap: 14, minHeight: 64 },
  soundName: { flex: 1 },
  trayNote: { marginTop: 12, textAlign: 'center', fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20 },
  buildJa: { textAlign: 'center', fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 24 },
  board: { alignSelf: 'center', minWidth: 140, maxWidth: '100%', height: 112, marginTop: 8, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: 2, borderStyle: 'dashed' },
  boardText: { fontSize: 56, lineHeight: 78, fontWeight: '700' },
  boardLong: { fontSize: 38, lineHeight: 54 },
  parts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 14 },
  part: { width: '22%', minHeight: 62, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 2 },
  partText: { fontSize: 28, lineHeight: 40, fontWeight: '700' },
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
