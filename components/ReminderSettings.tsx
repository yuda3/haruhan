import React, { useEffect, useState } from 'react';
import { Alert, AppState, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { askToRemind, canRemind, syncReminders } from '../services/reminders';
import { storageService } from '../services/storageService';
import { lastCallAt, ReminderSettings as Settings, timeLabel } from '../utils/reminders';
import { SettingItem, SettingSwitch } from './SettingItem';
import { TimeField } from './TimeField';

/** 設定の「お知らせ」。 */
export const ReminderSettings: React.FC = () => {
  const { colors } = useTheme();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [allowed, setAllowed] = useState(true);

  useEffect(() => {
    storageService.getReminders().then(setSettings);
    const check = () => canRemind().then(setAllowed);
    check();
    // 端末の設定で許可を変えて、戻ってきたとき
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => appState.remove();
  }, []);

  if (!settings) return null;

  const change = async (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    try {
      await storageService.saveReminders(next);
    } catch (error) {
      console.error('Error saving reminders:', error);
      Alert.alert('保存できませんでした', '時間をおいてもう一度お試しください。');
      return setSettings(settings);
    }
    if (patch.study || patch.lastCall) setAllowed(await askToRemind());
    await syncReminders();
  };

  const allow = async () => {
    const ok = await askToRemind();
    setAllowed(ok);
    if (ok) await syncReminders();
    else await Linking.openSettings();
  };

  const last = lastCallAt(settings);
  const on = settings.study || settings.lastCall;
  const note = [styles.note, { color: colors.primary[600] }];

  return (
    <>
      <SettingItem
        icon="⏰"
        titleJa="学習のお知らせ"
        titleKo="학습 알림"
        rightElement={
          <SettingSwitch label="学習のお知らせ" value={settings.study} onChange={(study) => change({ study })} />
        }
      />
      {settings.study && (
        <View style={styles.time}>
          <Text style={[styles.timeLabel, { color: colors.primary[800] }]}>お知らせする時刻</Text>
          <TimeField label="お知らせする時刻" value={settings.studyAt} onChange={(studyAt) => change({ studyAt })} />
        </View>
      )}
      <View style={{ height: SPACING.sm }} />
      <SettingItem
        icon="🌙"
        titleJa={last === null ? 'まだの日は、夜にもう一度' : `まだの日は、${timeLabel(last)}にもう一度`}
        titleKo="아직 안 한 날 알림"
        rightElement={
          <SettingSwitch
            label="まだの日の、夜のお知らせ"
            value={settings.lastCall}
            onChange={(lastCall) => change({ lastCall })}
          />
        }
      />
      {settings.lastCall && last === null && (
        <Text style={note}>学習のお知らせの時刻がおそいので、夜のお知らせは出ません。</Text>
      )}
      <Text style={note}>今日の問題を終えた日は、どちらも出ません。</Text>
      {on && !allowed && (
        <TouchableOpacity onPress={allow} accessibilityRole="button" style={styles.allow}>
          <Text style={[styles.allowText, { color: colors.coral[800] }]}>
            通知が許可されていないので、お知らせが出ません。タップして許可する ›
          </Text>
        </TouchableOpacity>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.md,
    marginTop: SPACING.xs,
  },
  timeLabel: { flex: 1, fontSize: TYPOGRAPHY.fontSize.base },
  note: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20, marginTop: SPACING.sm, paddingHorizontal: SPACING.md },
  allow: { minHeight: 44, justifyContent: 'center', paddingHorizontal: SPACING.md, marginTop: SPACING.xs },
  allowText: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20, fontWeight: '600' },
});
