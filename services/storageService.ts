import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, QuizCategory, QuizResult, LearningStats, ThemeMode, CategoryProgress, Badge } from '../types';
import { Appearance, parseAppearance } from '../constants/appearance';
import { DailyProgress } from '../constants/daily';
import { questionById } from '../data/dailyQuestions';
import { missedInResults, questionByKey } from '../data/quizzes';
import { DailyReview, openReview } from '../utils/dailyReview';
import { toCurrentDaily } from '../utils/migrateDaily';
import { COURSE_BY_LEVEL, levelIndex, openDay, startDaily } from '../utils/dailyCourse';
import { daysBetween, localDate } from '../utils/localDate';
import { DEFAULT_REMINDERS, ReminderSettings } from '../utils/reminders';

const KEYS = {
  USER: '@user',
  CURRENT_USER_ID: '@current_user_id',
  QUIZ_RESULTS: (userId: string) => `@quiz_results_${userId}`,
  LEARNING_STATS: (userId: string) => `@learning_stats_${userId}`,
  THEME_MODE: '@theme_mode',
  APPEARANCE: '@appearance',
  REMINDERS: '@reminders',
  LAUNCH_SEEN: '@launch_seen',
  DAILY: (userId: string) => `@daily_${userId}`,
  DAILY_REVIEW: (userId: string) => `@daily_review_${userId}`,
  MISSED: (userId: string) => `@missed_${userId}`,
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

  // お知らせ
  async saveReminders(reminders: ReminderSettings): Promise<void> {
    await AsyncStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders));
  },

  async getReminders(): Promise<ReminderSettings> {
    try {
      const raw = await AsyncStorage.getItem(KEYS.REMINDERS);
      return raw ? { ...DEFAULT_REMINDERS, ...JSON.parse(raw) } : DEFAULT_REMINDERS;
    } catch (error) {
      console.error('Error getting reminders:', error);
      return DEFAULT_REMINDERS;
    }
  },

  // 今日の問題。1日分を終えた次の日に、次の日の分へ進む。休んだり途中でやめたりした日は、同じところから
  async getDaily(): Promise<DailyProgress> {
    const date = localDate();
    try {
      const userId = await this.getCurrentUserId();
      const raw = userId && (await AsyncStorage.getItem(KEYS.DAILY(userId)));
      const record = raw ? JSON.parse(raw) : null;
      const startGroup = async () => levelIndex((await this.getUser())?.level);
      const saved = await toCurrentDaily(record, startGroup, () => this.getLearningStats());
      return saved ? openDay(saved, date) : startDaily(COURSE_BY_LEVEL[await startGroup()], date);
    } catch (error) {
      console.error('Error getting daily progress:', error);
      return startDaily('talk1', date);
    }
  },

  async saveDaily(progress: DailyProgress): Promise<void> {
    const userId = await this.getCurrentUserId();
    if (!userId) throw new Error('No current user ID found');
    await AsyncStorage.setItem(KEYS.DAILY(userId), JSON.stringify(progress));
  },

  // 「今日の問題」でまちがえた問題の復習
  async getDailyReview(): Promise<DailyReview> {
    let saved: DailyReview | null = null;
    try {
      const userId = await this.getCurrentUserId();
      const raw = userId && (await AsyncStorage.getItem(KEYS.DAILY_REVIEW(userId)));
      if (raw) saved = JSON.parse(raw);
    } catch (error) {
      console.error('Error getting daily review:', error);
    }
    return openReview(saved, localDate(), (id) => !!questionById(id));
  },

  async saveDailyReview(review: DailyReview): Promise<void> {
    const userId = await this.getCurrentUserId();
    if (!userId) throw new Error('No current user ID found');
    await AsyncStorage.setItem(KEYS.DAILY_REVIEW(userId), JSON.stringify(review));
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

  // テーマや「おまかせ」でまちがえた問題（questionKey の一覧、古い順）
  async readMissed(userId: string): Promise<string[]> {
    const raw = await AsyncStorage.getItem(KEYS.MISSED(userId));
    if (raw) return JSON.parse(raw).filter((key: string) => questionByKey(key));
    // まだ一覧がなければ、2.1.0までの結果から引き継ぐ
    const results = await AsyncStorage.getItem(KEYS.QUIZ_RESULTS(userId));
    return results ? missedInResults(JSON.parse(results)) : [];
  },

  async getMissed(): Promise<string[]> {
    try {
      const userId = await this.getCurrentUserId();
      return userId ? await this.readMissed(userId) : [];
    } catch (error) {
      console.error('Error getting missed questions:', error);
      return [];
    }
  },

  /** まちがえたら加え、復習で正解したら外す。読めなかったときは、一覧を消さないよう保存しない。 */
  async setMissed(key: string, missed: boolean): Promise<void> {
    const userId = await this.getCurrentUserId();
    if (!userId) throw new Error('No current user ID found');
    const others = (await this.readMissed(userId)).filter((k) => k !== key);
    await AsyncStorage.setItem(KEYS.MISSED(userId), JSON.stringify(missed ? [...others, key] : others));
  },
};
