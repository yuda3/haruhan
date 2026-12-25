import React from 'react';
import { Alert, Linking } from 'react-native';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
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

describe('お知らせ', () => {
  const open = async () => {
    await AsyncStorage.clear();
    await AsyncStorage.setItem('@current_user_id', 'u1');
    jest.clearAllMocks();
    const screen = render(
      <AuthProvider>
        <ThemeProvider>
          <SettingsScreen onOpenKisekae={jest.fn()} />
        </ThemeProvider>
      </AuthProvider>
    );
    return { screen, study: await screen.findByLabelText('学習のお知らせ') };
  };
  const saved = async () => JSON.parse((await AsyncStorage.getItem('@reminders'))!);

  it('オンにすると許可を求め、えらんだ時刻で予約する', async () => {
    const { screen, study } = await open();
    expect(screen.queryByLabelText('お知らせする時刻')).toBeNull();
    fireEvent(study, 'valueChange', true);
    await waitFor(() => expect(Notifications.scheduleNotificationAsync).toHaveBeenCalled());
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);

    fireEvent(screen.getByLabelText('お知らせする時刻'), 'valueChange', {}, new Date(2026, 0, 1, 7, 30));
    await waitFor(async () => expect(await saved()).toEqual({ study: true, studyAt: 450, lastCall: false }));
    // 時刻を変えるだけなら、許可は聞き直さない
    expect(Notifications.requestPermissionsAsync).toHaveBeenCalledTimes(1);
  });

  it('許可されていなければ知らせて、端末の設定を開けるようにする', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    const denied = { granted: false } as never;
    const { screen } = await open();
    jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce(denied).mockResolvedValueOnce(denied);
    jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce(denied);
    fireEvent(screen.getByLabelText('まだの日の、夜のお知らせ'), 'valueChange', true);
    fireEvent.press(await screen.findByText(/通知が許可されていない/));
    await waitFor(() => expect(openSettings).toHaveBeenCalled());
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });
});
