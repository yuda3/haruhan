import React from 'react';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import { Platform } from 'react-native';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { HomeScreen } from '../screens/HomeScreen';
import { DailyQuizScreen } from '../screens/DailyQuizScreen';
import { UpcomingScreen } from '../screens/UpcomingScreen';
import { ThemeScreen } from '../screens/ThemeScreen';
import { PracticeScreen } from '../screens/PracticeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { KisekaeScreen } from '../screens/KisekaeScreen';
import { QuizSetupScreen } from '../screens/QuizSetupScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { DailyKind } from '../constants/daily';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { getRandomQuizzes, getQuizzesByCategory, getQuizzesByIds } from '../data/quizzes';
import { UserLevel, QuizCategory, Question } from '../types';
import { storageService } from '../services/storageService';

// Define navigation param types
type HomeStackParamList = {
  HomeMain: undefined;
  Themes: undefined;
  Upcoming: undefined;
  DailyQuiz: { kind: DailyKind };
  QuizSetup: { category?: QuizCategory };
  Quiz: undefined;
  Result: undefined;
  ProfileMain: undefined;
  SettingsMain: undefined;
  Kisekae: undefined;
};

type PracticeStackParamList = {
  PracticeMain: undefined;
  PracticeQuiz: undefined;
  PracticeResult: undefined;
};

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<HomeStackParamList>();
const PracticeStackNav = createNativeStackNavigator<PracticeStackParamList>();

// Home Stack Navigator
function HomeStack() {
  const { user, updateUserLevel } = useAuth();
  const { colors } = useTheme();
  const [quizState, setQuizState] = React.useState<{
    questions: Question[];
    category: QuizCategory;
    score: number;
    correctAnswers: number[];
    incorrectAnswers: number[];
    quizStartTime: number;
    timeSpent: number;
  }>({
    questions: getRandomQuizzes(5),
    category: 'basic',
    score: 0,
    correctAnswers: [],
    incorrectAnswers: [],
    quizStartTime: Date.now(),
    timeSpent: 0,
  });

  const handleStartQuiz = () => {
    setQuizState({
      ...quizState,
      questions: getRandomQuizzes(5),
      category: 'basic',
      score: 0,
      correctAnswers: [],
      incorrectAnswers: [],
      quizStartTime: Date.now(),
    });
  };

  const handleCategorySelect = (category: QuizCategory) => {
    // 카테고리만 저장 (퀴즈는 나중에 시작)
    setQuizState({
      ...quizState,
      category: category,
      score: 0,
      correctAnswers: [],
      incorrectAnswers: [],
      quizStartTime: Date.now(),
    });
  };

  const handleStartQuizWithParams = async (questionCount: number, level?: UserLevel, category?: QuizCategory) => {
    if (level && user && !user.level) {
      await updateUserLevel(level);
    }

    // ユーザーレベルに合った問題を取得
    const userLevel = level || user?.level;
    const targetCategory = category || quizState.category || 'basic';

    let questions: Question[] = [];
    if (targetCategory && targetCategory !== 'basic') {
      // 카테고리가 지정된 경우
      questions = getQuizzesByCategory(targetCategory, userLevel);
      const quizCount = Math.min(questionCount, questions.length);
      questions = questions.slice(0, quizCount);
    } else {
      // 기본 랜덤 퀴즈
      questions = getRandomQuizzes(questionCount, userLevel);
    }
    
    // 문제가 없으면 에러 처리
    if (!questions || questions.length === 0) {
      console.warn(`No questions found for category: ${targetCategory}, level: ${userLevel}`);
      // 최소한 기본 문제라도 가져오기
      questions = getRandomQuizzes(5);
      if (questions.length === 0) {
        console.error('No questions available at all');
        return;
      }
    }

    setQuizState({
      ...quizState,
      questions,
      category: targetCategory,
      score: 0,
      correctAnswers: [],
      incorrectAnswers: [],
      quizStartTime: Date.now(),
    });
  };

  const handleQuizComplete = (score: number, correct: number[], incorrect: number[]) => {
    setQuizState({
      ...quizState,
      score,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      timeSpent: Math.floor((Date.now() - quizState.quizStartTime) / 1000),
    });
  };

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.ivory },
      }}
    >
      <Stack.Screen name="HomeMain">
        {(props) => (
          <HomeScreen
            onStartDaily={(kind) => props.navigation.navigate('DailyQuiz', { kind })}
            onOpenReview={() => props.navigation.getParent()?.navigate('PracticeTab')}
            onOpenThemes={() => props.navigation.navigate('Themes')}
            onOpenUpcoming={() => props.navigation.navigate('Upcoming')}
            onOpenProfile={() => props.navigation.getParent()?.navigate('ProfileTab')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="DailyQuiz">
        {(props: NativeStackScreenProps<HomeStackParamList, 'DailyQuiz'>) => (
          <DailyQuizScreen kind={props.route.params.kind} onClose={() => props.navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="Upcoming">
        {(props) => <UpcomingScreen onBack={() => props.navigation.goBack()} />}
      </Stack.Screen>
      <Stack.Screen name="Themes">
        {(props) => (
          <ThemeScreen
            onBack={() => props.navigation.goBack()}
            onCategorySelect={(category) => {
              handleCategorySelect(category);
              // 학습 레벨이 없으면 QuizSetup 화면으로 이동
              if (!user?.level) {
                props.navigation.navigate('QuizSetup', { category });
              } else {
                // 학습 레벨이 있으면 바로 퀴즈 시작
                const userLevel = user.level;
                const categoryQuizzes = getQuizzesByCategory(category, userLevel);
                
                // 문제가 없으면 QuizSetup으로 이동
                if (!categoryQuizzes || categoryQuizzes.length === 0) {
                  console.warn(`No questions found for category: ${category}, level: ${userLevel}`);
                  props.navigation.navigate('QuizSetup', { category });
                  return;
                }
                
                const quizCount = Math.min(5, categoryQuizzes.length);
                setQuizState({
                  ...quizState,
                  questions: categoryQuizzes.slice(0, quizCount),
                  category: category,
                  score: 0,
                  correctAnswers: [],
                  incorrectAnswers: [],
                  quizStartTime: Date.now(),
                });
                props.navigation.navigate('Quiz');
              }
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="QuizSetup">
        {(props: NativeStackScreenProps<HomeStackParamList, 'QuizSetup'>) => {
          const category = props.route.params?.category;
          return (
            <QuizSetupScreen
              {...props}
              onStart={(count, level, cat) => {
                handleStartQuizWithParams(count, level, cat);
                props.navigation.navigate('Quiz');
              }}
              onBack={() => props.navigation.goBack()}
              userLevel={user?.level}
              showLevelSelection={!user?.level}
              category={category}
            />
          );
        }}
      </Stack.Screen>
      <Stack.Screen name="Quiz">
        {(props) => (
          <QuizScreen
            {...props}
            questions={quizState.questions}
            category={quizState.category}
            onComplete={(score, correct, incorrect) => {
              handleQuizComplete(score, correct, incorrect);
              props.navigation.navigate('Result');
            }}
            onExit={() => props.navigation.navigate('HomeMain')}
            userName={user?.name}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Result">
        {(props) => (
          <ResultScreen
            {...props}
            score={quizState.score}
            totalQuestions={quizState.questions.length}
            onRetry={() => props.navigation.navigate('QuizSetup')}
            onHome={() => props.navigation.navigate('HomeMain')}
            onShare={() => {
              // Share functionality placeholder - can be implemented with expo-sharing
            }}
            correctAnswers={quizState.correctAnswers}
            incorrectAnswers={quizState.incorrectAnswers}
            timeSpent={quizState.timeSpent}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

// Practice Stack Navigator
function PracticeStack() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [quizState, setQuizState] = React.useState<{
    questions: Question[];
    category: QuizCategory;
    score: number;
    correctAnswers: number[];
    incorrectAnswers: number[];
    quizStartTime: number;
    timeSpent: number;
    isReviewMode: boolean;
  }>({
    questions: getRandomQuizzes(5),
    category: 'basic',
    score: 0,
    correctAnswers: [],
    incorrectAnswers: [],
    quizStartTime: Date.now(),
    timeSpent: 0,
    isReviewMode: false,
  });

  const handleStartPractice = async (mode: string) => {
    let questions: Question[];
    let category: QuizCategory = 'basic';
    let isReviewMode = false;

    if (mode === 'random') {
      // Random quiz from all categories
      questions = getRandomQuizzes(10);
      category = 'basic'; // 랜덤 퀴즈는 기본 카테고리로 저장
      isReviewMode = false;
    } else if (mode.startsWith('review_')) {
      // Review specific category - get only incorrect answers
      isReviewMode = true;
      const reviewCategory = mode.replace('review_', '') as QuizCategory;
      category = reviewCategory;

      // Get all quiz results to find incorrect answers for this category
      const allResults = await storageService.getQuizResults();
      const incorrectIds = new Set<number>();

      // Collect all incorrect answer IDs for this category
      allResults.forEach((result) => {
        if (result.category === reviewCategory) {
          result.incorrectAnswers.forEach((id) => incorrectIds.add(id));
        }
      });

      // Get questions by IDs
      const incorrectIdsArray = Array.from(incorrectIds);
      if (incorrectIdsArray.length > 0) {
        questions = getQuizzesByIds(incorrectIdsArray);
      } else {
        // If no incorrect answers, get random questions from category
        questions = getQuizzesByCategory(reviewCategory).slice(0, 10);
      }
    } else {
      // Default random
      questions = getRandomQuizzes(10);
    }

    setQuizState({
      ...quizState,
      questions,
      category,
      score: 0,
      correctAnswers: [],
      incorrectAnswers: [],
      quizStartTime: Date.now(),
      isReviewMode,
    });
  };

  const handleQuizComplete = (score: number, correct: number[], incorrect: number[]) => {
    setQuizState({
      ...quizState,
      score,
      correctAnswers: correct,
      incorrectAnswers: incorrect,
      timeSpent: Math.floor((Date.now() - quizState.quizStartTime) / 1000),
    });
  };

  return (
    <PracticeStackNav.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.ivory },
      }}
    >
      <PracticeStackNav.Screen name="PracticeMain">
        {(props: NativeStackScreenProps<PracticeStackParamList, 'PracticeMain'>) => (
          <PracticeScreen
            {...props}
            onStartPractice={(mode) => {
              handleStartPractice(mode);
              props.navigation.navigate('PracticeQuiz');
            }}
          />
        )}
      </PracticeStackNav.Screen>
      <PracticeStackNav.Screen name="PracticeQuiz">
        {(props: NativeStackScreenProps<PracticeStackParamList, 'PracticeQuiz'>) => (
          <QuizScreen
            {...props}
            questions={quizState.questions}
            category={quizState.category}
            isReviewMode={quizState.isReviewMode}
            onComplete={(score, correct, incorrect) => {
              handleQuizComplete(score, correct, incorrect);
              props.navigation.navigate('PracticeResult');
            }}
            onExit={() => props.navigation.navigate('PracticeMain')}
            userName={user?.name}
          />
        )}
      </PracticeStackNav.Screen>
      <PracticeStackNav.Screen name="PracticeResult">
        {(props: NativeStackScreenProps<PracticeStackParamList, 'PracticeResult'>) => (
          <ResultScreen
            {...props}
            score={quizState.score}
            totalQuestions={quizState.questions.length}
            onRetry={() => props.navigation.navigate('PracticeMain')}
            onHome={() => props.navigation.navigate('PracticeMain')}
            correctAnswers={quizState.correctAnswers}
            incorrectAnswers={quizState.incorrectAnswers}
            timeSpent={quizState.timeSpent}
          />
        )}
      </PracticeStackNav.Screen>
    </PracticeStackNav.Navigator>
  );
}

// Profile Stack Navigator
function ProfileStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.ivory },
      }}
    >
      <Stack.Screen name="ProfileMain" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

// Settings Stack Navigator
function SettingsStack() {
  const { colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.ivory },
      }}
    >
      <Stack.Screen name="SettingsMain">
        {({ navigation }) => (
          <SettingsScreen
            onOpenKisekae={() => navigation.navigate('Kisekae')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Kisekae">
        {({ navigation }) => <KisekaeScreen onBack={() => navigation.goBack()} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

// Main Tab Navigator
export function MainNavigator() {
  const { colors } = useTheme();
  const { user } = useAuth();

  const tabBarStyle = {
    backgroundColor: colors.background.ivory,
    borderTopColor: colors.primary[200],
    borderTopWidth: 1,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    height: Platform.OS === 'ios' ? 88 : 68,
  } as const;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: colors.sage[600],
        tabBarInactiveTintColor: colors.primary[600],
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStack}
        options={({ route }) => ({
          tabBarLabel: 'ホーム',
          tabBarIcon: ({ color }) => <Icon name="home" color={color} />,
          // 問題を解いている間と、予告を見ている間はタブを隠す
          tabBarStyle: ['DailyQuiz', 'Upcoming'].includes(getFocusedRouteNameFromRoute(route) ?? '')
            ? { display: 'none' }
            : tabBarStyle,
        })}
      />
      <Tab.Screen
        name="PracticeTab"
        component={PracticeStack}
        options={{
          tabBarLabel: '練習',
          tabBarIcon: ({ color }) => <Icon name="pencil" color={color} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStack}
        options={{
          tabBarLabel: 'プロフィール',
          tabBarIcon: () => <Avatar character={user?.character} size={28} />,
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStack}
        options={{
          tabBarLabel: '設定',
          tabBarIcon: ({ color }) => <Icon name="settings" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}
