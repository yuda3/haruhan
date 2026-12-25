import React from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { timeLabel } from '../utils/reminders';

interface TimeFieldProps {
  label: string;
  /** 0時からの分。 */
  value: number;
  onChange: (value: number) => void;
}

/** 時刻をえらぶ欄。端末に付いている時刻の画面を使う。 */
export const TimeField: React.FC<TimeFieldProps> = ({ label, value, onChange }) => {
  const { colors, mode } = useTheme();
  const picker = {
    mode: 'time' as const,
    value: new Date(2026, 0, 1, 0, value),
    onValueChange: (_event: unknown, date: Date) => onChange(date.getHours() * 60 + date.getMinutes()),
  };
  if (Platform.OS === 'ios') {
    return (
      <DateTimePicker
        {...picker}
        display="compact"
        locale="ja-JP"
        minuteInterval={5}
        themeVariant={mode}
        accentColor={colors.sage[500]}
        accessibilityLabel={label}
      />
    );
  }
  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: colors.primary[100] }]}
      onPress={() => DateTimePickerAndroid.open({ ...picker, is24Hour: true })}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${timeLabel(value)}`}
    >
      <Text style={[styles.time, { color: colors.primary[800] }]}>{timeLabel(value)}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: SPACING.md, borderRadius: BORDER_RADIUS.md },
  time: { fontSize: TYPOGRAPHY.fontSize.lg, fontWeight: '600' },
});
