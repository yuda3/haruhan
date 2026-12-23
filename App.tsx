import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    storageService.getLaunchSeen().then(setLaunchSeen);
  }, []);

  const ready = !authLoading && (fontsLoaded || !!fontError) && launchSeen !== null;

  useEffect(() => {
    // 初回は LaunchScreen が絵を表示できた時点で自分で消す
    if (ready && launchSeen) SplashScreen.hide();
  }, [ready, launchSeen]);

  if (!ready) return null;

  if (!launchSeen) {
    return (
      <LaunchScreen
        onDone={() => {
          storageService.saveLaunchSeen();
          setLaunchSeen(true);
        }}
      />
    );
  }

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
