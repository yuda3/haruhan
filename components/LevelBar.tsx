import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LevelStatus } from '../constants/daily';
import { useTheme } from '../contexts/ThemeContext';

const untilNext = ({ level, daysLeft }: LevelStatus): string => `あと${daysLeft}日でLv.${level + 1}`;

/** 「Lv.3 ━━━ あと1日でLv.4」。 */
export const LevelRow: React.FC<{ status: LevelStatus }> = ({ status }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessible accessibilityLabel={`レベル${status.level}、${untilNext(status)}`}>
      <Text style={[styles.level, { color: colors.coral[700] }]}>Lv.{status.level}</Text>
      <View style={[styles.track, { backgroundColor: colors.primary[100] }]}>
        <View style={[styles.fill, { width: `${Math.round(status.ratio * 100)}%`, backgroundColor: colors.sage[500] }]} />
      </View>
      <Text style={[styles.next, { color: colors.primary[600] }]}>{untilNext(status)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10 },
  level: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
  track: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  next: { fontSize: 13, lineHeight: 20 },
});
