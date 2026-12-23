import React from 'react';
import { ResultView } from '../components/ResultView';
import { Question } from '../types';
import { quizExpression } from '../utils/quizExpression';

interface ResultScreenProps {
  label: string;
  questions: Question[];
  incorrectAnswers: number[];
  action: { title: string; onPress: () => void };
  secondAction?: { title: string; onPress: () => void };
}

/** テーマ別クイズと練習の結果。 */
export const ResultScreen: React.FC<ResultScreenProps> = ({ label, questions, incorrectAnswers, action, secondAction }) => {
  const missed = questions.filter((q) => incorrectAnswers.includes(q.id));
  const correct = questions.filter((q) => !incorrectAnswers.includes(q.id));
  const rate = correct.length / questions.length;
  return (
    <ResultView
      label={label}
      title={rate === 1 ? 'ぜんぶせいかい！' : rate >= 0.6 ? 'よくできました！' : 'おつかれさま！'}
      total={questions.length}
      missed={missed.map(quizExpression)}
      correct={correct.map(quizExpression)}
      cheer={rate >= 0.6}
      action={action}
      secondAction={secondAction}
    />
  );
};
