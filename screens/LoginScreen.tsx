import { BRAND } from '../constants/brand';
import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Button } from '../components/Button';
import { CharacterPicker } from '../components/CharacterPicker';
import { Companion } from '../components/Companion';
import { Icon } from '../components/Icon';
import { CourseId } from '../constants/daily';
import { HARU_POSES } from '../constants/haru';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { validateName } from '../utils/nameValidation';

/** はじめの質問の答えと、そこから始まるコース。 */
const STARTS: { course: CourseId; mark: string; title: string; note: string }[] = [
  { course: 'hangul', mark: '가', title: 'はじめて', note: '文字の読み方から始めます' },
  { course: 'talk1', mark: '안', title: 'だいたい読める', note: 'あいさつと自己紹介から始めます' },
  { course: 'talk2', mark: '말', title: 'かんたんな文なら話せる', note: 'お願いや約束の会話から始めます' },
];

export const LoginScreen: React.FC = () => {
  const [name, setName] = useState('');
  const [selectedCharacter, setSelectedCharacter] = useState<string>(HARU_POSES[0].id);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [asking, setAsking] = useState(false);
  const [course, setCourse] = useState<CourseId>('hangul');
  // ボタンと同じ、選んだ「きせかえ」の色
  const { colors, onAccent } = useTheme();
  const { login } = useAuth();

  const handleNext = () => {
    const validation = validateName(name);
    
    if (!validation.isValid) {
      setHasError(true);
      setErrorMessage(validation.errorMessage || '名前を入力してください');
      Alert.alert('エラー', validation.errorMessage || '名前を入力してください');
      return;
    }
    setAsking(true);
  };

  const handleLogin = async () => {
    try {
      await login(name.trim(), selectedCharacter, course);
    } catch (error) {
      Alert.alert('エラー', 'ログインに失敗しました');
    }
  };

  const handleNameChange = (text: string) => {
    setName(text);
    // 입력을 시작하면 에러 상태 해제
    if (hasError) {
      const validation = validateName(text);
      if (validation.isValid) {
        setHasError(false);
        setErrorMessage('');
      } else {
        // 실시간 검증 (에러 메시지만 업데이트, Alert는 표시하지 않음)
        setErrorMessage(validation.errorMessage || '');
      }
    }
  };

  if (asking) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <TouchableOpacity style={styles.back} onPress={() => setAsking(false)} accessibilityRole="button" accessibilityLabel="名前の入力に戻る">
          <Icon name="back" color={COLORS.primary[800]} />
        </TouchableOpacity>
        <ScrollView contentContainerStyle={styles.ask}>
          <Companion character={selectedCharacter} size={150} />
          <Text style={styles.question} accessibilityRole="header">ハングルは読めますか？</Text>
          <Text style={styles.questionNote}>あとからいつでも変えられます</Text>
          {STARTS.map((start) => {
            const checked = start.course === course;
            return (
              <TouchableOpacity
                key={start.course}
                style={[styles.start, checked && { borderColor: colors.sage[500], backgroundColor: colors.sage[50] }]}
                onPress={() => setCourse(start.course)}
                accessibilityRole="radio"
                accessibilityState={{ checked }}
                accessibilityLabel={`${start.title}。${start.note}`}
              >
                <View style={[styles.mark, checked && { backgroundColor: colors.sage[500] }]}>
                  <Text style={[styles.markText, checked && { color: onAccent }]}>{start.mark}</Text>
                </View>
                <View style={styles.startText}>
                  <Text style={styles.startTitle}>{start.title}</Text>
                  <Text style={styles.startNote}>{start.note}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
        <View style={styles.footer}>
          <Button title="学習を始める" onPress={handleLogin} size="lg" fullWidth />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Image
            source={require('../assets/launch/wordmark.png')}
            style={styles.wordmark}
            accessible
            accessibilityLabel={BRAND.name}
          />
          <View style={styles.haruWindow}>
            <Companion character={selectedCharacter} size={160} />
          </View>

          <View style={styles.card}>
            <Text style={styles.welcomeText} accessibilityRole="header">ようこそ！</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>お名前</Text>
              <TextInput
                style={[
                  styles.input,
                  hasError && styles.inputError,
                ]}
                value={name}
                onChangeText={handleNameChange}
                placeholder="田中太郎"
                placeholderTextColor={COLORS.primary[300]}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="done"
                onSubmitEditing={handleNext}
              />
              {hasError && errorMessage && (
                <Text style={styles.errorMessage}>{errorMessage}</Text>
              )}
            </View>

            <Text style={styles.label}>いっしょに学ぶなかまをえらぶ</Text>
            <CharacterPicker selected={selectedCharacter} onSelect={setSelectedCharacter} />
          </View>

          <Button title="つぎへ" onPress={handleNext} size="lg" fullWidth />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background.ivory,
  },
  back: { width: 44, height: 44, marginLeft: 10, marginTop: SPACING.sm, alignItems: 'center', justifyContent: 'center' },
  ask: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.lg, gap: 12 },
  question: { fontSize: TYPOGRAPHY.fontSize['2xl'], fontWeight: '700', color: COLORS.primary[800], textAlign: 'center' },
  questionNote: { fontSize: TYPOGRAPHY.fontSize.sm, color: COLORS.primary[600], marginBottom: SPACING.sm },
  start: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: SPACING.md,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.primary[100],
    backgroundColor: '#FFFFFF',
  },
  mark: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.primary[100] },
  markText: { fontSize: 20, fontWeight: '700', color: COLORS.primary[800] },
  startText: { flex: 1 },
  startTitle: { fontSize: 17, lineHeight: 25, fontWeight: '700', color: COLORS.primary[800] },
  startNote: { fontSize: TYPOGRAPHY.fontSize.sm, lineHeight: 21, color: COLORS.primary[600] },
  footer: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING['3xl'],
    flexGrow: 1,
  },
  wordmark: {
    width: 190,
    height: 34,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: SPACING.lg,
  },
  // カードの上からキャラクターが顔を出す
  haruWindow: {
    height: 136,
    alignItems: 'center',
    overflow: 'hidden',
  },
  card: {
    padding: 20,
    marginBottom: 18,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.primary[100],
    backgroundColor: '#FFFFFF',
  },
  welcomeText: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    color: COLORS.primary[800],
    fontWeight: '700',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.primary[700],
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.background.ivory,
    borderWidth: 1.5,
    borderColor: COLORS.primary[200],
    borderRadius: 12,
    padding: SPACING.md,
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.primary[800],
    fontFamily: TYPOGRAPHY.fontFamily.regular,
  },
  inputError: {
    borderColor: COLORS.coral[500],
    borderWidth: 2,
    backgroundColor: COLORS.coral[50],
  },
  errorMessage: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    color: COLORS.coral[600],
    marginTop: SPACING.xs,
    fontWeight: '500',
  },
});
