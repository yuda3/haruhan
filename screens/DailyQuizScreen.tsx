import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { DailyIntro } from '../components/DailyIntro';
import { DailyResult } from '../components/DailyResult';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { QuestionView } from '../components/QuestionView';
import { DailyKind, DailyProgress, isDayDone, levelOf, QUESTIONS_PER_STEP, stepLabel } from '../constants/daily';
import { useTheme } from '../contexts/ThemeContext';
import { questionsFor } from '../data/dailyQuestions';
import { syncReminders } from '../services/reminders';
import { storageService } from '../services/storageService';
import { positionBefore } from '../utils/dailyCourse';
import { addMissed } from '../utils/dailyReview';
import { localDate } from '../utils/localDate';

interface DailyQuizScreenProps {
  kind: DailyKind;
  onClose: () => void;
}

/** 「今日の問題」の1種類分（3問）。 */
export const DailyQuizScreen: React.FC<DailyQuizScreenProps> = ({ kind, onClose }) => {
  const { colors } = useTheme();
  const [progress, setProgress] = useState<DailyProgress | null>(null);
  const [showIntro, setShowIntro] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    storageService.getDaily().then((saved) => {
      setProgress(saved);
      setIndex(saved.answers[kind].length);
      // その日のテーマは、まだ1問も答えていないときだけ見せる
      setShowIntro(Object.values(saved.answers).every((answers) => answers.length === 0));
    });
  }, [kind]);

  if (progress && showResult) return <DailyResult progress={progress} onClose={onClose} />;

  const question = progress && questionsFor(progress, kind)[index];
  if (!question) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.ivory }}>
        <LoadingIndicator />
      </View>
    );
  }

  if (showIntro) {
    return (
      <DailyIntro
        position={positionBefore(progress)}
        level={levelOf(progress)}
        onStart={() => setShowIntro(false)}
        onClose={onClose}
      />
    );
  }

  const answer = async (correct: boolean) => {
    const answers = [...progress.answers[kind], correct];
    // 0時をまたいで終えたら、終えた日を今日として数える
    const next = { ...progress, date: localDate(), answers: { ...progress.answers, [kind]: answers } };
    setProgress(next);
    try {
      await storageService.saveDaily(next);
      // 終えたら、今日のお知らせを取り消す
      if (isDayDone(next)) syncReminders();
      if (!correct) {
        const review = await storageService.getDailyReview();
        await storageService.saveDailyReview(addMissed(review, question.id, localDate()));
      }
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

  return (
    <QuestionView
      key={question.id}
      question={question}
      title={stepLabel(kind, progress.course).title}
      index={index}
      total={QUESTIONS_PER_STEP}
      followUp={progress.answers[kind][index] === false ? '明日、もう一度出します。' : undefined}
      nextTitle={dayDone ? '結果を見る' : isLast ? 'おわる' : 'つぎへ'}
      onAnswer={answer}
      onNext={() => {
        if (dayDone) setShowResult(true);
        else if (isLast) onClose();
        else setIndex(index + 1);
      }}
      onClose={onClose}
    />
  );
};
