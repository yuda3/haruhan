import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Companion } from '../components/Companion';
import { Icon } from '../components/Icon';
import { HARU_BACKGROUND, LAVENDER_PANEL } from '../constants/appearance';
import { findHaru } from '../constants/haru';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { UPCOMING } from '../constants/upcoming';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const WALK = require('../assets/haru/walk.png');
/** 1行の高さ。小さい画面では下限、大きい画面では上限まで広げる。 */
const ROW_MIN = 148;
const ROW_MAX = 190;
const HEADER_AND_FOOTER = 230;
const STOP = 60;
const COMPANION = 120;
const MARGIN = 20;
const GAP = 16;
/** 道は行の高さに合わせて描くので、文字の拡大はここまでにして行も同じだけ高くする。 */
const MAX_FONT_SCALE = 1.5;

/** アップデート予告。選んだキャラクターが「いまここ」に立ち、道の先に準備中のものが並ぶ。 */
export const UpcomingScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { user } = useAuth();
  const { colors, mode } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight, fontScale } = useWindowDimensions();

  const dark = mode === 'dark';
  const width = Math.min(screenWidth, 480);
  const fit = (screenHeight - HEADER_AND_FOOTER) / (UPCOMING.length + 1);
  const row = Math.min(Math.max(fit, ROW_MIN), ROW_MAX) * Math.min(Math.max(fontScale, 1), MAX_FONT_SCALE);
  const height = row * (UPCOMING.length + 1);
  const nowY = height - row / 2;
  const stops = UPCOMING.map((item, i) => {
    const right = i % 2 === 0;
    return {
      ...item,
      right,
      x: right ? width - MARGIN - STOP / 2 - 10 : MARGIN + STOP / 2 + 10,
      y: nowY - row * (i + 1),
      fill: i % 2 === 0 ? colors.sage[100] : LAVENDER_PANEL[mode],
    };
  });

  // キャラクターの絵は少し透けるので、道は絵の下を通さず右上から始める
  const startX = MARGIN + COMPANION + 14;
  const startY = nowY - COMPANION / 2 - 4;
  const road = stops.reduce((path, { x, y }, i) => {
    if (i === 0) return `${path} C ${x - 30} ${startY}, ${x} ${startY - 14}, ${x} ${y}`;
    const from = stops[i - 1];
    // 左右の文字にかからないよう、行と行の間でまとめて横に動く
    const bend = row * 0.9;
    return `${path} C ${from.x} ${from.y - bend}, ${x} ${y + bend}, ${x} ${y}`;
  }, `M ${startX} ${startY}`);

  const ink = { color: colors.primary[800] };
  const sub = { color: colors.primary[600] };
  const label = (title: string, note: string, status: string, fill: string, alignEnd = false) => (
    <>
      <View style={[styles.chip, { backgroundColor: fill }, alignEnd && styles.chipEnd]}>
        <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.chipText, ink]}>{status}</Text>
      </View>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.stopTitle, ink, alignEnd && styles.textEnd]}>{title}</Text>
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.stopNote, sub, alignEnd && styles.textEnd]}>{note}</Text>
    </>
  );

  return (
    <ScrollView
      style={{ backgroundColor: colors.background.ivory }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + SPACING.sm, paddingBottom: Math.max(insets.bottom, SPACING.lg) },
      ]}
    >
      <TouchableOpacity style={styles.back} onPress={onBack} accessibilityRole="button" accessibilityLabel="ホームに戻る">
        <Icon name="back" color={colors.primary[800]} />
      </TouchableOpacity>
      <View style={styles.heading}>
        <Text style={[styles.title, ink]} accessibilityRole="header">つぎのHARUHAN</Text>
        <Text style={[styles.lead, sub]}>いっしょに、すこしずつ先へ。</Text>
      </View>

      <View style={styles.middle}>
        <View style={{ width, height }}>
          <Svg width={width} height={height} style={styles.road}>
            <Path d={road} fill="none" stroke={dark ? colors.primary[100] : colors.sage[200]} strokeWidth={26} strokeLinecap="round" />
            <Path
              d={road}
              fill="none"
              stroke={colors.background.ivory}
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray="2 16"
            />
          </Svg>

          {/* 読み上げが「いまここ」から先へ進むように、近い順に並べる */}
          <View style={[styles.row, { top: nowY - row / 2, height: row }]}>
            <View style={[styles.companion, dark && styles.companionDark]}>
              <Companion
                character={user?.character}
                size={dark ? COMPANION - 24 : COMPANION}
                pose={findHaru(user?.character)?.image ?? WALK}
              />
            </View>
            <View style={styles.flex}>
              {label('今日の問題', '日常会話の7日コース', 'いまここ', dark ? colors.primary[100] : HARU_BACKGROUND)}
            </View>
          </View>

          {stops.map((stop) => (
            <View
              key={stop.title}
              style={[styles.row, styles.stopRow, !stop.right && styles.reverse, { top: stop.y - row / 2, height: row }]}
            >
              <View style={styles.flex}>
                {label(stop.title, stop.description, stop.status, stop.fill, stop.right)}
              </View>
              <View style={[styles.stop, { backgroundColor: stop.fill, borderColor: colors.sage[500] }]}>
                <Icon name={stop.icon} color={colors.primary[800]} />
              </View>
            </View>
          ))}
        </View>
      </View>
      <Text style={[styles.foot, sub]}>内容は変わることがあります。</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  content: { flexGrow: 1 },
  back: { width: 44, height: 44, marginLeft: 10, alignItems: 'center', justifyContent: 'center' },
  heading: { paddingHorizontal: MARGIN },
  title: { fontSize: 28, lineHeight: 40, fontWeight: '700' },
  lead: { fontSize: 15, lineHeight: 24 },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  road: { position: 'absolute', left: 0, top: 0 },
  row: { position: 'absolute', left: MARGIN, right: MARGIN, flexDirection: 'row', alignItems: 'center', gap: GAP },
  stopRow: { left: MARGIN + 10, right: MARGIN + 10 },
  reverse: { flexDirection: 'row-reverse' },
  companion: { width: COMPANION, height: COMPANION, alignItems: 'center', justifyContent: 'center' },
  companionDark: { borderRadius: COMPANION / 2, backgroundColor: HARU_BACKGROUND },
  stop: { width: STOP, height: STOP, borderRadius: STOP / 2, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, borderRadius: 12 },
  chipEnd: { alignSelf: 'flex-end' },
  chipText: { fontSize: 13, lineHeight: 22, fontWeight: '700' },
  stopTitle: { marginTop: 4, fontSize: 17, lineHeight: 24, fontWeight: '700' },
  stopNote: { fontSize: 13, lineHeight: 20 },
  textEnd: { textAlign: 'right' },
  foot: { marginTop: SPACING.md, paddingHorizontal: MARGIN, textAlign: 'center', fontSize: 13, lineHeight: 20 },
});
