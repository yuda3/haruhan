import { BRAND } from '../constants/brand';
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from 'react-native';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS } from '../constants/theme';
import { useAuth } from '../contexts/AuthContext';
import { validateName } from '../utils/nameValidation';

import { ZODIAC, ZodiacPicker } from '../components/Zodiac';

export const LoginScreen: React.FC = () => {
  const [name, setName] = useState('');
  const [selectedCharacter, setSelectedCharacter] = useState<string>(ZODIAC[0][0]);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const { login } = useAuth();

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
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.appTitle}>{BRAND.name}</Text>
            <Text style={styles.subtitle}>{BRAND.tagline}</Text>
          </View>

          {/* Login Card */}
          <Card style={styles.loginCard} variant="elevated">
            <Text style={styles.welcomeText}>ようこそ</Text>
            <Text style={styles.instructionText}>
              名前を入力して学習を始めましょう
            </Text>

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

            <View style={styles.characterContainer}>
              <Text style={styles.label}>キャラクターを選ぶ</Text>
              <ZodiacPicker value={selectedCharacter} onSelect={setSelectedCharacter} />
            </View>

            <Button
              title="始める"
              onPress={handleLogin}
              size="lg"
              variant="primary"
              fullWidth
            />
          </Card>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <FeatureItem icon="📚" text="豊富なカテゴリー" />
            <FeatureItem icon="📊" text="学習履歴の記録" />
            <FeatureItem icon="🌙" text="ダークモード対応" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

interface FeatureItemProps {
  icon: string;
  text: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({ icon, text }) => {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <Text style={styles.featureText}>{text}</Text>
    </View>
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
  header: {
    alignItems: 'center',
    marginBottom: SPACING['2xl'],
  },
  appTitle: {
    fontSize: TYPOGRAPHY.fontSize['4xl'],
    color: COLORS.sage[600],
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    color: COLORS.primary[600],
  },
  loginCard: {
    marginBottom: SPACING.xl,
  },
  welcomeText: {
    fontSize: TYPOGRAPHY.fontSize['2xl'],
    color: COLORS.primary[800],
    fontWeight: '700',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  instructionText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.primary[600],
    marginBottom: SPACING.xl,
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
  characterContainer: {
    marginBottom: SPACING.lg,
  },
  featuresContainer: {
    marginTop: SPACING.xl,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  featureIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  featureText: {
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.primary[700],
  },
});
