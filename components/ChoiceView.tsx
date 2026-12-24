import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { Question } from '../types';
import { isKorean, quizExpression } from '../utils/quizExpression';
import { AnswerResult, QuestionFrame } from './QuestionFrame';
import { SpeechButton } from './SpeechButton';

interface ChoiceViewProps {
  question: Question;
  title: string;
  index: number;
  total: number;
  followUp?: string;
  nextTitle: string;
  onAnswer: (correct: boolean) => void;
  onNext: () => void;
  onClose: () => void;
}

/** テーマの問題（4つから1つ選ぶ）。問題ごとに key を変えて使う。 */
export const ChoiceView: React.FC<ChoiceViewProps> = ({ question, onAnswer, ...frame }) => {
  const { colors, mode } = useTheme();
  const [picked, setPicked] = useState<number | null>(null);
  const [result, setResult] = useState<AnswerResult>(null);
  const { text, meaning, speech } = quizExpression(question);

  const check = () => {
    const ok = picked === question.correctAnswer;
    setResult(ok ? 'correct' : 'wrong');
    onAnswer(ok);
  };

  return (
    <QuestionFrame
      {...frame}
      heading={question.question}
      ready={picked !== null}
      result={result}
      answers={[{ text, meaning: meaning === question.question ? undefined : meaning, speech }]}
      note={[question.explanation, question.detailedExplanation].filter(Boolean).join('\n\n')}
      onCheck={check}
    >
      <View style={styles.options}>
        {question.options.map((option, i) => {
          const selected = picked === i;
          const mark = !result ? undefined : i === question.correctAnswer ? '○' : selected ? '×' : undefined;
          const tone =
            mark === '○'
              ? { backgroundColor: colors.mint[100], borderColor: colors.mint[700] }
              : mark === '×'
                ? { backgroundColor: colors.coral[100], borderColor: colors.coral[700] }
                : selected
                  ? { backgroundColor: colors.sage[50], borderColor: colors.sage[500] }
                  : {
                      backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF',
                      borderColor: colors.primary[200],
                    };
          return (
            <View key={i} style={[styles.option, tone]}>
              <TouchableOpacity
                style={styles.choose}
                onPress={() => setPicked(i)}
                disabled={!!result}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected, disabled: !!result }}
                accessibilityLabel={mark ? `${option} ${mark === '○' ? '正解' : '不正解'}` : option}
              >
                <Text style={[styles.text, { color: colors.primary[800] }]}>{option}</Text>
                {mark && <Text style={[styles.mark, { color: colors.primary[800] }]}>{mark}</Text>}
              </TouchableOpacity>
              {isKorean(option) && <SpeechButton text={option} soft />}
            </View>
          );
        })}
      </View>
    </QuestionFrame>
  );
};

const styles = StyleSheet.create({
  options: { gap: 10, marginTop: 20 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 12, borderRadius: 18, borderWidth: 2 },
  choose: { flex: 1, minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 10, paddingLeft: 18 },
  text: { flexShrink: 1, fontSize: 18, lineHeight: 26, fontWeight: '700' },
  mark: { fontSize: 20, fontWeight: '700' },
});
