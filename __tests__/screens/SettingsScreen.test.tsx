import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthProvider } from '../../contexts/AuthContext';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { SettingsScreen } from '../../screens/SettingsScreen';

it('ヘルプとアプリ情報が、今の学習内容を案内する', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { findByText } = await render(
    <AuthProvider>
      <ThemeProvider>
        <SettingsScreen onOpenKisekae={jest.fn()} />
      </ThemeProvider>
    </AuthProvider>
  );

  await fireEvent.press(await findByText('ヘルプ・FAQ'));
  expect(alert).toHaveBeenLastCalledWith('ヘルプ・FAQ', expect.stringContaining('1日9問'));

  await fireEvent.press(await findByText('アプリについて'));
  expect(alert).toHaveBeenLastCalledWith(
    'HARUHAN（ハルハン）について',
    expect.stringContaining('日常会話を中心に')
  );
});

it('OK と入力するまで、データを消さない', async () => {
  await AsyncStorage.setItem('@current_user_id', 'u1');
  await AsyncStorage.setItem('@daily_u1', '{}');
  const screen = render(
    <AuthProvider>
      <ThemeProvider>
        <SettingsScreen onOpenKisekae={jest.fn()} />
      </ThemeProvider>
    </AuthProvider>
  );
  const openDialog = async () => fireEvent.press(await screen.findByText('すべてのデータをクリア'));
  const type = (text: string) => fireEvent.changeText(screen.getByLabelText('OK と入力'), text);

  await openDialog();
  fireEvent.press(screen.getByText('全部消す'));
  type('NO');
  fireEvent.press(screen.getByText('全部消す'));
  type('OK');
  fireEvent.press(screen.getByText('やめる'));
  expect(await AsyncStorage.getItem('@daily_u1')).toBe('{}');

  // 開き直したら、入力もやり直し
  await openDialog();
  fireEvent.press(screen.getByText('全部消す'));
  expect(await AsyncStorage.getItem('@daily_u1')).toBe('{}');
  type(' ｏｋ ');
  fireEvent.press(screen.getByText('全部消す'));
  await waitFor(async () => expect(await AsyncStorage.getAllKeys()).toEqual([]));
});
