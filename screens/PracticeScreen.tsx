import React, { useCallback, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button } from '../components/Button';
import { Companion } from '../components/Companion';
import { Icon } from '../components/Icon';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { ThemeSheet } from '../components/ThemeSheet';
import { HARU_BACKGROUND, HARU_INK, TINTS } from '../constants/appearance';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { questionsInTheme } from '../data/quizzes';
import { findTheme, Theme, THEMES, timesToUnlock, UNLOCK } from '../data/themes';
import { storageService } from '../services/storageService';
import { QuizSource, RANDOM_SIZE, REVIEW_SIZE } from './QuizScreen';

const READING = require('../assets/haru/book.png');

/** 復習とテーマを1か所に集めた画面。 */
export const PracticeScreen: React.FC<{ onStart: (source: QuizSource) => void }> = ({ onStart }) => {
  const { user } = useAuth();
  const { colors, mode } = useTheme();
  const [data, setData] = useState<{ missed: number; toUnlock: number } | null>(null);
  const [chosen, setChosen] = useState<Theme | null>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([storageService.getMissed(), storageService.getCategoryProgress()]).then(([missed, progress]) => {
        if (active) setData({ missed: missed.length, toUnlock: timesToUnlock(progress) });
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const safeArea = [styles.flex, { backgroundColor: colors.background.ivory }];
  if (!data) {
    return (
      <SafeAreaView style={safeArea}>
        <LoadingIndicator />
      </SafeAreaView>
    );
  }

  const { missed, toUnlock } = data;
  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const panel = {
    backgroundColor: mode === 'dark' ? colors.background.cream : '#FFFFFF',
    borderColor: colors.primary[100],
  };
  const open = THEMES.filter((t) => !t.locked || toUnlock === 0);
  const closed = THEMES.length - open.length;

  return (
    <SafeAreaView style={safeArea}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, ink]} accessibilityRole="header">練習</Text>
          <Text style={[styles.note, sub]}>好きなときに、好きなだけ</Text>
        </View>

        {missed > 0 ? (
          <View style={[styles.review, { backgroundColor: HARU_BACKGROUND, borderColor: colors.sage[500] }]}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={[styles.cardTitle, styles.onHaru]}>まちがえた問題</Text>
                <Text style={[styles.note, styles.onHaru]}>
                  {missed > REVIEW_SIZE ? `${missed}問・${REVIEW_SIZE}問ずつとこう` : `${missed}問・もう一度といてみよう`}
                </Text>
              </View>
              <View style={styles.companion}>
                <Companion character={user?.character} size={88} pose={READING} />
              </View>
            </View>
            <Button title="復習を始める" onPress={() => onStart({ kind: 'review' })} fullWidth />
          </View>
        ) : (
          <View style={[styles.card, styles.row, panel]}>
            <View style={[styles.dot, { backgroundColor: colors.mint[100] }]}>
              <Icon name="check" color={colors.mint[700]} strokeWidth={3} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.cardTitle, ink]}>復習する問題はありません</Text>
              <Text style={[styles.note, sub]}>練習でまちがえると、ここに出ます</Text>
            </View>
          </View>
        )}

        <Text style={[styles.heading, ink]} accessibilityRole="header">テーマからえらぶ</Text>
        <View style={styles.tiles}>
          {open.map((theme) => {
            const total = questionsInTheme(theme.id).length;
            return (
              <TouchableOpacity
                key={theme.id}
                style={[styles.tile, { backgroundColor: TINTS[theme.tint][mode] }]}
                onPress={() => setChosen(theme)}
                accessibilityRole="button"
                accessibilityLabel={`${theme.title} ${total}問`}
              >
                <Icon name={theme.icon} color={colors.primary[800]} />
                <Text style={[styles.tileTitle, ink]}>{theme.title}</Text>
                <Text style={[styles.tileNote, ink]}>{total}問</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {closed > 0 && (
          <View style={[styles.card, styles.row, styles.closed, { borderColor: colors.primary[300] }]} accessible>
            <View style={[styles.dot, { backgroundColor: colors.primary[100] }]}>
              <Icon name="lock" color={colors.primary[600]} />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.tileTitle, styles.closedTitle, ink]}>SNS・コンサートなど{closed}つ</Text>
              <Text style={[styles.tileNote, sub]}>
                {findTheme(UNLOCK.theme)?.title}をあと{toUnlock}回とくと開きます
              </Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.card, styles.row, panel]}
          onPress={() => onStart({ kind: 'random' })}
          accessibilityRole="button"
          accessibilityLabel={`おまかせ${RANDOM_SIZE}問`}
        >
          <View style={[styles.dot, { backgroundColor: TINTS.coral[mode] }]}>
            <Icon name="shuffle" color={colors.primary[800]} />
          </View>
          <View style={styles.flex}>
            <Text style={[styles.cardTitle, ink]}>おまかせ{RANDOM_SIZE}問</Text>
            <Text style={[styles.note, sub]}>ぜんぶのテーマから</Text>
          </View>
          <Icon name="chevron" color={colors.primary[800]} size={18} />
        </TouchableOpacity>
      </ScrollView>
      <ThemeSheet
        theme={chosen}
        onClose={() => setChosen(null)}
        onStart={(theme, count) => {
          setChosen(null);
          onStart({ kind: 'theme', theme: theme.id, count });
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  content: { padding: 20, paddingBottom: SPACING.xl, gap: 12 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 26, fontWeight: '700' },
  heading: { marginTop: 6, fontSize: TYPOGRAPHY.fontSize.base, lineHeight: 24, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  review: { padding: SPACING.md, gap: 14, borderRadius: 22, borderWidth: 2 },
  companion: { marginVertical: -SPACING.sm },
  onHaru: { color: HARU_INK },
  card: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 22, borderWidth: 1 },
  cardTitle: { fontSize: TYPOGRAPHY.fontSize.lg, fontWeight: '700' },
  note: { fontSize: TYPOGRAPHY.fontSize.sm, marginTop: 2 },
  dot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '45%', paddingVertical: 14, paddingHorizontal: SPACING.md, borderRadius: 22 },
  tileTitle: { marginTop: 6, fontSize: TYPOGRAPHY.fontSize.base, fontWeight: '700' },
  tileNote: { fontSize: 13, marginTop: 2 },
  closed: { borderStyle: 'dashed' },
  closedTitle: { marginTop: 0 },
});
