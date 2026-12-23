import React, { useState } from 'react';
import { DAILY_STEPS, DailyProgress, leveledUp, levelOf } from '../constants/daily';
import { questionsFor, toExpression, unitFor } from '../data/dailyQuestions';
import { LevelRow } from './LevelBar';
import { LevelUpView } from './LevelUpView';
import { ResultView } from './ResultView';

/** 「今日の問題」9問をすべて終えたときの結果。レベルが上がった日は、先にお祝いを見せる。 */
export const DailyResult: React.FC<{ progress: DailyProgress; onClose: () => void }> = ({ progress, onClose }) => {
  const { answers } = progress;
  const unit = unitFor(progress);
  const status = levelOf(progress);
  const [celebrating, setCelebrating] = useState(leveledUp(progress));
  if (celebrating) {
    return (
      <LevelUpView level={status.level} finishedDays={progress.finishedDays + 1} onNext={() => setCelebrating(false)} />
    );
  }

  const results = DAILY_STEPS.flatMap(({ kind }) =>
    questionsFor(progress, kind).map((q, i) => ({ ok: answers[kind][i], expression: toExpression(q) }))
  );
  return (
    <ResultView
      dailyFinish={leveledUp(progress) ? 'still' : 'spin'}
      label={unit.title}
      title="今日もおつかれさま！"
      total={results.length}
      extra={<LevelRow status={status} />}
      canDo={unit.canDo}
      missed={results.filter((r) => !r.ok).map((r) => r.expression)}
      correct={results.filter((r) => r.ok).map((r) => r.expression)}
      action={{ title: 'ホームへ', onPress: onClose }}
    />
  );
};
