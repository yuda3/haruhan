import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SplashScreen from 'expo-splash-screen';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { useReducedMotion } from 'react-native-reanimated';
import App from '../App';
import { LAUNCH_DURATION, STILL_DURATION } from '../screens/LaunchScreen';
import { OPENING_DURATION } from '../components/LoadingIndicator';
import { expo } from '../app.json';
import { HARU_BACKGROUND } from '../constants/appearance';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));
jest.mock('react-native-gesture-handler', () => ({ GestureHandlerRootView: 'View' }));
jest.mock('../screens/LoginScreen', () => {
  const { Text } = require('react-native');
  return { LoginScreen: () => <Text>login</Text> };
});
jest.mock('../navigation/MainNavigator', () => ({ MainNavigator: () => null }));

const tick = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

describe('起動', () => {
  beforeEach(async () => {
    jest.useFakeTimers();
    await AsyncStorage.clear();
    jest.clearAllMocks();
    jest.mocked(useReducedMotion).mockReturnValue(false);
  });
  afterEach(() => jest.useRealTimers());

  it('初回は絵が出てから静止画を消し、アニメーションの後に進む', async () => {
    render(<App />);
    const haru = await screen.findByTestId('launch-haru');
    expect(SplashScreen.hide).not.toHaveBeenCalled();
    fireEvent(haru, 'loadEnd');
    expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
    await tick(LAUNCH_DURATION - 1);
    expect(screen.queryByText('login')).toBeNull();
    await tick(1);
    expect(screen.getByText('login')).toBeTruthy();
    expect(await AsyncStorage.getItem('@launch_seen')).toBe('1');
  });

  it('2回目からは「ㅎ」を1秒見せてから進む', async () => {
    await AsyncStorage.setItem('@launch_seen', '1');
    render(<App />);
    await waitFor(() => expect(screen.getByTestId('loading-hieut')).toBeTruthy());
    expect(screen.queryByTestId('launch-haru')).toBeNull();
    expect(screen.queryByText('login')).toBeNull();
    await tick(OPENING_DURATION);
    expect(screen.getByText('login')).toBeTruthy();
    expect(SplashScreen.hide).toHaveBeenCalled();
  });

  it('動きを減らす設定では完成した絵だけを短く見せる', async () => {
    jest.mocked(useReducedMotion).mockReturnValue(true);
    render(<App />);
    fireEvent(await screen.findByTestId('launch-haru'), 'loadEnd');
    await tick(STILL_DURATION);
    expect(screen.getByText('login')).toBeTruthy();
  });

  it('静止画とアプリ側の背景色が同じ', () => {
    const plugin = expo.plugins.find((p) => p[0] === 'expo-splash-screen') as [string, { backgroundColor: string }];
    expect(plugin[1].backgroundColor).toBe(HARU_BACKGROUND);
  });
});
