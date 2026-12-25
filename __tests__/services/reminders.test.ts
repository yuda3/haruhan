import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { syncReminders } from '../../services/reminders';
import { storageService } from '../../services/storageService';
import { startDaily } from '../../utils/dailyCourse';

const schedule = jest.mocked(Notifications.scheduleNotificationAsync);
const cancel = jest.mocked(Notifications.cancelAllScheduledNotificationsAsync);
const done = [true, true, true];

beforeEach(async () => {
  jest.useFakeTimers({ now: new Date(2026, 11, 25, 12, 0), doNotFake: ['setImmediate', 'nextTick'] });
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await AsyncStorage.setItem('@current_user_id', 'u1');
  await storageService.saveReminders({ study: true, studyAt: 1200, lastCall: true });
  await storageService.saveDaily(startDaily('hangul', '2026-12-25'));
});
afterEach(() => jest.useRealTimers());

const ids = () => schedule.mock.calls.map(([{ identifier }]) => identifier);

it('まだなら今日から、終えたら明日から予約し直す', async () => {
  await syncReminders();
  expect(ids()).toContain('last-call-2026-12-25');
  schedule.mockClear();
  await storageService.saveDaily({
    ...startDaily('hangul', '2026-12-25'),
    answers: { listening: done, grammar: done, order: done },
  });
  await syncReminders();
  expect(cancel).toHaveBeenCalledTimes(2);
  expect(ids()).not.toContain('last-call-2026-12-25');
  expect(ids()).toContain('last-call-2026-12-26');
});

it('オフ、許可なし、ログアウトのときは、予約を消すだけ', async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ granted: false } as never);
  await syncReminders();
  await storageService.saveReminders({ study: false, studyAt: 1200, lastCall: false });
  await syncReminders();
  await storageService.saveReminders({ study: true, studyAt: 1200, lastCall: true });
  await storageService.removeUser();
  await syncReminders();
  expect(cancel).toHaveBeenCalledTimes(3);
  expect(schedule).not.toHaveBeenCalled();
});

it('重なって呼ばれても、前の予約が終わってから取り消す', async () => {
  const order: string[] = [];
  cancel.mockImplementation(async () => void order.push('cancel'));
  schedule.mockImplementation(async () => (order.push('schedule'), ''));
  await Promise.all([syncReminders(), syncReminders()]);
  expect(order.lastIndexOf('cancel')).toBe(22);
  expect(order).toHaveLength(44);
});
