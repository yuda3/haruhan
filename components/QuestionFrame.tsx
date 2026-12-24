import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HARU_BACKGROUND } from '../constants/appearance';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { stopSpeaking } from '../services/voice';
import { Button } from './Button';
import { Companion } from './Companion';
import { Icon } from './Icon';
import { SpeechButton } from './SpeechButton';
import { StepBar } from './StepBar';

const JUMP = require('../assets/haru/jump.png');
const HEART = require('../assets/haru/heart.png');

export type AnswerResult = 'correct' | 'wrong' | null;

interface Answer {
  text: string;
  /** text の下に出す意味。 */
  meaning?: string;
  /** text の上に出す見出し。 */
  label?: string;
  speech?: string;
}

interface QuestionFrameProps {
  index: number;
  total: number;
  /** 問題の上に小さく出す見出し。 */
  title: string;
  heading: string;
  /** 答え合わせができる状態か。 */
  ready: boolean;
  result: AnswerResult;
  /** 答え合わせのあとに見せる正解。 */
  answers: Answer[];
  note?: string;
  /** 解説の下にそえる一言。 */
  followUp?: string;
  nextTitle: string;
  onCheck: () => void;
  onNext: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

/** 問題を解く画面の枠。上に進み具合、下に答え合わせのボタンと解説。時間制限も自動送りもない。 */
export const QuestionFrame: React.FC<QuestionFrameProps> = ({
  index,
  total,
  title,
  heading,
  ready,
  result,
  answers,
  note,
  followUp,
  nextTitle,
  onCheck,
  onNext,
  onClose,
  children,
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

  const correct = result === 'correct';
  const tone = correct ? colors.mint : colors.coral;
  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const bottom = { paddingBottom: Math.max(insets.bottom, SPACING.lg) };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background.ivory }]}>
      <View style={[styles.header, { paddingTop: insets.top + SPACING.sm }]}>
        <TouchableOpacity style={styles.close} onPress={onClose} accessibilityRole="button" accessibilityLabel="やめる">
          <Icon name="close" color={colors.primary[800]} />
        </TouchableOpacity>
        {/* 横並びに直接置くと、iPhone では画面の幅まで広がって右の数字を押し出す */}
        <View style={styles.flex}>
          <StepBar value={index + 1} total={total} track={colors.primary[100]} />
        </View>
        <Text style={[styles.count, ink]} accessibilityLabel={`${total}問中${index + 1}問目`}>
          {index + 1}/{total}
        </Text>
      </View>

      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <Text style={[styles.kind, { color: colors.coral[700] }]}>{title}</Text>
        <Text style={[styles.heading, ink]} accessibilityRole="header">{heading}</Text>
        {children}
      </ScrollView>

      {result ? (
        <View style={[styles.sheet, bottom, { backgroundColor: tone[100] }]} accessibilityLiveRegion="polite">
          {/* 絵のふちが透けるので、ダークモードでは明るい丸に乗せる */}
          <View style={[styles.haru, mode === 'dark' && styles.haruDark]}>
            <Companion character={user?.character} size={mode === 'dark' ? 74 : 92} pose={correct ? JUMP : HEART} />
          </View>
          <Text style={[styles.resultTitle, { color: tone[800] }]}>{correct ? 'せいかい！' : 'おしい！'}</Text>
          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetContent}>
            {answers.map(({ text, meaning, label, speech }) => (
              <View
                key={text}
                style={[styles.answer, { backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF' }]}
              >
                <View style={styles.flex}>
                  {label && <Text style={[styles.answerJa, sub]}>{label}</Text>}
                  <Text style={[styles.answerKo, ink]}>{text}</Text>
                  {meaning && <Text style={[styles.answerJa, sub]}>{meaning}</Text>}
                </View>
                {speech && <SpeechButton text={speech} size="lg" soft />}
              </View>
            ))}
            {note && <Text style={[styles.note, ink]}>{note}</Text>}
            {followUp && <Text style={[styles.followUp, { color: tone[800] }]}>{followUp}</Text>}
          </ScrollView>
          <Button title={nextTitle} onPress={onNext} fullWidth />
        </View>
      ) : (
        <View style={[styles.footer, bottom]}>
          <Button title="答え合わせ" onPress={onCheck} disabled={!ready} fullWidth />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1, minWidth: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 10, paddingRight: 20 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  count: { fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 48 },
  kind: { fontSize: TYPOGRAPHY.fontSize.sm, fontWeight: '700' },
  heading: { fontSize: TYPOGRAPHY.fontSize.xl, fontWeight: '700', marginTop: 2 },
  footer: { paddingHorizontal: 20, paddingTop: 12 },
  sheet: { maxHeight: '62%', paddingHorizontal: 20, paddingTop: 20, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  haru: { position: 'absolute', right: 18, top: -34, width: 92, height: 92 },
  haruDark: { alignItems: 'center', justifyContent: 'center', borderRadius: 46, backgroundColor: HARU_BACKGROUND },
  resultTitle: { fontSize: 22, fontWeight: '700' },
  sheetScroll: { flexGrow: 0, flexShrink: 1, marginTop: 14, marginBottom: 16 },
  sheetContent: { gap: 12 },
  answer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingLeft: 16, paddingRight: 12, borderRadius: 18 },
  answerKo: { fontSize: TYPOGRAPHY.fontSize.xl, lineHeight: 30, fontWeight: '700' },
  answerJa: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20 },
  note: { fontSize: 15, lineHeight: 24 },
  followUp: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 20, fontWeight: '700' },
});
