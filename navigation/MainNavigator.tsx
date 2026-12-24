import React from 'react';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import { Platform } from 'react-native';
import { Avatar } from '../components/Avatar';
import { Icon } from '../components/Icon';
import { HomeScreen } from '../screens/HomeScreen';
import { DailyQuizScreen } from '../screens/DailyQuizScreen';
import { DailyReviewScreen } from '../screens/DailyReviewScreen';
import { PathScreen } from '../screens/PathScreen';
import { ReplayScreen } from '../screens/ReplayScreen';
import { UpcomingScreen } from '../screens/UpcomingScreen';
import { PracticeScreen } from '../screens/PracticeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { KisekaeScreen } from '../screens/KisekaeScreen';
import { QuizScreen, QuizSource } from '../screens/QuizScreen';
import { CourseId, DailyKind } from '../constants/daily';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

// Define navigation param types
type HomeStackParamList = {
  HomeMain: undefined;
  Upcoming: undefined;
  Path: undefined;
  Replay: { course: CourseId; day: number };
  DailyQuiz: { kind: DailyKind };
  DailyReview: undefined;
  ProfileMain: undefined;
  SettingsMain: undefined;
  Kisekae: undefined;
};

type PracticeStackParamList = {
  PracticeMain: undefined;
  Quiz: { source: QuizSource };
};

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator<HomeStackParamList>();
const PracticeStackNav = createNativeStackNavigator<PracticeStackParamList>();

// Home Stack Navigator
function HomeStack() {
  const { colors } = useTheme();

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
            onStartDailyReview={() => props.navigation.navigate('DailyReview')}
            onStartReview={() =>
              props.navigation.getParent()?.navigate('PracticeTab', {
                screen: 'Quiz',
                params: { source: { kind: 'review' } },
                initial: false,
              })
            }
            onOpenPractice={() => props.navigation.getParent()?.navigate('PracticeTab')}
            onOpenPath={() => props.navigation.navigate('Path')}
            onOpenUpcoming={() => props.navigation.navigate('Upcoming')}
            onOpenProfile={() => props.navigation.getParent()?.navigate('ProfileTab')}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Path">
        {(props: NativeStackScreenProps<HomeStackParamList, 'Path'>) => (
          <PathScreen
            onReplay={(course, day) => props.navigation.navigate('Replay', { course, day })}
            onStart={(kind) => props.navigation.replace('DailyQuiz', { kind })}
            onBack={() => props.navigation.goBack()}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="Replay">
        {(props: NativeStackScreenProps<HomeStackParamList, 'Replay'>) => (
          <ReplayScreen {...props.route.params} onClose={() => props.navigation.goBack()} />
        )}
      </Stack.Screen>
      <Stack.Screen name="DailyReview">
        {(props: NativeStackScreenProps<HomeStackParamList, 'DailyReview'>) => (
          <DailyReviewScreen onClose={() => props.navigation.goBack()} />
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
    </Stack.Navigator>
  );
}

// Practice Stack Navigator
function PracticeStack() {
  const { colors } = useTheme();

  return (
    <PracticeStackNav.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background.ivory },
      }}
    >
      <PracticeStackNav.Screen name="PracticeMain">
        {({ navigation }) => <PracticeScreen onStart={(source) => navigation.navigate('Quiz', { source })} />}
      </PracticeStackNav.Screen>
      <PracticeStackNav.Screen name="Quiz">
        {({ navigation, route }) => (
          <QuizScreen source={route.params.source} onClose={navigation.goBack} />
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
          // 問題を解いている間と、道や予告を見ている間はタブを隠す
          tabBarStyle: ['DailyQuiz', 'DailyReview', 'Path', 'Replay', 'Upcoming'].includes(getFocusedRouteNameFromRoute(route) ?? '')
            ? { display: 'none' }
            : tabBarStyle,
        })}
      />
      <Tab.Screen
        name="PracticeTab"
        component={PracticeStack}
        options={({ route }) => ({
          tabBarLabel: '練習',
          tabBarIcon: ({ color }) => <Icon name="pencil" color={color} />,
          tabBarStyle: getFocusedRouteNameFromRoute(route) === 'Quiz' ? { display: 'none' } : tabBarStyle,
        })}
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
