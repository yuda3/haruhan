import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { HARU_BACKGROUND } from '../constants/appearance';
import { findHaru, HARU_POSES } from '../constants/haru';
import { useTheme } from '../contexts/ThemeContext';

/** 選んだハル。以前のバージョンで動物の絵文字を選んだ人にはその絵文字を出す。 */
export const Avatar: React.FC<{ character?: string; size: number }> = ({ character, size }) => {
  const { colors } = useTheme();
  const isEmoji = !!character && character !== '👤' && !findHaru(character);
  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, borderRadius: size / 2, borderColor: colors.sage[500] },
      ]}
    >
      {isEmoji ? (
        <Text style={{ fontSize: size * 0.5 }}>{character}</Text>
      ) : (
        <Image
          source={(findHaru(character) ?? HARU_POSES[0]).image}
          style={{ width: size * 0.84, height: size * 0.84 }}
        />
      )}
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
