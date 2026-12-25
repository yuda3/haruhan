import React from 'react';
import { StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { BORDER_RADIUS, SHADOWS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

interface SettingItemProps {
  icon: string;
  titleJa: string;
  titleKo: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
}

/** 設定の1行。 */
export const SettingItem: React.FC<SettingItemProps> = ({ icon, titleJa, titleKo, onPress, rightElement }) => {
  const { colors } = useTheme();
  return (
    <TouchableOpacity
      style={[styles.item, { backgroundColor: colors.background.cream }]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.left}>
        <Text style={styles.icon}>{icon}</Text>
        <View style={styles.titles}>
          <Text style={[styles.titleJa, { color: colors.primary[600] }]}>{titleJa}</Text>
          <Text style={[styles.titleKo, { color: colors.primary[800] }]}>{titleKo}</Text>
        </View>
      </View>
      {rightElement || <Text style={[styles.arrow, { color: colors.primary[400] }]}>›</Text>}
    </TouchableOpacity>
  );
};

interface SettingSwitchProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export const SettingSwitch: React.FC<SettingSwitchProps> = ({ label, value, onChange }) => {
  const { colors } = useTheme();
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ false: colors.primary[200], true: colors.sage[400] }}
      thumbColor={value ? colors.sage[600] : colors.primary[100]}
    />
  );
};

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.soft,
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  icon: { fontSize: 24, marginRight: SPACING.md },
  titles: { flex: 1 },
  titleJa: { fontSize: TYPOGRAPHY.fontSize.sm, marginBottom: 2 },
  titleKo: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '600' },
  arrow: { fontSize: 24, marginLeft: SPACING.sm },
});
