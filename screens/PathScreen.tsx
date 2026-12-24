import React, { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { Button } from '../components/Button';
import { LearningPath } from '../components/LearningPath';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { CourseKey, DAILY_STEPS, DailyKind, DailyProgress, QUESTIONS_PER_STEP } from '../constants/daily';
import { useTheme } from '../contexts/ThemeContext';
import { storageService } from '../services/storageService';
import { chooseCourse, positionOf } from '../utils/dailyCourse';

interface PathScreenProps {
  onStart: (kind: DailyKind) => void;
  onBack: () => void;
}

/** 学習の道を見て、コースをえらぶ画面。 */
export const PathScreen: React.FC<PathScreenProps> = ({ onStart, onBack }) => {
  const { colors } = useTheme();
  const [progress, setProgress] = useState<DailyProgress | null>(null);

  useEffect(() => {
    storageService.getDaily().then(setProgress);
  }, []);

  if (!progress) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background.ivory }}>
        <LoadingIndicator />
      </View>
    );
  }

  const choose = async (course: CourseKey) => {
    const next = chooseCourse(progress, course);
    try {
      await storageService.saveDaily(next);
      setProgress(next);
    } catch (error) {
      console.error('Error saving course:', error);
      Alert.alert('保存できませんでした', 'もう一度えらんでください。');
    }
  };

  const step = DAILY_STEPS.find(({ kind }) => progress.answers[kind].length < QUESTIONS_PER_STEP);
  const { course, day } = positionOf(progress);
  return (
    <LearningPath
      progress={progress}
      title="学習の道"
      lead={step ? '1日終えるたびに、1つ先へ進みます' : '今日の分はおわり。続きは明日から'}
      onBack={onBack}
      onChoose={choose}
      footer={
        step && (
          <Button title={course === 'mixed' ? 'おさらいを始める' : `${day + 1}日目を始める`} onPress={() => onStart(step.kind)} fullWidth />
        )
      }
    />
  );
};
