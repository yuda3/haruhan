import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Icon } from '../components/Icon';
import { LoadingIndicator } from '../components/LoadingIndicator';
import { TYPOGRAPHY, SPACING, SHADOWS, BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { storageService } from '../services/storageService';
import { CategoryProgress, QuizCategory } from '../types';
import { CATEGORY_CONFIGS } from '../data/categoryConfig';

interface ThemeScreenProps {
  onCategorySelect: (category: QuizCategory) => void;
  onBack: () => void;
}

export const ThemeScreen: React.FC<ThemeScreenProps> = ({ onCategorySelect, onBack }) => {
  const { colors } = useTheme();
  const [categoryProgress, setCategoryProgress] = useState<CategoryProgress[] | null>(null);

  useFocusEffect(
    useCallback(() => {
      storageService.getCategoryProgress().then(setCategoryProgress);
    }, [])
  );

  const isCategoryUnlocked = useCallback(
    (categoryId: QuizCategory): boolean => {
      const categoryConfig = CATEGORY_CONFIGS.find((c) => c.id === categoryId);

      // If no unlock requirement, it's always unlocked
      if (!categoryConfig?.unlockRequirement) {
        return true;
      }

      const requirement = categoryConfig.unlockRequirement;

      // Check if required category is completed
      if (requirement.requiredCategory) {
        const requiredProgress = categoryProgress?.find(
          (p) => p.category === requirement.requiredCategory
        );

        if (!requiredProgress) return false;

        if (
          requiredProgress.completedQuizzes < requirement.minimumQuizzes ||
          requiredProgress.bestScore < requirement.minimumScore
        ) {
          return false;
        }
      }

      return true;
    },
    [categoryProgress]
  );

  const getCategoryProgressData = useCallback(
    (categoryId: QuizCategory) => {
      return categoryProgress?.find((p) => p.category === categoryId);
    },
    [categoryProgress]
  );

  const handleCategoryPress = useCallback(
    (categoryId: QuizCategory) => {
      const unlocked = isCategoryUnlocked(categoryId);

      if (!unlocked) {
        const categoryConfig = CATEGORY_CONFIGS.find((c) => c.id === categoryId);
        const requirement = categoryConfig?.unlockRequirement;

        // K-드라마 카테고리는 준비중 메시지 표시
        if (categoryId === 'kdrama') {
          Alert.alert(
            '準備中',
            'K-ドラマカテゴリーは現在準備中です。もうしばらくお待ちください。'
          );
          return;
        }

        if (requirement?.requiredCategory) {
          const reqConfig = CATEGORY_CONFIGS.find((c) => c.id === requirement.requiredCategory);
          Alert.alert(
            'カテゴリーがロックされています',
            `「${reqConfig?.titleJa}」で${requirement.minimumQuizzes}個以上のクイズを${requirement.minimumScore}点以上で完了してください。`
          );
        }
        return;
      }

      onCategorySelect(categoryId);
    },
    [isCategoryUnlocked, onCategorySelect]
  );

  if (!categoryProgress) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.ivory }]}>
        <LoadingIndicator />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background.ivory }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        bounces={true}
        alwaysBounceVertical={false}
      >
        <TouchableOpacity onPress={onBack} style={styles.back} accessibilityRole="button" accessibilityLabel="ホームに戻る">
          <Icon name="back" color={colors.primary[700]} />
          <Text style={[styles.backText, { color: colors.primary[700] }]}>ホーム</Text>
        </TouchableOpacity>

        {/* Learning Categories */}
        <View style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: colors.primary[800] }]}>
            テーマからえらぶ
          </Text>

          <FlatList
            data={CATEGORY_CONFIGS}
            keyExtractor={(item) => item.id}
            renderItem={({ item: category }) => {
              const unlocked = isCategoryUnlocked(category.id);
              const progressData = getCategoryProgressData(category.id);
              const progressPercentage = progressData
                ? Math.round((progressData.completedQuizzes / 10) * 100)
                : 0;

              return (
                <TouchableOpacity
                  style={[
                    styles.categoryCard,
                    { backgroundColor: colors.background.cream },
                    !unlocked && styles.lockedCategory,
                  ]}
                  onPress={() => handleCategoryPress(category.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.categoryHeader}>
                    <View style={styles.categoryLeft}>
                      <Text style={styles.categoryIcon}>{category.icon}</Text>
                      <View style={styles.categoryText}>
                        <Text style={[styles.categoryTitleJa, { color: colors.primary[600] }]}>
                          {category.titleJa}
                        </Text>
                        <Text style={[styles.categoryTitleKo, { color: colors.primary[800] }]}>
                          {category.titleKo}
                        </Text>
                        <Text
                          style={[
                            styles.categoryDescription,
                            { color: colors.primary[500] },
                          ]}
                        >
                          {category.description}
                        </Text>
                      </View>
                    </View>

                    {!unlocked && (
                      <View style={styles.lockIcon}>
                        <Text style={styles.lockText}>🔒</Text>
                      </View>
                    )}

                    {unlocked && progressData && (
                      <View style={styles.categoryStats}>
                        <Text
                          style={[styles.categoryScore, { color: colors.sage[600] }]}
                        >
                          {progressData.bestScore}点
                        </Text>
                      </View>
                    )}
                  </View>

                  {unlocked && progressData && progressData.completedQuizzes > 0 && (
                    <View style={styles.categoryProgress}>
                      <View
                        style={[
                          styles.categoryProgressBar,
                          { backgroundColor: colors.primary[100] },
                        ]}
                      >
                        <View
                          style={[
                            styles.categoryProgressFill,
                            {
                              width: `${Math.min(progressPercentage, 100)}%`,
                              backgroundColor: colors.sage[500],
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.categoryProgressText, { color: colors.primary[500] }]}>
                        {progressData.completedQuizzes}/10 完了
                      </Text>
                    </View>
                  )}

                  {!unlocked && category.unlockRequirement && (
                    <View
                      style={[
                        styles.unlockRequirement,
                        { backgroundColor: colors.primary[50] },
                      ]}
                    >
                      <Text
                        style={[styles.unlockRequirementText, { color: colors.primary[600] }]}
                      >
                        前のカテゴリーを{category.unlockRequirement.minimumScore}点以上で
                        {category.unlockRequirement.minimumQuizzes}回完了
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            }}
            scrollEnabled={false}
            ListFooterComponent={<View style={{ height: SPACING.xl }} />}
          />
        </View>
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
  contentContainer: {
    padding: SPACING.lg,
    paddingBottom: SPACING['3xl'],
    flexGrow: 1,
  },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', minHeight: 44, paddingRight: SPACING.md },
  backText: { fontSize: TYPOGRAPHY.fontSize.lg },
  categoriesSection: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: TYPOGRAPHY.fontSize.xl,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  categoryCard: {
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.soft,
  },
  lockedCategory: {
    opacity: 0.6,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  categoryLeft: {
    flexDirection: 'row',
    flex: 1,
    gap: SPACING.md,
  },
  categoryIcon: {
    fontSize: 36,
  },
  categoryText: {
    flex: 1,
  },
  categoryTitleJa: {
    fontSize: TYPOGRAPHY.fontSize.sm,
    marginBottom: 2,
  },
  categoryTitleKo: {
    fontSize: TYPOGRAPHY.fontSize.lg,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  categoryDescription: {
    fontSize: TYPOGRAPHY.fontSize.sm,
  },
  lockIcon: {
    marginLeft: SPACING.sm,
  },
  lockText: {
    fontSize: 24,
  },
  categoryStats: {
    alignItems: 'flex-end',
  },
  categoryScore: {
    fontSize: TYPOGRAPHY.fontSize.base,
    fontWeight: '700',
  },
  categoryProgress: {
    marginTop: SPACING.md,
  },
  categoryProgressBar: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: SPACING.xs,
  },
  categoryProgressFill: {
    height: '100%',
    borderRadius: 3,
  },
  categoryProgressText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: 'right',
  },
  unlockRequirement: {
    marginTop: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  unlockRequirementText: {
    fontSize: TYPOGRAPHY.fontSize.xs,
    textAlign: 'center',
  },
});
