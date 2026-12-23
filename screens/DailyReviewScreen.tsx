import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { QuestionView } from '../components/QuestionView';
import { useTheme } from '../contexts/ThemeContext';
import { questionById } from '../data/dailyQuestions';
import { storageService } from '../services/storageService';
import { answerReview, DailyReview } from '../utils/dailyReview';
import { localDate } from '../utils/localDate';

/** 前にまちがえた問題を、もう一度解く。 */
export const DailyReviewScreen: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { colors } = useTheme();
  const [review, setReview] = useState<DailyReview | null>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    storageService.getDailyReview().then((saved) => {
      setReview(saved);
      setIndex(saved.answers.length);
    });
  }, []);

  const question = review && questionById(review.queue[index]);
  if (!question) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.ivory }}>
        <LoadingIndicator />
      </View>
    );
  }

  const answer = async (correct: boolean) => {
    const next = answerReview(review, correct, localDate());
    setReview(next);
    try {
      await storageService.saveDailyReview(next);
    } catch (error) {
      console.error('Error saving daily review:', error);
      Alert.alert('保存できませんでした', '同じ問題がもう一度出ることがあります。');
    }
  };

  // 答えたあとの予定。待っている中になければ、2回とも正解して終わった問題
  const waiting = review.items.find((item) => item.id === question.id);
  const followUp = !waiting
    ? 'もうばっちり！この問題はこれで終わりです。'
    : waiting.stage === 1
      ? '明日、もう一度出します。'
      : '1週間後に、もう一度出します。';
  const isLast = index + 1 === review.queue.length;

  return (
    <QuestionView
      key={question.id}
      question={question}
      title="もう一度チャレンジ"
      index={index}
      total={review.queue.length}
      followUp={followUp}
      nextTitle={isLast ? 'おわる' : 'つぎへ'}
      onAnswer={answer}
      onNext={() => (isLast ? onClose() : setIndex(index + 1))}
      onClose={onClose}
    />
  );
};
