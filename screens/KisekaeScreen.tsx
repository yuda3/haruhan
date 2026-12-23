import React from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { HaruCard } from '../components/HaruCard';
import { ProgressBar } from '../components/ProgressBar';
import { ACCENT_OPTIONS, HOME_HARU_OPTIONS, ICON_OPTIONS, IconColorId } from '../constants/appearance';
import { BORDER_RADIUS, SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';

export const KisekaeScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { colors, appearance, setAppearance } = useTheme();
  const insets = useSafeAreaInsets();

  const changeIcon = async (icon: IconColorId) => {
    try {
      await setAppearance({ icon });
    } catch (error) {
      console.error('Error changing app icon:', error);
      Alert.alert('アイコンを変更できませんでした', '時間をおいてもう一度お試しください。');
    }
  };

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
      <Text style={[styles.title, { color: colors.primary[800] }]}>きせかえ</Text>
      <Text style={[styles.lead, { color: colors.primary[600] }]}>好きな色とハルを選んで、自分だけのHARUHANに。</Text>

      {heading('アプリアイコン', 'ホーム画面のアイコンが変わります。')}
      <View style={styles.grid}>
        {ICON_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.id}
            testID={`icon-${o.id}`}
            style={optionStyle(o.id === appearance.icon)}
            onPress={() => changeIcon(o.id)}
            accessibilityRole="radio"
            accessibilityLabel={`アイコン ${o.label}`}
            accessibilityState={{ checked: o.id === appearance.icon }}
          >
            <Image source={o.image} style={styles.iconOption} />
            {label(o.label)}
          </TouchableOpacity>
        ))}
      </View>

      {heading('メインカラー', 'ボタンやグラフなど、アプリ全体の色が変わります。')}
      <View style={styles.grid}>
        {ACCENT_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.id}
            testID={`accent-${o.id}`}
            style={optionStyle(o.id === appearance.accent)}
            onPress={() => setAppearance({ accent: o.id })}
            accessibilityRole="radio"
            accessibilityLabel={`メインカラー ${o.label}`}
            accessibilityState={{ checked: o.id === appearance.accent }}
          >
            <View style={[styles.swatch, { backgroundColor: o.scale[500] }]} />
            {label(o.label)}
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.preview} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <ProgressBar progress={60} label="完了率" showPercentage />
        <View style={{ height: SPACING.md }} />
        <Button title="クイズを始める" onPress={() => {}} size="lg" fullWidth />
      </View>

      {heading('ホームのハル', 'ホームでハルが迎えてくれます。')}
      <View style={styles.grid}>
        {HOME_HARU_OPTIONS.map((o) => (
          <TouchableOpacity
            key={o.id}
            testID={`haru-${o.id}`}
            style={optionStyle(o.id === appearance.homeHaru)}
            onPress={() => setAppearance({ homeHaru: o.id })}
            accessibilityRole="radio"
            accessibilityLabel={`ホームのハル ${o.label}`}
            accessibilityState={{ checked: o.id === appearance.homeHaru }}
          >
            {label(o.label)}
          </TouchableOpacity>
        ))}
      </View>
      <HaruCard />

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING['3xl'] },
  back: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', paddingRight: SPACING.md },
  backText: { fontSize: TYPOGRAPHY.fontSize.lg },
  title: { fontSize: TYPOGRAPHY.fontSize['3xl'], fontWeight: '700' },
  lead: { fontSize: TYPOGRAPHY.fontSize.base, marginTop: SPACING.xs, lineHeight: 24 },
  heading: { fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700', marginTop: SPACING.xl },
  note: { fontSize: TYPOGRAPHY.fontSize.sm, marginTop: SPACING.xs, marginBottom: SPACING.md, lineHeight: 20 },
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
});
