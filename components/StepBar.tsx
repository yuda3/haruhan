import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

/** 「3問中2問」を区切りのある棒で見せる。 */
export const StepBar: React.FC<{ value: number; total: number; track: string }> = ({ value, total, track }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={[styles.segment, { backgroundColor: i < value ? colors.sage[500] : track }]} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, flexGrow: 1 },
  segment: { flex: 1, height: 10, borderRadius: 5 },
});
