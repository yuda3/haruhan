import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { HaruCard } from '../components/HaruCard';
import { ProgressBar } from '../components/ProgressBar';
import { ACCENT_OPTIONS, HOME_HARU_OPTIONS, ICON_OPTIONS } from '../constants/designLab';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

const WALLPAPERS = [
  { id: 'light', color: '#E9EEF3', text: '#2A2824' },
  { id: 'dark', color: '#1C2230', text: '#FFFFFF' },
];

export const DesignLabScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { colors, design, setDesign, resetDesign } = useTheme();
  const insets = useSafeAreaInsets();
  const icon = ICON_OPTIONS.find((o) => o.id === design.icon)!;
  const accent = ACCENT_OPTIONS.find((o) => o.id === design.accent)!;
  const haru = HOME_HARU_OPTIONS.find((o) => o.id === design.homeHaru)!;

  const optionStyle = (selected: boolean) => [
    styles.option,
    {
      backgroundColor: colors.background.cream,
      borderColor: selected ? colors.primary[800] : 'transparent',
    },
  ];
  const heading = (title: string, note: string) => (
    <>
      <Text style={[styles.heading, { color: colors.primary[800] }]}>{title}</Text>
      <Text style={[styles.note, { color: colors.primary[600] }]}>{note}</Text>
    </>
  );
  const label = (text: string) => (
    <Text style={[styles.label, { color: colors.primary[800] }]} numberOfLines={1}>
      {text}
    </Text>
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background.ivory }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + SPACING.md }]}
    >
      <TouchableOpacity onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="設定に戻る">
        <Text style={[styles.backText, { color: colors.primary[700] }]}>‹ 設定</Text>
      </TouchableOpacity>
      <Text style={[styles.title, { color: colors.primary[800] }]}>デザイン実験室</Text>

      {heading('アプリアイコンの背景', '下のプレビューは実寸（60pt と 29pt）。ホーム画面の本物のアイコンは変わりません。')}
      <View style={styles.wallpapers}>
        {WALLPAPERS.map((w) => (
          <View key={w.id} style={[styles.wallpaper, { backgroundColor: w.color }]}>
            <View style={styles.homeIcon}>
              <Image source={icon.image} style={styles.icon60} />
              <Text style={[styles.iconName, { color: w.text }]}>HARUHAN</Text>
            </View>
            <Image source={icon.image} style={styles.icon29} />
          </View>
        ))}
      </View>
      <View style={styles.grid}>
        {ICON_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.id}
            testID={`icon-${o.id}`}
            style={optionStyle(o.id === design.icon)}
            onPress={() => setDesign({ icon: o.id })}
            accessibilityRole="radio"
            accessibilityLabel={`アイコン ${o.label}`}
            accessibilityState={{ checked: o.id === design.icon }}
          >
            <Image source={o.image} style={styles.iconOption} />
            {label(o.label)}
          </TouchableOpacity>
        ))}
      </View>

      {heading('メインカラー', 'ボタン、進捗バー、タブなどアプリ全体の色がすぐ変わります。')}
      <View style={styles.grid}>
        {ACCENT_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.id}
            testID={`accent-${o.id}`}
            style={optionStyle(o.id === design.accent)}
            onPress={() => setDesign({ accent: o.id })}
            accessibilityRole="radio"
            accessibilityLabel={`メインカラー ${o.label}`}
            accessibilityState={{ checked: o.id === design.accent }}
          >
            <View style={[styles.swatch, { backgroundColor: o.scale[500] }]} />
            {label(o.label)}
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.preview}>
        <ProgressBar progress={60} label="完了率" showPercentage />
        <View style={{ height: SPACING.md }} />
        <Button title="クイズを始める" onPress={() => {}} size="lg" fullWidth />
      </View>

      {heading('ホームのハル', 'ホーム画面の上に出すカード。')}
      <View style={styles.grid}>
        {HOME_HARU_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.id}
            testID={`haru-${o.id}`}
            style={optionStyle(o.id === design.homeHaru)}
            onPress={() => setDesign({ homeHaru: o.id })}
            accessibilityRole="radio"
            accessibilityLabel={`ホームのハル ${o.label}`}
            accessibilityState={{ checked: o.id === design.homeHaru }}
          >
            {label(o.label)}
          </TouchableOpacity>
        ))}
      </View>
      <HaruCard />

      <View style={[styles.summary, { backgroundColor: colors.background.cream }]}>
        <Text style={[styles.summaryText, { color: colors.primary[800] }]}>
          {`今の選択\nアイコン: ${icon.label}\nメインカラー: ${accent.label}\nホームのハル: ${haru.label}`}
        </Text>
      </View>
      <Button title="最初に戻す" onPress={resetDesign} variant="outline" fullWidth />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING['3xl'] },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', paddingRight: SPACING.md },
  backText: { fontSize: TYPOGRAPHY.fontSize.lg },
  title: { fontSize: TYPOGRAPHY.fontSize['3xl'], fontWeight: '700' },
  heading: { fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700', marginTop: SPACING.xl },
  note: { fontSize: TYPOGRAPHY.fontSize.sm, marginTop: SPACING.xs, marginBottom: SPACING.md, lineHeight: 20 },
  wallpapers: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  wallpaper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
  },
  homeIcon: { alignItems: 'center' },
  icon60: { width: 60, height: 60 },
  icon29: { width: 29, height: 29 },
  iconName: { fontSize: 11, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: SPACING.sm },
  option: {
    width: '32%',
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
  },
  iconOption: { width: 64, height: 64, marginBottom: SPACING.xs },
  swatch: { width: 40, height: 40, borderRadius: 20, marginBottom: SPACING.xs },
  label: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '600' },
  preview: { marginTop: SPACING.md },
  summary: { padding: SPACING.md, borderRadius: BORDER_RADIUS.md, marginVertical: SPACING.lg },
  summaryText: { fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 26 },
});
