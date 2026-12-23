import React from 'react';
import { Alert } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import { ThemeProvider } from '../../contexts/ThemeContext';
import { SettingsScreen } from '../../screens/SettingsScreen';

it('ヘルプとアプリ情報が、今の学習内容を案内する', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const { findByText } = await render(
    <ThemeProvider>
      <SettingsScreen onOpenKisekae={jest.fn()} />
    </ThemeProvider>
  );

  await fireEvent.press(await findByText('ヘルプ・FAQ'));
  expect(alert).toHaveBeenLastCalledWith('ヘルプ・FAQ', expect.stringContaining('1日9問'));

  await fireEvent.press(await findByText('アプリについて'));
  expect(alert).toHaveBeenLastCalledWith(
    'HARUHAN（ハルハン）について',
    expect.stringContaining('日常会話を中心に')
  );
});
