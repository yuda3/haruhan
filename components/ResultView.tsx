import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HARU_BACKGROUND } from '../constants/appearance';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { stopSpeaking } from '../services/voice';
import { Expression } from '../types';
import { Button } from './Button';
import { Companion } from './Companion';
import { DailyCelebration } from './DailyCelebration';
import { Icon } from './Icon';
import { SpeechButton } from './SpeechButton';

const JUMP = require('../assets/haru/jump.png');
const HEART = require('../assets/haru/heart.png');
const COMPANION = 96;

interface Action {
  title: string;
  onPress: () => void;
}

interface ResultViewProps {
  label: string;
  /** 見出しの下に置く、レベルの表示。 */
  extra?: React.ReactNode;
  title: string;
  total: number;
  missed: Expression[];
  correct: Expression[];
  /** 今日できるようになったこと。 */
  canDo?: string;
  /** false なら、はげますポーズにする。 */
  cheer?: boolean;
  /** レベルアップで一度回った場合はポーズだけを見せる。 */
  dailyFinish?: 'spin' | 'still';
  action: Action;
  secondAction?: Action;
}

/** 結果画面。点数よりも、まちがえた表現をその場で聞き直せることを優先する。 */
export const ResultView: React.FC<ResultViewProps> = ({
  label,
  extra,
  title,
  total,
  missed,
  correct,
  canDo,
  cheer = true,
  dailyFinish,
  action,
  secondAction,
}) => {
  const { user } = useAuth();
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(
    () => () => {
      stopSpeaking();
    },
    []
  );

  const dark = mode === 'dark';
  const size = dark ? COMPANION - 20 : COMPANION;
  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const accent = { color: colors.coral[700] };
  const card = { backgroundColor: dark ? colors.background.cream : '#FFFFFF', borderColor: colors.primary[100] };
  const soft = { backgroundColor: dark ? colors.primary[100] : HARU_BACKGROUND };
  const heading = (text: string) => (
    <Text style={[styles.heading, ink]} accessibilityRole="header">{text}</Text>
  );

  return (
    <View style={[styles.screen, { backgroundColor: colors.background.ivory }]}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.content, { paddingTop: insets.top + SPACING.md }]}>
        <View style={styles.header}>
          {/* 絵のふちが透けるので、ダークモードでは明るい丸に乗せる */}
          <View style={[styles.companion, dark && styles.companionDark]}>
            {dailyFinish === 'spin' ? (
              <DailyCelebration character={user?.character} size={size} />
            ) : (
              <Companion character={user?.character} size={size} pose={cheer ? JUMP : HEART} thumbsUp={dailyFinish === 'still'} />
            )}
          </View>
          <View style={styles.flex}>
            <Text style={[styles.label, accent]}>{label}</Text>
            <Text style={[styles.title, ink]} accessibilityRole="header">{title}</Text>
            <Text style={[styles.score, ink]}>{total}問中{correct.length}問せいかい</Text>
          </View>
        </View>

        {extra}

        {canDo && (
          <View style={[styles.canDo, soft]}>
            <Text style={[styles.label, accent]}>今日できるようになったこと</Text>
            <Text style={[styles.canDoText, ink]}>{canDo}</Text>
          </View>
        )}

        {missed.length > 0 && heading('もう一度聞いておこう')}
        {missed.map((item, i) => (
          <View key={i} testID="missed" style={[styles.card, card]}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={[styles.missedKo, ink]}>{item.text}</Text>
                <Text style={[styles.meaning, sub]}>{item.meaning}</Text>
              </View>
              {item.speech && <SpeechButton text={item.speech} size="lg" soft />}
            </View>
            {item.note && <Text style={[styles.note, soft, ink]}>{item.note}</Text>}
          </View>
        ))}

        {correct.length > 0 && heading('できた表現')}
        {correct.length > 0 && (
          <View style={[styles.card, styles.list, card]}>
            {correct.map((item, i) => (
              <View
                key={i}
                testID="correct"
                style={[styles.row, styles.listRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.primary[100] }]}
              >
                <Icon name="check" size={20} color={colors.mint[700]} strokeWidth={3} />
                <View style={styles.flex}>
                  <Text style={[styles.correctKo, ink]}>{item.text}</Text>
                  <Text style={[styles.meaning, sub]}>{item.meaning}</Text>
                </View>
                {item.speech && <SpeechButton text={item.speech} size="lg" soft />}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SPACING.lg) }]}>
        <Button title={action.title} onPress={action.onPress} fullWidth />
        {secondAction && <Button title={secondAction.title} onPress={secondAction.onPress} variant="outline" fullWidth />}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  content: { paddingHorizontal: 20, paddingBottom: SPACING.lg, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  companion: { width: COMPANION, height: COMPANION, alignItems: 'center', justifyContent: 'center' },
  companionDark: { borderRadius: COMPANION / 2, backgroundColor: HARU_BACKGROUND },
  label: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20, fontWeight: '700' },
  title: { fontSize: 20, lineHeight: 30, fontWeight: '700' },
  score: { fontSize: 15, lineHeight: 24 },
  canDo: { paddingVertical: 12, paddingHorizontal: 18, borderRadius: 22 },
  canDoText: { fontSize: 17, lineHeight: 26, fontWeight: '700' },
  heading: { marginTop: 4, fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 24, fontWeight: '700' },
  card: { paddingVertical: 14, paddingLeft: 18, paddingRight: 14, borderRadius: 22, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  missedKo: { fontSize: 19, lineHeight: 28, fontWeight: '700' },
  meaning: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20 },
  note: { marginTop: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12, overflow: 'hidden', fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 22 },
  list: { paddingVertical: 4, paddingLeft: 16 },
  listRow: { paddingVertical: 10 },
  correctKo: { fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 24, fontWeight: '700' },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 10 },
});
