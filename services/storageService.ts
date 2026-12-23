import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, QuizCategory, QuizResult, LearningStats, ThemeMode, CategoryProgress, Badge } from '../types';
import { Appearance, parseAppearance } from '../constants/appearance';
import { DailyProgress, isDayDone } from '../constants/daily';
import { DAILY_UNITS, DAYS_PER_LEVEL } from '../data/dailyItems';
import { daysBetween, localDate } from '../utils/localDate';

const KEYS = {
  USER: '@user',
  CURRENT_USER_ID: '@current_user_id',
  QUIZ_RESULTS: (userId: string) => `@quiz_results_${userId}`,
  LEARNING_STATS: (userId: string) => `@learning_stats_${userId}`,
  THEME_MODE: '@theme_mode',
  APPEARANCE: '@appearance',
  LAUNCH_SEEN: '@launch_seen',
  DAILY: (userId: string) => `@daily_${userId}`,
  CATEGORY_PROGRESS: (userId: string) => `@category_progress_${userId}`,
  BADGES: (userId: string) => `@badges_${userId}`,
};

export const storageService = {
  // Current user ID management
  async saveCurrentUserId(userId: string): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.CURRENT_USER_ID, userId);
    } catch (error) {
      console.error('Error saving current user ID:', error);
      throw error;
    }
  },

  async getCurrentUserId(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(KEYS.CURRENT_USER_ID);
    } catch (error) {
      console.error('Error getting current user ID:', error);
      return null;
    }
  },

  async removeCurrentUserId(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.CURRENT_USER_ID);
    } catch (error) {
      console.error('Error removing current user ID:', error);
      throw error;
    }
  },

  // User management
  async saveUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.USER, JSON.stringify(user));
      await this.saveCurrentUserId(user.id);
    } catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  },

  async getUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(KEYS.USER);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  async removeUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(KEYS.USER);
      await this.removeCurrentUserId();
    } catch (error) {
      console.error('Error removing user:', error);
      throw error;
    }
  },

  // Quiz results management
  async saveQuizResult(result: QuizResult): Promise<void> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        throw new Error('No current user ID found');
      }
      const existingResults = await this.getQuizResults();
      const updatedResults = [...existingResults, result];
      await AsyncStorage.setItem(KEYS.QUIZ_RESULTS(userId), JSON.stringify(updatedResults));
    } catch (error) {
      console.error('Error saving quiz result:', error);
      throw error;
    }
  },

  async getQuizResults(): Promise<QuizResult[]> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return [];
      }
      const resultsData = await AsyncStorage.getItem(KEYS.QUIZ_RESULTS(userId));
      return resultsData ? JSON.parse(resultsData) : [];
    } catch (error) {
      console.error('Error getting quiz results:', error);
      return [];
    }
  },

  async getQuizResultsByCategory(category: string): Promise<QuizResult[]> {
    try {
      const results = await this.getQuizResults();
      return results.filter((result) => result.category === category);
    } catch (error) {
      console.error('Error getting quiz results by category:', error);
      return [];
    }
  },

  // Learning stats management
  async saveLearningStats(stats: LearningStats): Promise<void> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        throw new Error('No current user ID found');
      }
      await AsyncStorage.setItem(KEYS.LEARNING_STATS(userId), JSON.stringify(stats));
    } catch (error) {
      console.error('Error saving learning stats:', error);
      throw error;
    }
  },

  async getLearningStats(): Promise<LearningStats | null> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return null;
      }
      const statsData = await AsyncStorage.getItem(KEYS.LEARNING_STATS(userId));
      if (!statsData) return null;
      const stats: LearningStats = JSON.parse(statsData);
      // 昨日も今日も学習していなければ、連続は途切れている
      return daysBetween(stats.lastStudyDate, localDate()) > 1 ? { ...stats, currentStreak: 0 } : stats;
    } catch (error) {
      console.error('Error getting learning stats:', error);
      return null;
    }
  },

  async updateLearningStats(
    // 「今日の問題」にはカテゴリがない
    result: Pick<QuizResult, 'score' | 'totalQuestions' | 'correctAnswers'> & { category?: QuizCategory }
  ): Promise<void> {
    try {
      const stats = await this.getLearningStats();
      const today = localDate();

      if (!stats) {
        // Create initial stats
        const newStats: LearningStats = {
          totalQuizzesTaken: 1,
          totalCorrectAnswers: result.correctAnswers.length,
          totalQuestions: result.totalQuestions,
          currentStreak: 1,
          longestStreak: 1,
          lastStudyDate: today,
          dailyGoal: 5, // デフォルト値
          categoryStats: result.category
            ? { [result.category]: { quizzesTaken: 1, averageScore: result.score, bestScore: result.score } }
            : {},
        };
        await this.saveLearningStats(newStats);
        return;
      }

      // Update existing stats
      const daysDiff = daysBetween(stats.lastStudyDate, today);

      let newStreak = stats.currentStreak;
      if (daysDiff === 0) {
        // 같은 날에 여러 번 퀴즈를 풀 경우 streak 유지
        // (목표만 먼저 정한 날은 0에서 시작하므로 최소 1)
        newStreak = Math.max(stats.currentStreak, 1);
      } else if (daysDiff === 1) {
        // 하루 연속 학습
        newStreak += 1;
      } else {
        // 2일 이상 차이나면 streak 초기화
        newStreak = 1;
      }

      const categoryStats = result.category && stats.categoryStats[result.category];
      const updatedCategoryStats = categoryStats
        ? {
            quizzesTaken: categoryStats.quizzesTaken + 1,
            averageScore:
              (categoryStats.averageScore * categoryStats.quizzesTaken + result.score) /
              (categoryStats.quizzesTaken + 1),
            bestScore: Math.max(categoryStats.bestScore, result.score),
          }
        : {
            quizzesTaken: 1,
            averageScore: result.score,
            bestScore: result.score,
          };

      const updatedStats: LearningStats = {
        totalQuizzesTaken: stats.totalQuizzesTaken + 1,
        totalCorrectAnswers: stats.totalCorrectAnswers + result.correctAnswers.length,
        totalQuestions: stats.totalQuestions + result.totalQuestions,
        currentStreak: newStreak,
        longestStreak: Math.max(stats.longestStreak, newStreak),
        lastStudyDate: today,
        dailyGoal: stats.dailyGoal || 5, // 既存の目標値を維持、なければデフォルト5
        categoryStats: {
          ...stats.categoryStats,
          ...(result.category && { [result.category]: updatedCategoryStats }),
        },
      };

      await this.saveLearningStats(updatedStats);
    } catch (error) {
      console.error('Error updating learning stats:', error);
      throw error;
    }
  },

  // Theme management
  async saveThemeMode(mode: ThemeMode): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.THEME_MODE, mode);
    } catch (error) {
      console.error('Error saving theme mode:', error);
      throw error;
    }
  },

  async getThemeMode(): Promise<ThemeMode> {
    try {
      const mode = await AsyncStorage.getItem(KEYS.THEME_MODE);
      return (mode as ThemeMode) || 'light';
    } catch (error) {
      console.error('Error getting theme mode:', error);
      return 'light';
    }
  },

  // きせかえ（ユーザーが選んだ見た目）
  async saveAppearance(appearance: Appearance): Promise<void> {
    await AsyncStorage.setItem(KEYS.APPEARANCE, JSON.stringify(appearance));
  },

  async getAppearance(): Promise<Appearance> {
    return parseAppearance(await AsyncStorage.getItem(KEYS.APPEARANCE));
  },

  // 今日の問題。1日分を終えた次の日に、次の日の分へ進む。休んだり途中でやめたりした日は、同じところから
  async getDaily(startLevel: number): Promise<DailyProgress> {
    const date = localDate();
    const answers: DailyProgress['answers'] = { order: [], listening: [], grammar: [] };
    const fresh: DailyProgress = { date, level: startLevel, day: 0, round: 1, answers };
    try {
      const userId = await this.getCurrentUserId();
      const raw = userId && (await AsyncStorage.getItem(KEYS.DAILY(userId)));
      const saved: DailyProgress | null = raw ? JSON.parse(raw) : null;
      // day がないのは、日付で問題を決めていたころの記録
      if (typeof saved?.day !== 'number') return fresh;
      if (saved.date === date || !isDayDone(saved)) return { ...saved, date };

      const { level, day, round } = saved;
      if (day + 1 < DAYS_PER_LEVEL) return { date, level, day: day + 1, round, answers };
      if (level + 1 < DAILY_UNITS.length) return { date, level: level + 1, day: 0, round, answers };
      return { date, level: 0, day: 0, round: round + 1, answers };
    } catch (error) {
      console.error('Error getting daily progress:', error);
      return fresh;
    }
  },

  async saveDaily(progress: DailyProgress): Promise<void> {
    const userId = await this.getCurrentUserId();
    if (!userId) throw new Error('No current user ID found');
    await AsyncStorage.setItem(KEYS.DAILY(userId), JSON.stringify(progress));
  },

  // 起動アニメーション（最初の1回だけ見せる）
  async getLaunchSeen(): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(KEYS.LAUNCH_SEEN)) !== null;
    } catch (error) {
      // 読めないときに毎回待たせないよう、見たことにする
      console.error('Error getting launch flag:', error);
      return true;
    }
  },

  async saveLaunchSeen(): Promise<void> {
    try {
      await AsyncStorage.setItem(KEYS.LAUNCH_SEEN, '1');
    } catch (error) {
      console.error('Error saving launch flag:', error);
    }
  },

  // Clear all data
  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  },

  // Category progress management
  async getCategoryProgress(): Promise<CategoryProgress[]> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return [];
      }
      const progressData = await AsyncStorage.getItem(KEYS.CATEGORY_PROGRESS(userId));
      return progressData ? JSON.parse(progressData) : [];
    } catch (error) {
      console.error('Error getting category progress:', error);
      return [];
    }
  },

  async saveCategoryProgress(progress: CategoryProgress[]): Promise<void> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        throw new Error('No current user ID found');
      }
      await AsyncStorage.setItem(KEYS.CATEGORY_PROGRESS(userId), JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving category progress:', error);
      throw error;
    }
  },

  async updateCategoryProgress(result: QuizResult): Promise<void> {
    try {
      const progress = await this.getCategoryProgress();
      const categoryIndex = progress.findIndex(
        (p) => p.category === result.category
      );

      if (categoryIndex >= 0) {
        const existing = progress[categoryIndex];
        progress[categoryIndex] = {
          ...existing,
          completedQuizzes: existing.completedQuizzes + 1,
          totalQuizzes: existing.totalQuizzes + 1,
          bestScore: Math.max(existing.bestScore, result.score),
          averageScore:
            (existing.averageScore * existing.completedQuizzes + result.score) /
            (existing.completedQuizzes + 1),
        };
      } else {
        progress.push({
          category: result.category,
          level: 'beginner',
          isUnlocked: true,
          completedQuizzes: 1,
          totalQuizzes: 1,
          bestScore: result.score,
          averageScore: result.score,
        });
      }

      await this.saveCategoryProgress(progress);
    } catch (error) {
      console.error('Error updating category progress:', error);
      throw error;
    }
  },

  // Badges management
  async getBadges(): Promise<Badge[]> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        return [];
      }
      const badgesData = await AsyncStorage.getItem(KEYS.BADGES(userId));
      return badgesData ? JSON.parse(badgesData) : [];
    } catch (error) {
      console.error('Error getting badges:', error);
      return [];
    }
  },

  async saveBadges(badges: Badge[]): Promise<void> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        throw new Error('No current user ID found');
      }
      await AsyncStorage.setItem(KEYS.BADGES(userId), JSON.stringify(badges));
    } catch (error) {
      console.error('Error saving badges:', error);
      throw error;
    }
  },

  async unlockBadge(badgeId: string): Promise<void> {
    try {
      const badges = await this.getBadges();
      const badgeIndex = badges.findIndex((b) => b.id === badgeId);

      if (badgeIndex >= 0 && !badges[badgeIndex].unlockedAt) {
        badges[badgeIndex].unlockedAt = new Date().toISOString();
        await this.saveBadges(badges);
      }
    } catch (error) {
      console.error('Error unlocking badge:', error);
      throw error;
    }
  },

  // Daily goal management
  async updateDailyGoal(goal: number): Promise<void> {
    try {
      const stats = await this.getLearningStats();
      if (stats) {
        const updatedStats = { ...stats, dailyGoal: goal };
        await this.saveLearningStats(updatedStats);
      } else {
        // If no stats exist, create initial stats with the goal
        const today = localDate();
        const newStats: LearningStats = {
          totalQuizzesTaken: 0,
          totalCorrectAnswers: 0,
          totalQuestions: 0,
          currentStreak: 0,
          longestStreak: 0,
          lastStudyDate: today,
          dailyGoal: goal,
          categoryStats: {},
        };
        await this.saveLearningStats(newStats);
      }
    } catch (error) {
      console.error('Error updating daily goal:', error);
      throw error;
    }
  },

  async getDailyGoal(): Promise<number> {
    try {
      const stats = await this.getLearningStats();
      return stats?.dailyGoal || 5; // デフォルト: 5
    } catch (error) {
      console.error('Error getting daily goal:', error);
      return 5;
    }
  },

  // Remove incorrect answers from quiz results when answered correctly in review mode
  async removeIncorrectAnswersFromResults(
    category: string,
    questionIds: number[]
  ): Promise<void> {
    try {
      const userId = await this.getCurrentUserId();
      if (!userId) {
        throw new Error('No current user ID found');
      }
      const results = await this.getQuizResults();
      
      // Update results to remove the question IDs from incorrectAnswers
      const updatedResults = results.map((result) => {
        if (result.category === category) {
          const updatedIncorrectAnswers = result.incorrectAnswers.filter(
            (id) => !questionIds.includes(id)
          );
          return {
            ...result,
            incorrectAnswers: updatedIncorrectAnswers,
          };
        }
        return result;
      });

      await AsyncStorage.setItem(KEYS.QUIZ_RESULTS(userId), JSON.stringify(updatedResults));
    } catch (error) {
      console.error('Error removing incorrect answers from results:', error);
      throw error;
    }
  },
};
