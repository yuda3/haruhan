import React from 'react';
import { fireEvent, render, within } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { questionKey, questionsInTheme } from '../../data/quizzes';
import { PracticeScreen } from '../../screens/PracticeScreen';

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: (effect: () => void) => require('react').useEffect(effect, [effect]),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const onStart = jest.fn();
const open = async () => {
  const screen = render(<AuthProvider><ThemeProvider><PracticeScreen onStart={onStart} /></ThemeProvider></AuthProvider>);
  await screen.findByText('テーマからえらぶ');
  return screen;
};
const miss = (count: number) =>
  AsyncStorage.setItem('@missed_u1', JSON.stringify(questionsInTheme('basic').slice(0, count).map(questionKey)));

describe('PracticeScreen', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
  });

  it('まちがえた問題があれば復習を始められ、なければその説明を出す', async () => {
    const none = await open();
    expect(none.getByText('復習する問題はありません')).toBeTruthy();
    expect(none.queryByText('復習を始める')).toBeNull();
    none.unmount();

    await miss(8);
    const some = await open();
    expect(some.getByText('8問・もう一度といてみよう')).toBeTruthy();
    fireEvent.press(some.getByText('復習を始める'));
    expect(onStart).toHaveBeenCalledWith({ kind: 'review' });
    some.unmount();

    await miss(11);
    expect((await open()).getByText('11問・10問ずつとこう')).toBeTruthy();
  });

  it('テーマを選ぶと、問題数を決めて始められる', async () => {
    const screen = await open();
    fireEvent.press(screen.getByText('ファンレター'));
    expect(screen.getByText('何問とく？')).toBeTruthy();
    fireEvent.press(screen.getByText('10問'));
    fireEvent.press(screen.getByText('始める'));
    expect(onStart).toHaveBeenCalledWith({ kind: 'theme', theme: 'fanLetter', count: 10 });
    expect(screen.queryByText('何問とく？')).toBeNull();

    fireEvent.press(screen.getByLabelText('おまかせ10問'));
    expect(onStart).toHaveBeenLastCalledWith({ kind: 'random' });
  });

  it('ファンレターを2回とくと、閉じているテーマが開く。足りない問題数は選べない', async () => {
    const progress = (completedQuizzes: number) =>
      AsyncStorage.setItem('@category_progress_u1', JSON.stringify([{ category: 'fanLetter', completedQuizzes }]));
    await progress(1);
    const closed = await open();
    expect(closed.getByText('SNS・コンサートなど4つ')).toBeTruthy();
    expect(closed.getByText('ファンレターをあと1回とくと開きます')).toBeTruthy();
    expect(closed.queryByText('スラング')).toBeNull();
    closed.unmount();

    await progress(2);
    const opened = await open();
    expect(opened.queryByText(/とくと開きます/)).toBeNull();
    fireEvent.press(opened.getByText('スラング'));
    expect(opened.getAllByRole('radio').map((o) => within(o).getByText(/問$/).props.children.join(''))).toEqual(['5問', '10問']);
  });
});
