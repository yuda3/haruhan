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

/** レベルが上がった日のお祝い。 */
export const LevelUp: React.FC<{ level: number }> = ({ level }) => {
  const { colors, onAccent } = useTheme();
  const ink = { color: onAccent };
  return (
    <View style={[styles.up, { backgroundColor: colors.sage[500] }]} accessible accessibilityLabel={`レベルアップ！レベル${level}`}>
      <Text style={[styles.level, ink]}>レベルアップ！</Text>
      <Text style={[styles.newLevel, ink]}>
        <Text style={styles.oldLevel}>Lv.{level - 1} → </Text>Lv.{level}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10 },
  level: { fontSize: 17, lineHeight: 24, fontWeight: '700' },
  track: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  up: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 22 },
  newLevel: { fontSize: 22, lineHeight: 30, fontWeight: '700' },
  oldLevel: { fontSize: 15 },
  next: { fontSize: 13, lineHeight: 20 },
});
