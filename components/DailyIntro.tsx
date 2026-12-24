import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HARU_BACKGROUND } from '../constants/appearance';
import { LevelStatus } from '../constants/daily';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { findCourse } from '../data/courses';
import { unitAt } from '../data/dailyQuestions';
import { speak, stopSpeaking } from '../services/voice';
import { PathPosition } from '../utils/dailyCourse';
import { Button } from './Button';
import { Companion } from './Companion';
import { Icon } from './Icon';
import { LevelRow } from './LevelBar';

interface DailyIntroProps {
  position: PathPosition;
  /** 終えた日をもう一度解くときは出さない。 */
  level?: LevelStatus;
  onStart: () => void;
  onClose: () => void;
}

/** 1日の最初の問題の前に見せる、その日のテーマ。 */
export const DailyIntro: React.FC<DailyIntroProps> = ({ position, level, onStart, onClose }) => {
  const { user } = useAuth();
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  useEffect(() => () => stopSpeaking(), []);
  const unit = unitAt(position);
  const { course, day } = position;
  const label = course === 'mixed' ? '今日のテーマ' : `${findCourse(course)!.title}　${day + 1}日目`;
  const ink = { color: colors.primary[800] };
  const accent = { color: colors.coral[700] };
  const card = {
    backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF',
    borderColor: colors.primary[100],
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background.ivory }]}>
      <TouchableOpacity
        style={[styles.close, { marginTop: insets.top + SPACING.sm }]}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="やめる"
      >
        <Icon name="close" color={colors.primary[800]} />
      </TouchableOpacity>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        {/* ハルの絵のふちが透けるので、ダークモードでは明るい丸に乗せる */}
        <View style={mode === 'dark' && styles.companionDark}>
          <Companion character={user?.character} size={(mode === 'dark' ? 128 : 160) * (unit.letters ? 0.6 : 1)} />
        </View>
        <Text style={[styles.label, styles.day, accent]}>{label}</Text>
        <Text style={[styles.title, ink]} accessibilityRole="header">{unit.title}</Text>
        {level && (
          <View style={styles.level}>
            <LevelRow status={level} />
          </View>
        )}
        {unit.letters && (
          <>
            <Text style={[styles.tapHint, { color: colors.primary[600] }]}>タップすると、音が聞けます</Text>
            <View style={styles.letters}>
              {unit.letters.map(({ letter, sound, ja }) => (
                <TouchableOpacity
                  key={letter}
                  style={[styles.letter, card]}
                  onPress={() => speak(sound)}
                  accessibilityRole="button"
                  accessibilityLabel={`${letter} ${ja}`}
                  accessibilityHint="音声を聞く"
                >
                  <Text maxFontSizeMultiplier={1.3} style={[styles.letterText, ink]}>{letter}</Text>
                  <Text maxFontSizeMultiplier={1.3} style={[styles.letterJa, { color: colors.primary[600] }]}>{ja}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
        <View style={[styles.card, card]}>
          <View>
            <Text style={[styles.label, accent]}>できるようになること</Text>
            <Text style={[styles.canDo, ink]}>{unit.canDo}</Text>
          </View>
          <View>
            <Text style={[styles.label, accent]}>ポイント</Text>
            <Text style={[styles.point, ink]}>{unit.point}</Text>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
        <Button title="はじめる" onPress={onStart} fullWidth />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  close: { width: 44, height: 44, marginLeft: 10, alignItems: 'center', justifyContent: 'center' },
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingBottom: SPACING.md },
  companionDark: { padding: 16, borderRadius: 80, backgroundColor: HARU_BACKGROUND },
  label: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20, fontWeight: '700' },
  day: { marginTop: 12 },
  title: { fontSize: 28, lineHeight: 40, fontWeight: '700', textAlign: 'center' },
  level: { width: 280, marginTop: 8 },
  tapHint: { fontSize: TYPOGRAPHY.fontSize.sm, marginTop: 12 },
  letters: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 8 },
  letter: { width: '31%', minHeight: 92, alignItems: 'center', justifyContent: 'center', padding: 6, borderRadius: 18, borderWidth: 1.5 },
  letterText: { fontSize: 34, lineHeight: 46, fontWeight: '700' },
  letterJa: { fontSize: 12, lineHeight: 17, textAlign: 'center' },
  card: { width: '100%', marginTop: 20, padding: 18, gap: 14, borderRadius: 22, borderWidth: 1 },
  canDo: { fontSize: 17, lineHeight: 26, fontWeight: '700' },
  point: { fontSize: 15, lineHeight: 25 },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
});
