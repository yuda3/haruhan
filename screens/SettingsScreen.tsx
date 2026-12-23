import { BRAND } from '../constants/brand';
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
} from 'react-native';
import { Card } from '../components/Card';
import { COLORS, TYPOGRAPHY, SPACING, SHADOWS, BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { storageService } from '../services/storageService';

interface SettingItemProps {
  icon: string;
  titleJa: string;
  titleKo: string;
  onPress?: () => void;
  rightElement?: React.ReactNode;
  colors: ReturnType<typeof useTheme>['colors'];
}

const SettingItem: React.FC<SettingItemProps> = ({
  icon,
  titleJa,
  titleKo,
  onPress,
  rightElement,
  colors,
}) => (
  <TouchableOpacity
    style={[styles.settingItem, { backgroundColor: colors.background.cream }]}
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={onPress ? 0.7 : 1}
  >
    <View style={styles.settingLeft}>
      <Text style={styles.settingIcon}>{icon}</Text>
      <View>
        <Text style={[styles.settingTitleJa, { color: colors.primary[600] }]}>{titleJa}</Text>
        <Text style={[styles.settingTitleKo, { color: colors.primary[800] }]}>{titleKo}</Text>
      </View>
    </View>
    {rightElement || (
      <Text style={[styles.settingArrow, { color: colors.primary[400] }]}>›</Text>
    )}
  </TouchableOpacity>
);

export const SettingsScreen: React.FC<{ onOpenKisekae: () => void }> = ({ onOpenKisekae }) => {
  const { colors, mode, toggleTheme } = useTheme();
  const handleClearData = () => {
    if (Platform.OS === 'web') {
      // Web環境での処理
      const confirmMessage = '정말로 모든 데이터를 삭제하시겠습니까? 이 작업은 취소할 수 없습니다.\n\n本当にすべてのデータを削除しますか？この操作は取り消せません。';
      if (window.confirm(confirmMessage)) {
        storageService.clearAll()
          .then(() => {
            window.alert('성공 / 成功\n\n모든 데이터가 삭제되었습니다. 앱을 다시 시작해주세요.\n\nすべてのデータが削除されました。アプリを再起動してください。');
          })
          .catch((error) => {
            console.error('Error clearing data:', error);
            window.alert('오류 / エラー\n\n데이터 삭제에 실패했습니다.\n\nデータの削除に失敗しました。');
          });
      }
    } else {
      // ネイティブ環境での処理
      Alert.alert(
        '모든 데이터 삭제 / データをクリア',
        '정말로 모든 데이터를 삭제하시겠습니까? 이 작업은 취소할 수 없습니다.\n\n本当にすべてのデータを削除しますか？この操作は取り消せません。',
        [
          {
            text: '취소 / キャンセル',
            style: 'cancel',
          },
          {
            text: '삭제 / 削除',
            style: 'destructive',
            onPress: async () => {
              try {
                await storageService.clearAll();
                Alert.alert(
                  '성공 / 成功',
                  '모든 데이터가 삭제되었습니다. 앱을 다시 시작해주세요.\n\nすべてのデータが削除されました。アプリを再起動してください。'
                );
              } catch (error) {
                console.error('Error clearing data:', error);
                Alert.alert(
                  '오류 / エラー',
                  '데이터 삭제에 실패했습니다.\n\nデータの削除に失敗しました。'
                );
              }
            },
          },
        ]
      );
    }
  };

  const handleAbout = () => {
    const title = `${BRAND.name}（ハルハン）について`;
    const message = `バージョン: ${BRAND.version}\n\nK-POPや旅行で使える韓国語をクイズで学べます。\n\n開発: ${BRAND.name} Team`;
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleHelp = () => {
    if (Platform.OS === 'web') {
      window.alert('ヘルプ\n\n使い方:\n\n1. ホーム画面からカテゴリを選択\n2. クイズに挑戦\n3. 結果を確認して復習\n4. 毎日学習して連続記録を伸ばそう！');
    } else {
      Alert.alert(
        'ヘルプ',
        '使い方:\n\n1. ホーム画面からカテゴリを選択\n2. クイズに挑戦\n3. 結果を確認して復習\n4. 毎日学習して連続記録を伸ばそう！'
      );
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.ivory }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.primary[800] }]}>設定</Text>
        </View>

        {/* Appearance Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary[700] }]}>外観</Text>
          <SettingItem
            icon="🎨"
            titleJa="きせかえ"
            titleKo="꾸미기"
            colors={colors}
            onPress={onOpenKisekae}
          />
          <View style={{ height: SPACING.sm }} />
          <SettingItem
            icon="🌓"
            titleJa="ダークモード"
            titleKo="다크 모드"
            colors={colors}
            rightElement={
              <Switch
                value={mode === 'dark'}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.primary[200], true: colors.sage[400] }}
                thumbColor={mode === 'dark' ? colors.sage[600] : colors.primary[100]}
              />
            }
          />
        </View>

        {/* Data Management Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary[700] }]}>
            データ管理
          </Text>
          <SettingItem
            icon="🗑️"
            titleJa="すべてのデータをクリア"
            titleKo="모든 데이터 삭제"
            colors={colors}
            onPress={handleClearData}
          />
        </View>

        {/* Information Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.primary[700] }]}>情報</Text>
          <SettingItem
            icon="❓"
            titleJa="ヘルプ・FAQ"
            titleKo="도움말 · FAQ"
            colors={colors}
            onPress={handleHelp}
          />
          <View style={{ height: SPACING.sm }} />
          <SettingItem
            icon="ℹ️"
            titleJa="アプリについて"
            titleKo="앱 정보"
            colors={colors}
            onPress={handleAbout}
          />
        </View>

        {/* Version */}
        <Text style={[styles.versionText, { color: colors.primary[400] }]}>
          Version {BRAND.version}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xl * 2,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  headerTitle: {
    fontSize: TYPOGRAPHY.fontSize['3xl'],
    fontWeight: '700',
  },
  section: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    fontWeight: '600',
    marginBottom: SPACING.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    ...SHADOWS.soft,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    fontSize: 24,
    marginRight: SPACING.md,
  },
  settingTitleJa: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginBottom: 2,
  },
  settingTitleKo: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: '600',
  },
  settingArrow: {
    fontSize: 24,
    marginLeft: SPACING.sm,
  },
  versionText: {
    textAlign: 'center',
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginTop: SPACING.xl,
  },
});
