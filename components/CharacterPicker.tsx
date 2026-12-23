import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { HARU_BACKGROUND } from '../constants/appearance';
import { HARU_POSES } from '../constants/haru';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { ZodiacPicker } from './Zodiac';

interface CharacterPickerProps {
  selected?: string;
  onSelect: (character: string) => void;
  disabled?: boolean;
}

/** ハルの6ポーズと十二支の12匹から、いっしょに学ぶキャラクターを1つ選ぶ。 */
export const CharacterPicker: React.FC<CharacterPickerProps> = ({ selected, onSelect, disabled }) => {
  const { colors } = useTheme();
  const label = [styles.label, { color: colors.primary[600] }];
  return (
    <View style={styles.container}>
      <Text style={label}>ハル</Text>
      <View style={styles.row}>
        {HARU_POSES.map((pose) => (
          <TouchableOpacity
            key={pose.id}
            testID={pose.id}
            style={[styles.option, { borderColor: pose.id === selected ? colors.sage[500] : HARU_BACKGROUND }]}
            onPress={() => onSelect(pose.id)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityLabel={`ハル ${pose.label}`}
            accessibilityState={{ checked: pose.id === selected, disabled: !!disabled }}
          >
            <Image source={pose.image} style={styles.image} />
          </TouchableOpacity>
        ))}
      </View>
      <Text style={label}>十二支のなかま</Text>
      <ZodiacPicker value={selected} onSelect={onSelect} disabled={disabled} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 340, alignSelf: 'center', gap: SPACING.sm },
  label: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 4 },
  option: {
    flex: 1,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 2,
    backgroundColor: HARU_BACKGROUND,
  },
  image: { width: 42, height: 42 },
});
