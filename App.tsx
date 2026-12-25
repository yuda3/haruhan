import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import {
  NotoSansJP_400Regular,
  NotoSansJP_500Medium,
  NotoSansJP_700Bold,
} from '@expo-google-fonts/noto-sans-jp';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { LaunchScreen } from './screens/LaunchScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MainNavigator } from './navigation/MainNavigator';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoadingIndicator, OPENING_DURATION } from './components/LoadingIndicator';
import { syncReminders } from './services/reminders';
import { storageService } from './services/storageService';

// 準備ができるまで、OS が出す静止画の実行画面を残す
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppContent() {
  const { user, isLoading: authLoading } = useAuth();
  const { mode } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    NotoSansJP_400Regular,
    NotoSansJP_500Medium,
    NotoSansJP_700Bold,
  });

  // null は確認中
  const [launchSeen, setLaunchSeen] = useState<boolean | null>(null);
  // 2回目以降の起動で「ㅎ」を見せている間は true
  const [opening, setOpening] = useState(true);

  useEffect(() => {
    storageService.getLaunchSeen().then(setLaunchSeen);
  }, []);

  // 開くたびに、お知らせを今の進み具合に合わせる
  useEffect(() => {
    if (authLoading) return;
    syncReminders();
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncReminders();
    });
    return () => appState.remove();
  }, [authLoading, user?.id]);

  const ready = !authLoading && (fontsLoaded || !!fontError) && launchSeen !== null;

  useEffect(() => {
    // 初回は LaunchScreen が絵を表示できた時点で自分で消す
    if (!ready || !launchSeen || !opening) return;
    SplashScreen.hide();
    const timer = setTimeout(() => setOpening(false), OPENING_DURATION);
    return () => clearTimeout(timer);
  }, [ready, launchSeen, opening]);

  if (!ready) return null;

  if (!launchSeen) {
    return (
      <LaunchScreen
        onDone={() => {
          storageService.saveLaunchSeen();
          setOpening(false);
          setLaunchSeen(true);
        }}
      />
    );
  }

  if (opening) return <LoadingIndicator immediate />;

  // Show login screen if no user
  if (!user) {
    return <LoginScreen />;
  }

  // Show main app with navigation
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <MainNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
