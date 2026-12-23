import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { HARU_BACKGROUND, HOME_HARU_OPTIONS } from '../constants/appearance';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

/** ホームに出すハルのカード。「なし」なら何も描かない。 */
export const HaruCard: React.FC = () => {
  const { appearance } = useTheme();
  const haru = HOME_HARU_OPTIONS.find((o) => o.id === appearance.homeHaru);
  if (!haru?.image) return null;

  return (
    <View style={styles.card} testID="haru-card">
      <Image source={haru.image} style={styles.image} />
      <Text style={styles.message}>{haru.message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: HARU_BACKGROUND,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.sm,
    marginVertical: SPACING.md,
    gap: SPACING.sm,
  },
  image: { width: 108, height: 108 },
  message: { flex: 1, fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700', color: '#493D38' },
});
