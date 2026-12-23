import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HARU_BACKGROUND } from '../constants/appearance';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './Button';
import { Companion } from './Companion';

const JUMP = require('../assets/haru/jump.png');

/** 紙ふぶきの位置（画面の左・上からの％）。文字に重ならないよう、下のほうは両端だけに置く。 */
const CONFETTI: [left: number, top: number][] = [
  [10, 14], [24, 22], [46, 9], [84, 13], [64, 18], [76, 26],
  [30, 6], [92, 25], [5, 35], [93, 41], [6, 52], [91, 56],
];

interface LevelUpViewProps {
  level: number;
  finishedDays: number;
  onNext: () => void;
}

/** レベルが上がった日に、結果の前に見せるお祝い。 */
export const LevelUpView: React.FC<LevelUpViewProps> = ({ level, finishedDays, onNext }) => {
  const { user } = useAuth();
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const dark = mode === 'dark';
  const ink = { color: colors.primary[800] };
  const paper = [colors.coral[400], colors.mint[400], '#B9A2F2', '#FBD158'];

  return (
    <View style={[styles.screen, { backgroundColor: colors.background.ivory }]}>
      {CONFETTI.map(([left, top], i) => (
        <View
          key={i}
          style={[
            styles.confetti,
            i % 2 ? styles.dot : styles.strip,
            { left: `${left}%`, top: `${top}%`, backgroundColor: paper[i % paper.length], transform: [{ rotate: `${i * 37}deg` }] },
          ]}
        />
      ))}
      <ScrollView style={styles.flex} contentContainerStyle={[styles.content, { paddingTop: insets.top + SPACING.md }]}>
        {/* 絵のふちが透けるので、ダークモードでは明るい丸に乗せる */}
        <View style={dark && styles.companionDark}>
          <Companion character={user?.character} size={dark ? 160 : 180} pose={JUMP} />
        </View>
        <View style={styles.text} accessible accessibilityRole="header" accessibilityLabel={`レベルアップ！レベル${level}`}>
          <Text style={[styles.title, { color: colors.coral[700] }]}>レベルアップ！</Text>
          <Text style={[styles.level, ink]}>Lv.{level}</Text>
        </View>
        <Text style={[styles.days, ink]}>これまでに{finishedDays}日ぶん学びました</Text>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
        <Button title="結果を見る" onPress={onNext} fullWidth />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  confetti: { position: 'absolute' },
  dot: { width: 12, height: 12, borderRadius: 6 },
  strip: { width: 9, height: 16, borderRadius: 3 },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingBottom: SPACING.md },
  companionDark: { padding: 20, borderRadius: 100, backgroundColor: HARU_BACKGROUND },
  text: { alignItems: 'center', marginTop: SPACING.md },
  title: { fontSize: 20, lineHeight: 30, fontWeight: '700' },
  level: { fontSize: 60, lineHeight: 72, fontWeight: '700' },
  days: { fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 26, textAlign: 'center' },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
});
