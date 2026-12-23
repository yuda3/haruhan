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
} from 'react-native';
import { Button } from '../components/Button';
import { HaruPicker } from '../components/HaruPicker';
import { findHaru, HARU_POSES } from '../constants/haru';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { validateName } from '../utils/nameValidation';

export const LoginScreen: React.FC = () => {
  const [name, setName] = useState('');
  const [selectedCharacter, setSelectedCharacter] = useState<string>(HARU_POSES[0].id);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { login } = useAuth();
  const { colors } = useTheme();

  const handleLogin = async () => {
    const validation = validateName(name);
    
    if (!validation.isValid) {
      setHasError(true);
      setErrorMessage(validation.errorMessage || '名前を入力してください');
      Alert.alert('エラー', validation.errorMessage || '名前を入力してください');
      return;
    }

    try {
      await login(name.trim(), selectedCharacter);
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
            <Image source={(findHaru(selectedCharacter) ?? HARU_POSES[0]).image} style={styles.haru} />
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
                onSubmitEditing={handleLogin}
              />
              {hasError && errorMessage && (
                <Text style={styles.errorMessage}>{errorMessage}</Text>
              )}
            </View>

            <Text style={styles.label}>いっしょに学ぶハルをえらぶ</Text>
            <HaruPicker selected={selectedCharacter} onSelect={setSelectedCharacter} />
          </View>

          <Button title="学習を始める" onPress={handleLogin} size="lg" fullWidth />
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
  // カードの上からハルが顔を出す
  haruWindow: {
    height: 136,
    alignItems: 'center',
    overflow: 'hidden',
  },
  haru: {
    width: 160,
    height: 160,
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
