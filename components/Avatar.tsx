import React from 'react';
import { StyleSheet, View } from 'react-native';
import { HARU_BACKGROUND } from '../constants/appearance';
import { useTheme } from '../contexts/ThemeContext';
import { Companion } from './Companion';

/** 選んだキャラクターの丸いアイコン。 */
export const Avatar: React.FC<{ character?: string; size: number }> = ({ character, size }) => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, borderColor: colors.sage[500] },
      ]}
    >
      <Companion character={character} size={size * 0.84} />
    </View>
  );
};

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    backgroundColor: HARU_BACKGROUND,
  },
});
