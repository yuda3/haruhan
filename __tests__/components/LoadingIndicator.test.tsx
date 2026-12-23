import React from 'react';
import { act, render } from '@testing-library/react-native';
import { LoadingIndicator, SHOW_AFTER, WALK_AFTER } from '../../components/LoadingIndicator';
import { ThemeProvider } from '../../contexts/ThemeContext';

const tick = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });

describe('LoadingIndicator', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('すぐ終わるなら出さず、待てば「ㅎ」、長引けばハルの散歩に替わる', async () => {
    const screen = render(<ThemeProvider><LoadingIndicator /></ThemeProvider>);
    await tick(SHOW_AFTER - 1);
    expect(screen.queryByLabelText('よみこみ中…')).toBeNull();
    await tick(1);
    expect(screen.getByTestId('loading-hieut')).toBeTruthy();
    await tick(WALK_AFTER - SHOW_AFTER);
    expect(screen.getByTestId('loading-walk')).toBeTruthy();
    expect(screen.queryByTestId('loading-hieut')).toBeNull();
    expect(screen.getByLabelText('よみこみ中…')).toBeTruthy();
  });
});
