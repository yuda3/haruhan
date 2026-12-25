jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
// ネイティブが必要なアニメーションはテストでは動かさない
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: require('react-native').View, createAnimatedComponent: (component) => component },
  Easing: { linear: (t) => t, quad: (t) => t * t, inOut: (easing) => easing },
  withDelay: (_ms, value) => value,
  interpolate: (_value, _input, output) => output[output.length - 1],
  useAnimatedProps: (props) => props(),
  useReducedMotion: jest.fn(() => false),
  useSharedValue: (value) => require('react').useRef({ value }).current,
  useAnimatedStyle: (style) => style(),
  withRepeat: (value) => value,
  withSpring: (value) => value,
  withTiming: (value) => value,
}));
jest.mock('expo-alternate-app-icons', () => ({ supportsAlternateIcons: false }));
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: jest.fn(async () => true),
  hide: jest.fn(),
}));

jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
  createAudioPlayer: jest.fn(() => ({
    addListener: jest.fn(() => ({ remove: jest.fn() })),
    setPlaybackRate: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
  })),
}));

jest.mock('expo-notifications', () => ({
  SchedulableTriggerInputTypes: { DATE: 'date' },
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => {}),
  dismissAllNotificationsAsync: jest.fn(async () => {}),
  scheduleNotificationAsync: jest.fn(async ({ identifier }) => identifier),
}));
jest.mock('@react-native-community/datetimepicker', () => ({ __esModule: true, default: 'DateTimePicker' }));
