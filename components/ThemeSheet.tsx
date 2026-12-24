import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TINTS } from '../constants/appearance';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { questionsInTheme } from '../data/quizzes';
import { Theme } from '../data/themes';
import { Button } from './Button';
import { Icon } from './Icon';

const COUNTS = [5, 10, 15];

interface ThemeSheetProps {
  /** null なら閉じている。 */
  theme: Theme | null;
  onStart: (theme: Theme, count: number) => void;
  onClose: () => void;
}

/** テーマを選んだあと、何問とくかを決める。 */
export const ThemeSheet: React.FC<ThemeSheetProps> = ({ theme, onStart, onClose }) => {
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const [count, setCount] = useState(COUNTS[0]);
  const ink = { color: colors.primary[800] };

  useEffect(() => {
    if (theme) setCount(COUNTS[0]);
  }, [theme]);

  return (
    <Modal visible={!!theme} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="閉じる" />
      {theme && (
        <View
          style={[styles.sheet, { backgroundColor: colors.background.ivory, paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}
          accessibilityViewIsModal
        >
          <View style={styles.row}>
            <View style={[styles.icon, { backgroundColor: TINTS[theme.tint][mode] }]}>
              <Icon name={theme.icon} color={colors.primary[800]} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.title, ink]} accessibilityRole="header">{theme.title}</Text>
              <Text style={[styles.note, { color: colors.primary[600] }]}>{theme.note}</Text>
            </View>
            <TouchableOpacity style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel="やめる">
              <Icon name="close" color={colors.primary[800]} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.ask, ink]}>何問とく？</Text>
          <View style={styles.counts}>
            {COUNTS.filter((n) => n <= questionsInTheme(theme.id).length).map((n) => (
              <TouchableOpacity
                key={n}
                style={[
                  styles.count,
                  n === count
                    ? { backgroundColor: colors.sage[100], borderColor: colors.sage[500] }
                    : { backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF', borderColor: colors.primary[200] },
                ]}
                onPress={() => setCount(n)}
                accessibilityRole="radio"
                accessibilityState={{ checked: n === count }}
              >
                <Text style={[styles.countText, ink]}>{n}問</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Button title="始める" onPress={() => onStart(theme, count)} fullWidth />
        </View>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.4)' },
  sheet: { padding: 20, gap: 14, borderTopLeftRadius: 28, borderTopRightRadius: 28, marginTop: -28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700' },
  note: { fontSize: TYPOGRAPHY.fontSize.sm, marginTop: 2 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', marginRight: -10 },
  ask: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  counts: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  count: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 2 },
  countText: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
});
