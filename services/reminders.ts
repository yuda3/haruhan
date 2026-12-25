import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { isDayDone } from '../constants/daily';
import { planReminders } from '../utils/reminders';
import { storageService } from './storageService';

const CHANNEL = 'reminders';

/** お知らせを出してよいか。 */
export const canRemind = async (): Promise<boolean> =>
  Platform.OS !== 'web' && (await Notifications.getPermissionsAsync()).granted;

/** まだ聞いていなければ、許可を求める画面を出す。一度断られていると、画面は出ずに false。 */
export const askToRemind = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    // Android 13 からは、チャンネルがないと許可を求められない
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: '学習のお知らせ',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  return (await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true } })).granted;
};

const sync = async (): Promise<void> => {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  const [userId, settings] = await Promise.all([storageService.getCurrentUserId(), storageService.getReminders()]);
  if (!userId || !(settings.study || settings.lastCall) || !(await canRemind())) return;
  // もう開いているので、届いていたお知らせは片づける
  await Notifications.dismissAllNotificationsAsync();
  for (const { id, date, title, body } of planReminders(settings, isDayDone(await storageService.getDaily()))) {
    await Notifications.scheduleNotificationAsync({
      identifier: id,
      content: { title, body, sound: true },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
    });
  }
};

let last: Promise<void> = Promise.resolve();

/** お知らせを、今の設定と進み具合に合わせて予約し直す。重なって呼ばれても、順番に1つずつ行う。 */
export const syncReminders = (): Promise<void> => {
  last = last.then(sync).catch((error) => console.error('Error scheduling reminders:', error));
  return last;
};
