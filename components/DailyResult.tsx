import React from 'react';
import { DAILY_STEPS, DailyProgress, dayLabel } from '../constants/daily';
import { DAILY_UNITS } from '../data/dailyItems';
import { getDailyQuestions, toExpression } from '../data/dailyQuestions';
import { ResultView } from './ResultView';

/** 「今日の問題」9問をすべて終えたときの結果。 */
export const DailyResult: React.FC<{ progress: DailyProgress; onClose: () => void }> = ({ progress, onClose }) => {
  const { level, day, answers } = progress;
  const results = DAILY_STEPS.flatMap(({ kind }) =>
    getDailyQuestions(kind, level, day).map((q, i) => ({ ok: answers[kind][i], expression: toExpression(q) }))
  );
  return (
    <ResultView
      label={dayLabel(progress)}
      title="今日もおつかれさま！"
      total={results.length}
      canDo={DAILY_UNITS[level][day].canDo}
      missed={results.filter((r) => !r.ok).map((r) => r.expression)}
      correct={results.filter((r) => r.ok).map((r) => r.expression)}
      action={{ title: 'ホームへ', onPress: onClose }}
    />
  );
};
