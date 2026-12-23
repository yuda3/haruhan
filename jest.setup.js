jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
// ネイティブが必要なアニメーションはテストでは動かさない
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View },
  useSharedValue: (value) => ({ value }),
  useAnimatedStyle: (style) => style(),
  withSpring: (value) => value,
  withTiming: (value) => value,
}));
jest.mock('expo-alternate-app-icons', () => ({ supportsAlternateIcons: false }));
