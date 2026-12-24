import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { QuizScreen } from '../../screens/QuizScreen';
import { Question } from '../../types';
import { storageService } from '../../services/storageService';

// Mock dependencies
jest.mock('../../services/storageService');
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  isSpeakingAsync: jest.fn(() => Promise.resolve(false)),
}));
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 'user_123',
      name: 'テストユーザー',
      character: '🐶',
      createdAt: '2025-11-25T00:00:00.000Z',
    },
  }),
}));
jest.mock('../../contexts/ThemeContext', () => ({
  useTheme: () => ({
    colors: {
      background: { ivory: '#FDFBF7', cream: '#F5F1EB' },
      primary: {
        100: '#E8E5DE',
        200: '#D1CCC1',
        400: '#A39E94',
        500: '#8C8779',
        600: '#6B6760',
        700: '#4A4844',
        800: '#2A2926',
      },
      sage: {
        100: '#E8F2ED',
        500: '#7DB49E',
        600: '#6BA08B',
      },
      coral: {
        100: '#FDEEE8',
        500: '#F99B85',
        600: '#E88A74',
      },
    },
  }),
}));

const mockQuestions: Question[] = [
  {
    id: 1,
    category: 'basic',
    questionJa: 'こんにちは',
    question: '안녕하세요',
    options: ['こんにちは', 'おはよう', 'こんばんは', 'さようなら'],
    correctAnswer: 0,
    explanation: '基本的な挨拶です',
    detailedExplanation: 'これは最も一般的な韓国語の挨拶表現です。',
  },
  {
    id: 2,
    category: 'basic',
    questionJa: 'ありがとうございます',
    question: '감사합니다',
    options: ['감사합니다', '미안합니다', '괜찮습니다', '안녕히 가세요'],
    correctAnswer: 0,
    explanation: '感謝の表現です',
    detailedExplanation: '丁寧な感謝の表現として使われます。',
  },
];

describe('QuizScreen', () => {
  const mockOnComplete = jest.fn();
  const mockOnExit = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    // Don't set fake timers by default - let each test decide
    jest.useRealTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should render quiz screen with first question', () => {
    const { getAllByText, getByText } = render(
      <QuizScreen
        questions={mockQuestions}
        category="basic"
        onComplete={mockOnComplete}
        onExit={mockOnExit}
        userName="テストユーザー"
      />
    );

    // 'こんにちは' appears twice: as question and as option
    const elements = getAllByText('こんにちは');
    expect(elements.length).toBeGreaterThan(0);
    expect(getByText('안녕하세요')).toBeTruthy();
    expect(getByText('1 / 2')).toBeTruthy();
  });

  it('should show error message when no questions provided', () => {
    const { getByText } = render(
      <QuizScreen
        questions={[]}
        category="basic"
        onComplete={mockOnComplete}
        onExit={mockOnExit}
      />
    );

    expect(getByText('問題が見つかりませんでした')).toBeTruthy();
  });

  it('should call onExit when exit button is pressed', () => {
    const { getByText } = render(
      <QuizScreen
        questions={mockQuestions}
        category="basic"
        onComplete={mockOnComplete}
        onExit={mockOnExit}
      />
    );

    const exitButton = getByText('×');
    fireEvent.press(exitButton);

    expect(mockOnExit).toHaveBeenCalled();
  });

  describe('回答から結果の保存まで', () => {
    const open = (isReviewMode = false) =>
      render(
        <QuizScreen
          questions={mockQuestions}
          category="basic"
          onComplete={mockOnComplete}
          onExit={mockOnExit}
          isReviewMode={isReviewMode}
        />
      );
    const wait = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

    beforeEach(() => {
      jest.useFakeTimers();
      jest.mocked(storageService.saveQuizResult).mockResolvedValue(undefined);
      jest.mocked(storageService.updateLearningStats).mockResolvedValue(undefined);
      jest.mocked(storageService.updateCategoryProgress).mockResolvedValue(undefined);
      jest.mocked(storageService.removeIncorrectAnswersFromResults).mockResolvedValue(undefined);
    });

    it('正解すると解説を見せ、5秒後に次の問題へ進む', async () => {
      const screen = open();
      fireEvent.press(screen.getByLabelText(/^選択肢: こんにちは/));
      expect(screen.getByText('正解です！')).toBeTruthy();
      expect(screen.getByText('基本的な挨拶です')).toBeTruthy();
      await wait(4900);
      expect(screen.getByText('1 / 2')).toBeTruthy();
      await wait(200);
      expect(screen.getByText('2 / 2')).toBeTruthy();
    });

    it('30秒たつと時間切れになる', async () => {
      const screen = open();
      for (let i = 0; i < 31; i++) await wait(1000);
      expect(screen.getByText('時間切れ')).toBeTruthy();
    });

    it('最後まで解くと、正解とまちがいを分けて保存する', async () => {
      const screen = open();
      fireEvent.press(screen.getByLabelText(/^選択肢: おはよう/));
      expect(screen.getByText('不正解')).toBeTruthy();
      await wait(5100);
      fireEvent.press(screen.getByLabelText(/^選択肢: 감사합니다/));
      await wait(5100);
      await wait(1); // 保存は、画面の更新が終わってから始まる
      expect(mockOnComplete).toHaveBeenCalledTimes(1);
      expect(mockOnComplete).toHaveBeenCalledWith(1, [2], [1]);
      const result = expect.objectContaining({ score: 50, correctAnswers: [2], incorrectAnswers: [1] });
      expect(storageService.saveQuizResult).toHaveBeenCalledWith(result);
      expect(storageService.updateLearningStats).toHaveBeenCalledWith(result);
      expect(storageService.updateCategoryProgress).toHaveBeenCalledWith(result);
    });

    it('復習では結果を保存せず、正解した問題をまちがいの記録から外す', async () => {
      const screen = open(true);
      fireEvent.press(screen.getByLabelText(/^選択肢: こんにちは/));
      await wait(5100);
      fireEvent.press(screen.getByLabelText(/^選択肢: 감사합니다/));
      await wait(5100);
      await wait(1); // 保存は、画面の更新が終わってから始まる
      expect(mockOnComplete).toHaveBeenCalledWith(2, [1, 2], []);
      expect(storageService.removeIncorrectAnswersFromResults).toHaveBeenCalledWith('basic', [1, 2]);
      expect(storageService.saveQuizResult).not.toHaveBeenCalled();
    });
  });
});
