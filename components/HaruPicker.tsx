import React from 'react';
import { Image, StyleSheet, TouchableOpacity, View } from 'react-native';
import { HARU_BACKGROUND } from '../constants/appearance';
import { HARU_POSES } from '../constants/haru';
import { useTheme } from '../contexts/ThemeContext';

interface HaruPickerProps {
  selected?: string;
  onSelect: (id: string) => void;
}

/** 6つのポーズから1つ選ぶ。 */
export const HaruPicker: React.FC<HaruPickerProps> = ({ selected, onSelect }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.grid}>
      {HARU_POSES.map((pose) => (
        <TouchableOpacity
          key={pose.id}
          testID={pose.id}
          style={[styles.option, { borderColor: pose.id === selected ? colors.sage[500] : HARU_BACKGROUND }]}
          onPress={() => onSelect(pose.id)}
          accessibilityRole="radio"
          accessibilityLabel={`ハル ${pose.label}`}
          accessibilityState={{ checked: pose.id === selected }}
        >
          <Image source={pose.image} style={styles.image} />
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  option: {
    width: '31.5%',
    height: 94,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 3,
    backgroundColor: HARU_BACKGROUND,
  },
  image: { width: 80, height: 80 },
});
