import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { ChoiceView } from '../components/ChoiceView';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { ResultView } from '../components/ResultView';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { pickQuestions, questionByKey, questionKey, questionsInTheme, quizQuestions } from '../data/quizzes';
import { findTheme } from '../data/themes';
import { storageService } from '../services/storageService';
import { Question, QuizCategory } from '../types';
import { quizExpression } from '../utils/quizExpression';

/** 1回の復習で出す数。 */
export const REVIEW_SIZE = 10;
export const RANDOM_SIZE = 10;

export type QuizSource =
  | { kind: 'review' }
  | { kind: 'random' }
  | { kind: 'theme'; theme: QuizCategory; count: number };

const load = async (source: QuizSource): Promise<Question[]> => {
  if (source.kind === 'theme') return pickQuestions(questionsInTheme(source.theme), source.count);
  if (source.kind === 'random') return pickQuestions(quizQuestions, RANDOM_SIZE);
  const oldest = (await storageService.getMissed()).slice(0, REVIEW_SIZE);
  return pickQuestions(oldest.flatMap((key) => questionByKey(key) ?? []), REVIEW_SIZE);
};

interface QuizScreenProps {
  source: QuizSource;
  onClose: () => void;
}

/** 「練習」の問題。復習・テーマ・おまかせで共通。 */
export const QuizScreen: React.FC<QuizScreenProps> = ({ source, onClose }) => {
  const { user } = useAuth();
  const { colors } = useTheme();
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [index, setIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(0);

  useEffect(() => {
    let active = true;
    load(source).then((loaded) => {
      if (!active) return;
      if (loaded.length === 0) {
        onClose();
        return;
      }
      setQuestions(loaded);
      setAnswers([]);
      setIndex(0);
      setStartedAt(Date.now());
    });
    return () => {
      active = false;
    };
    // 解いている問題は、「もう一度」を押すまで入れ替えない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  if (!questions) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.ivory }}>
        <LoadingIndicator />
      </View>
    );
  }

  const review = source.kind === 'review';
  const title = review ? '復習' : source.kind === 'random' ? 'おまかせ' : findTheme(source.theme)?.title ?? 'テーマ';

  if (index === questions.length) {
    const correct = questions.filter((_, i) => answers[i]);
    const missed = questions.filter((_, i) => !answers[i]);
    const rate = correct.length / questions.length;
    const back = { title: '練習にもどる', onPress: onClose };
    return (
      <ResultView
        label={title}
        title={rate === 1 ? 'ぜんぶせいかい！' : rate >= 0.6 ? 'よくできました！' : 'おつかれさま！'}
        total={questions.length}
        missed={missed.map(quizExpression)}
        correct={correct.map(quizExpression)}
        cheer={rate >= 0.6}
        action={review ? back : { title: 'もう一度', onPress: () => setRound(round + 1) }}
        secondAction={review ? undefined : back}
      />
    );
  }

  const finish = async (all: boolean[]) => {
    if (review || !user) return;
    const ids = (ok: boolean) => questions.filter((_, i) => all[i] === ok).map((q) => q.id);
    const result = {
      score: Math.round((ids(true).length / questions.length) * 100),
      totalQuestions: questions.length,
      correctAnswers: ids(true),
    };
    if (source.kind !== 'theme') {
      await storageService.updateLearningStats(result);
      return;
    }
    const themed = {
      ...result,
      id: Date.now().toString(),
      userId: user.id,
      category: source.theme,
      incorrectAnswers: ids(false),
      completedAt: new Date().toISOString(),
      timeSpent: Math.floor((Date.now() - startedAt) / 1000),
    };
    await storageService.updateLearningStats(themed);
    await storageService.updateCategoryProgress(themed);
    await storageService.saveQuizResult(themed);
  };

  const answer = async (correct: boolean) => {
    const next = [...answers, correct];
    setAnswers(next);
    try {
      // 途中でやめても残るよう、1問ごとに保存する
      if (review ? correct : !correct) await storageService.setMissed(questionKey(questions[index]), !correct);
      if (next.length === questions.length) await finish(next);
    } catch (error) {
      console.error('Error saving quiz:', error);
      Alert.alert('保存できませんでした', '学習の記録に残らないことがあります。');
    }
  };

  const followUp =
    answers[index] === undefined
      ? undefined
      : answers[index]
        ? review
          ? 'もうばっちり！復習から外しました。'
          : undefined
        : review
          ? '復習に残しておきます。'
          : '「練習」の復習に入れました。';

  return (
    <ChoiceView
      key={`${round}-${index}`}
      question={questions[index]}
      title={title}
      index={index}
      total={questions.length}
      followUp={followUp}
      nextTitle={index + 1 === questions.length ? '結果を見る' : 'つぎへ'}
      onAnswer={answer}
      onNext={() => setIndex(index + 1)}
      onClose={onClose}
    />
  );
};
