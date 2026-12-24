import React, { useState } from 'react';
import { DailyIntro } from '../components/DailyIntro';
import { QuestionView } from '../components/QuestionView';
import { ResultView } from '../components/ResultView';
import { CourseId, DAILY_STEPS, stepLabel } from '../constants/daily';
import { findCourse } from '../data/courses';
import { getDailyQuestions, toExpression } from '../data/dailyQuestions';

interface ReplayScreenProps {
  course: CourseId;
  /** 0から。 */
  day: number;
  onClose: () => void;
}

/** 終えた日の9問を、もう一度解く画面。何度でもでき、進み具合やレベル、復習の予定は変えない。 */
export const ReplayScreen: React.FC<ReplayScreenProps> = ({ course, day, onClose }) => {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const questions = DAILY_STEPS.flatMap(({ kind }) => getDailyQuestions(kind, course, day).map((question) => ({ kind, question })));

  if (!started) {
    return <DailyIntro position={{ course, day }} onStart={() => setStarted(true)} onClose={onClose} />;
  }

  if (index === questions.length) {
    const pick = (ok: boolean) => questions.filter((_, i) => answers[i] === ok).map(({ question }) => toExpression(question));
    return (
      <ResultView
        label={findCourse(course)!.units[day].title}
        title="おつかれさま！"
        total={questions.length}
        missed={pick(false)}
        correct={pick(true)}
        action={{ title: '学習の道へ', onPress: onClose }}
      />
    );
  }

  const { kind, question } = questions[index];
  return (
    <QuestionView
      key={question.id}
      question={question}
      title={stepLabel(kind, course).title}
      index={index}
      total={questions.length}
      nextTitle={index + 1 === questions.length ? '結果を見る' : 'つぎへ'}
      onAnswer={(correct) => setAnswers([...answers, correct])}
      onNext={() => setIndex(index + 1)}
      onClose={onClose}
    />
  );
};
