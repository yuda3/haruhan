import React, { useState } from 'react';
import { DAILY_STEPS, DailyProgress, leveledUp, levelOf } from '../constants/daily';
import { questionsFor, toExpression, unitFor } from '../data/dailyQuestions';
import { positionBefore } from '../utils/dailyCourse';
import { Button } from './Button';
import { LearningPath } from './LearningPath';
import { LevelRow } from './LevelBar';
import { LevelUpView } from './LevelUpView';
import { ResultView } from './ResultView';

/** 「今日の問題」9問をすべて終えたときの結果。レベルが上がった日は先にお祝いを見せ、最後に道を1つ進む。 */
export const DailyResult: React.FC<{ progress: DailyProgress; onClose: () => void }> = ({ progress, onClose }) => {
  const { answers } = progress;
  const unit = unitFor(progress);
  const status = levelOf(progress);
  const [walking, setWalking] = useState(false);
  const [celebrating, setCelebrating] = useState(leveledUp(progress));
  if (celebrating) {
    return (
      <LevelUpView level={status.level} finishedDays={progress.finishedDays + 1} onNext={() => setCelebrating(false)} />
    );
  }

  if (walking) {
    return (
      <LearningPath
        progress={progress}
        walkFrom={positionBefore(progress)}
        title="また1日、進みました"
        lead={`これまでに${progress.finishedDays + 1}日ぶん。続きは明日`}
        footer={<Button title="ホームへ" onPress={onClose} fullWidth />}
      />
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
      action={{ title: '学習の道へ', onPress: () => setWalking(true) }}
    />
  );
};
